// Worst-case envelope (REQUIREMENTS §4): sweep the vehicle across the deck in
// steps of at most `step` metres and keep each member's largest tension and
// compression. One factorisation is reused for every position; a full solve is
// only needed when a cable changes between slack and taut.
import { MATERIALS, type MaterialTable } from '../../core/materials';
import type { Vehicle } from '../../core/vehicles';
import { compressionCapacity, tensionCapacity } from './capacity';
import { forcesWithSystem, solveTruss, totalLoads, TrussSystem, type StaticResult, type TrussModel } from './solver';
import { deckExtent, frontAxleX, vehicleNodeLoads, vehicleTravel, type DeckSegment } from './vehicle-loads';
import { hypot } from '../../core/trig';

export interface EnvelopeResult {
  positions: { s: number; frontX: number }[];
  members: Record<string, { maxTension: number; maxCompression: number }>;
  /** False if the structure is a mechanism at some position. */
  stable: boolean;
  /**
   * Position (s) and full result where the highest utilisation of any member or soil anchor occurs, and what governs
   * there (AC-M5-28).
   */
  critical: { s: number; result: StaticResult; governing: Governing } | null;
}

/** What governs the worst case: a member or a soil anchor, and its utilisation there. */
export interface Governing {
  kind: 'member' | 'anchor';
  id: string;
  utilisation: number;
}

export interface EnvelopeOptions {
  step?: number;
  selfWeight?: boolean;
  materials?: MaterialTable;
}

export function sweepPositions(deck: readonly DeckSegment[], vehicle: Vehicle, step = 0.1): { s: number; frontX: number }[] {
  const travel = vehicleTravel(deck, vehicle);
  if (!deckExtent(deck) || travel <= 0) return [{ s: 0, frontX: 0 }];
  const n = Math.max(1, Math.ceil(travel / step - 1e-9));
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i === n ? 1 : i / n;
    return { s, frontX: frontAxleX(deck, vehicle, s) };
  });
}

export function envelope(model: TrussModel, deck: readonly DeckSegment[], vehicle: Vehicle, opts: EnvelopeOptions = {}): EnvelopeResult {
  const materials = opts.materials ?? MATERIALS;
  const solveOpts = { selfWeight: opts.selfWeight ?? true, materials };
  const base = totalLoads(model, solveOpts);
  const positions = sweepPositions(deck, vehicle, opts.step ?? 0.1);
  const members: EnvelopeResult['members'] = Object.fromEntries(model.members.map((m) => [m.id, { maxTension: 0, maxCompression: 0 }]));

  // Capacities per member, for tracking the critical position cheaply.
  const nodes = new Map(model.nodes.map((n) => [n.id, n]));
  const caps = new Map(
    model.members.map((m) => {
      const a = nodes.get(m.a)!;
      const b = nodes.get(m.b)!;
      const mat = materials[m.material];
      return [m.id, { t: tensionCapacity(mat), c: compressionCapacity(mat, hypot(b.x - a.x, b.y - a.y)) }];
    }),
  );

  // Reuse one factorisation for the active set found under dead load.
  const dead = solveTruss(model, solveOpts);
  let sys: TrussSystem | null = null;
  if (dead.stable) {
    sys = new TrussSystem(model, materials, new Set(model.members.filter((m) => !dead.slack.includes(m.id)).map((m) => m.id)));
    if (!sys.factor()) sys = null;
  }

  // Soil anchors: each one's members (with the unit vector from the anchor towards the member's other end), so its
  // reaction can be found from the member forces at every position.
  const soil = model.supports
    .filter((sup) => sup.type === 'soil' && typeof sup.capacity === 'number' && sup.capacity > 0)
    .map((sup) => {
      const here = nodes.get(sup.node)!;
      const members = model.members
        .filter((m) => m.a === sup.node || m.b === sup.node)
        .map((m) => {
          const other = nodes.get(m.a === sup.node ? m.b : m.a)!;
          const len = hypot(other.x - here.x, other.y - here.y);
          return { id: m.id, ux: (other.x - here.x) / len, uy: (other.y - here.y) / len };
        });
      return { sup, members };
    });

  let stable = true;
  let worst = -1;
  let worstS: number | null = null;
  let governing: Governing | null = null;
  for (const p of positions) {
    const live = vehicleNodeLoads(deck, vehicle, p.s).loads;
    let forces: Map<string, number> | null = sys ? (forcesWithSystem(sys, [...base, ...live])?.forces ?? null) : null;
    if (!forces) {
      const r = solveTruss({ ...model, loads: [...model.loads, ...live] }, solveOpts);
      if (!r.stable) {
        stable = false;
        continue;
      }
      forces = new Map(Object.entries(r.members).map(([id, m]) => [id, m.force]));
    }
    for (const [id, f] of forces) {
      const e = members[id];
      if (f > e.maxTension) e.maxTension = f;
      if (-f > e.maxCompression) e.maxCompression = -f;
      const cap = caps.get(id)!;
      const util = f >= 0 ? f / cap.t : cap.c > 0 ? -f / cap.c : Infinity;
      if (util > worst) {
        worst = util;
        worstS = p.s;
        governing = { kind: 'member', id, utilisation: util };
      }
    }
    if (soil.length) {
      const applied = new Map<string, { fx: number; fy: number }>();
      for (const l of [...base, ...live]) {
        const t = applied.get(l.node) ?? { fx: 0, fy: 0 };
        t.fx += l.fx;
        t.fy += l.fy;
        applied.set(l.node, t);
      }
      for (const { sup, members: ms } of soil) {
        let fx = 0;
        let fy = 0;
        for (const m of ms) {
          const f = forces.get(m.id) ?? 0;
          fx += f * m.ux;
          fy += f * m.uy;
        }
        const load = applied.get(sup.node) ?? { fx: 0, fy: 0 };
        const rx = sup.x ? -(fx + load.fx) : 0;
        const ry = sup.y ? -(fy + load.fy) : 0;
        const util = hypot(rx, ry) / sup.capacity!;
        if (util > worst) {
          worst = util;
          worstS = p.s;
          governing = { kind: 'anchor', id: sup.node, utilisation: util };
        }
      }
    }
  }

  let critical: EnvelopeResult['critical'] = null;
  if (worstS !== null) {
    const live = vehicleNodeLoads(deck, vehicle, worstS).loads;
    critical = { s: worstS, result: solveTruss({ ...model, loads: [...model.loads, ...live] }, solveOpts), governing: governing! };
  }
  return { positions, members, stable, critical };
}
