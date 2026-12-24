// Equivalent static earthquake: every joint and wheel pushed by +-k x its weight sideways and -+k x v x its weight up or down.
import type { Design } from './src/core/design';
import type { LoadedLevel } from './src/core/level';
import { MATERIALS } from './src/core/materials';
import { hypot } from './src/core/trig';
import { deckFromDesign, levelVehicle, modelFromDesign } from './src/physics/static/analyse';
import { compressionCapacity, tensionCapacity } from './src/physics/static/capacity';
import { sweepPositions } from './src/physics/static/envelope';
import { forcesWithSystem, selfWeightLoads, solveTruss, TrussSystem, type Load } from './src/physics/static/solver';
import { vehicleNodeLoads } from './src/physics/static/vehicle-loads';
export interface QS { stable: boolean; util: number; id: string; members: Record<string, { t: number; c: number; u: number }>; ranked: { id: string; u: number }[] }
/** combos: [side, up] factors on k. */
export const FULL: [number, number][] = [[1, 0.5], [1, -0.5], [-1, 0.5], [-1, -0.5]];
export function quakeStatic(level: LoadedLevel, design: Design, k: number, step = 0.5, combos = FULL): QS {
  const model = modelFromDesign(level, design), deck = deckFromDesign(level, design), veh = levelVehicle(level);
  const dead = selfWeightLoads(model);
  const pos = new Map(model.nodes.map((n) => [n.id, n]));
  const caps = new Map(model.members.map((m) => { const a = pos.get(m.a)!, b = pos.get(m.b)!, mat = MATERIALS[m.material]; const len = hypot(a.x - b.x, a.y - b.y); return [m.id, { t: tensionCapacity(mat), c: compressionCapacity(mat, len), a: m.a, b: m.b, ux: (b.x - a.x) / len, uy: (b.y - a.y) / len }]; }));
  const soil = model.supports.filter((s) => s.type === 'soil' && s.capacity);
  const members: QS['members'] = Object.fromEntries(model.members.map((m) => [m.id, { t: 0, c: 0, u: 0 }]));
  const anch: Record<string, number> = {};
  const bad = { stable: false, util: Infinity, id: 'mechanism', members, ranked: [] };
  const systems = new Map<string, TrussSystem>();
  let last: TrussSystem | null = null;
  for (const [h, v] of k ? combos : [[0, 0] as [number, number]]) for (const p of sweepPositions(deck, veh, step)) {
    const down = [...dead, ...vehicleNodeLoads(deck, veh, p.s).loads];
    const f = 1 + k * v;
    const loads: Load[] = down.map((l) => ({ node: l.node, fx: k * h * -l.fy, fy: l.fy * f }));
    let forces = last ? forcesWithSystem(last, loads)?.forces : undefined;
    if (!forces) {
      const r = solveTruss({ ...model, loads }, { selfWeight: false });
      if (!r.stable) return bad;
      forces = new Map(Object.entries(r.members).map(([id, m]) => [id, m.force]));
      const slack = new Set(r.slack); const key = r.slack.join();
      if (!systems.has(key)) { const s = new TrussSystem(model, MATERIALS, new Set(model.members.filter((m) => !slack.has(m.id)).map((m) => m.id))); if (s.factor()) systems.set(key, s); }
      last = systems.get(key) ?? null;
    }
    for (const [id, x] of forces) {
      const e = members[id], c = caps.get(id)!;
      if (x > e.t) e.t = x; if (-x > e.c) e.c = -x;
      const u = x >= 0 ? x / c.t : c.c > 0 ? -x / c.c : Math.abs(x) > 1e-6 ? Infinity : 0;
      if (u > e.u) e.u = u;
    }
    for (const s of soil) {
      let fx = 0, fy = 0;
      for (const [id, x] of forces) { const c = caps.get(id)!; if (c.a === s.node) { fx += x * c.ux; fy += x * c.uy; } else if (c.b === s.node) { fx -= x * c.ux; fy -= x * c.uy; } }
      for (const l of loads) if (l.node === s.node) { fx += l.fx; fy += l.fy; }
      const u = hypot(s.x ? fx : 0, fy) / s.capacity!;
      anch[s.node] = Math.max(anch[s.node] ?? 0, u);
    }
  }
  const ranked = [...Object.entries(members).map(([id, m]) => ({ id, u: m.u })), ...Object.entries(anch).map(([id, u]) => ({ id, u }))].sort((a, b) => b.u - a.u);
  return { stable: true, util: ranked[0].u, id: ranked[0].id, members, ranked };
}
export function staticLimit(level: LoadedLevel, d: Design, max = 1.6, combos = FULL): { k: number; q: QS } {
  let lo = 0, hi = max; let q = quakeStatic(level, d, hi, 0.5, combos); if (q.util < 1) return { k: Infinity, q };
  for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; const t = quakeStatic(level, d, m, 0.5, combos); if (t.util >= 1) { hi = m; q = t; } else lo = m; }
  return { k: hi, q };
}
