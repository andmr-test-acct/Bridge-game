import { get, cheap, cost, SECRET, run } from './lab';
import { anchorsWithPiers, type LoadedLevel } from './src/core/level';
import type { Design } from './src/core/design';
import { MATERIALS, type MaterialId } from './src/core/materials';
import { createSimulation } from './src/physics/dynamic/simulation';
let UNB = true;
type S = any;
const mk = (l: LoadedLevel, d: Design, o: object = {}): S => createSimulation(l, d, o) as any;
const cell = (r: any) => (r.outcome !== 'win' ? 'X' : r.broken.length ? 'b' : '.');
const pos = (l: LoadedLevel, d: Design) => new Map([...anchorsWithPiers(l, d.piers), ...d.joints].map((p) => [p.id, p]));
/** A rock dropped at x: lands at `land` s at `v` m/s; spring contact with the first unbroken piece it meets from above; quarter-strength rebound; gone after one hit. */
function rock(l: LoadedLevel, d: Design, x: number, mass: number, v: number, land: number, veh: boolean, K = 1000) {
  const g = 9.81; let y = 0, vy = 0, last = 0, on = false, gone = false, hit = false, peak = 0; let sim: S;
  const p0 = pos(l, d); let top = -1e9;
  for (const m of d.members) { const a = p0.get(m.a)!, b = p0.get(m.b)!; if ((a.x - x) * (b.x - x) <= 0 && a.x !== b.x) top = Math.max(top, a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y)); }
  const mod = { id: 'rock', forces: (nodes: any, t: number) => {
    if (!sim || gone || t < land) { last = t; return []; }
    if (!on) { on = true; y = top; vy = -v; last = t; }
    const dt = t - last; last = t; y += vy * dt; vy -= g * dt; let best = -1e9, bi = -1, bt = 0;
    for (let i = 0; i < sim.ma.length; i++) { if (sim.broken[i]) continue; const a = sim.ma[i], b = sim.mb[i], xa = sim.px[a], xb = sim.px[b]; if (xa === xb || (xa - x) * (xb - x) > 0) continue; const s = (x - xa) / (xb - xa), yy = sim.py[a] + s * (sim.py[b] - sim.py[a]); if (yy > best && yy < y + 1.0) { best = yy; bi = i; bt = s; } }
    const pen = best - y; if (bi < 0 || pen <= 0) { if (hit && vy > 0) gone = true; return []; }
    hit = true; const f = K * pen * (vy > 0 ? 0.25 : 1); peak = Math.max(peak, f); vy += (f * 1000 / mass) * dt;
    return [{ node: sim.nodeIds[sim.ma[bi]], fx: 0, fy: -f * (1 - bt) }, { node: sim.nodeIds[sim.mb[bi]], fx: 0, fy: -f * bt }]; } };
  sim = mk(l, d, { unbreakable: UNB, modifiers: [mod], ...(veh ? {} : { vehicles: [], timeLimit: 1.5 }) });
  const r = sim.runUntilDone(); return { r, peak, sim };
}
/** Tornado: a 6 m wide patch of upward suction p kN per metre of road crossing the bridge in 4 s, following or against the vehicle. */
function tornado(l: LoadedLevel, d: Design, p: number, dir: 1 | -1) {
  const m0 = pos(l, d), xs = [...m0.values()].map((q) => q.x), a0 = Math.min(...xs), b0 = Math.max(...xs); const dk = d.members.filter((m) => MATERIALS[m.material].deck);
  return { id: 'tor', forces: (_n: any, t: number) => { const u = (t - 0.5) / 4; if (u < 0 || u > 1) return []; const c = dir > 0 ? a0 - 3 + u * (b0 - a0 + 6) : b0 + 3 - u * (b0 - a0 + 6);
    return dk.flatMap((m) => { const a = m0.get(m.a)!, b = m0.get(m.b)!, q = Math.abs((a.x + b.x) / 2 - c); const w = q < 3 ? 1 - (q / 3) ** 2 : 0; const f = (p * w * Math.abs(a.x - b.x)) / 2; return f ? [{ node: m.a, fx: 0, fy: f }, { node: m.b, fx: 0, fy: f }] : []; }); } };
}
const corrode = (l: LoadedLevel, d: Design, c: number, only?: string[]) => { const s = mk(l, d); for (let i = 0; i < s.ma.length; i++) if (!only || only.includes(s.materialOf[i])) { s.tensionCap[i] *= 1 - c; s.compressionCap[i] *= 1 - c; } return s.runUntilDone(); };
const support = (l: LoadedLevel, d: Design, id: string, drop: number | null) => { const s = mk(l, d); const i = s.index.get(id); const y0 = s.py[i]; while (!s.outcome) { if (drop === null) { if (s.time > 0.5 && !s.released(id)) { s.fixX[i] = 0; s.fixY[i] = 0; const q = s.supports.find((z: any) => z.id === id); if (q) q.released = true; } } else s.py[i] = y0 - drop * Math.min(1, s.time / 1); s.step(); } return s.result(); };


const [id, kind, amt] = process.argv.slice(2); const A = +amt, T = 0.97, limit = 52, t0 = performance.now();
const l = get(id), start = cheap(l); const left = () => limit - (performance.now() - t0) / 1000;
const xs = l.anchors.map((q) => q.x); const x0 = Math.min(...xs), x1 = Math.max(...xs);
const over = (r: any, s: any) => { let e = 0; for (const u of [...Object.values(r.peakUtilisation), ...Object.values(s?.peakAnchor ?? {})] as number[]) e += Math.max(0, u - T); return e; };
const excess = (d: Design): number => {
  const cap = kind === 'rust' ? 1 - A : 1; const s = mk(l, d, { unbreakable: true, ...(kind === 'tor' ? { modifiers: [tornado(l, d, A, 1)] } : {}) });
  for (let i = 0; i < s.ma.length; i++) { s.tensionCap[i] *= cap; s.compressionCap[i] *= cap; }
  const r = s.runUntilDone(); if (r.outcome !== 'win') return 99; let e = over(r, s);
  if (kind === 'tor') { const q = mk(l, d, { unbreakable: true, modifiers: [tornado(l, d, A, -1)] }); const z = q.runUntilDone(); if (z.outcome !== 'win') return 99; e += over(z, q); }
  if (kind === 'rock') for (const f of [0.27, 0.52, 0.77]) { const q = rock(l, d, x0 + f * (x1 - x0), A, 10, 0.3, false, 200); e += over(q.r, q.sim); }
  return e; };
const mats = l.materials.filter((m) => !MATERIALS[m].deck);
const positions = (d: Design) => new Map([...anchorsWithPiers(l, d.piers), ...d.joints].map((p) => [p.id, p]));
function changes(d: Design): Design[] {
  const out: Design[] = [];
  const pos = positions(d);
  const len = (a: string, b: string, p = pos) => Math.hypot(p.get(a)!.x - p.get(b)!.x, p.get(a)!.y - p.get(b)!.y);
  for (const m of d.members) if (!MATERIALS[m.material].deck) for (const x of mats) if (x !== m.material && len(m.a, m.b) <= MATERIALS[x].maxLength + 1e-9) out.push({ ...d, members: d.members.map((q) => (q === m ? { ...q, material: x as MaterialId } : q)) });
  const ids = [...pos.keys()], have = new Set(d.members.flatMap((m) => [m.a + '|' + m.b, m.b + '|' + m.a]));
  let k = 1; while (d.members.some((m) => m.id === `R${k}`)) k++;
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const n = len(ids[i], ids[j]);
    if (have.has(ids[i] + '|' + ids[j]) || n < 1e-6 || (l.anchors.some((a) => a.id === ids[i]) && l.anchors.some((a) => a.id === ids[j]))) continue;
    for (const x of mats) if (n <= MATERIALS[x].maxLength + 1e-9) out.push({ ...d, members: [...d.members, { id: `R${k}`, a: ids[i], b: ids[j], material: x as MaterialId }] });
  }
  const deck = new Set(d.members.filter((m) => MATERIALS[m.material].deck).flatMap((m) => [m.a, m.b]));
  for (const jt of d.joints) if (!deck.has(jt.id)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = jt.x + dx * l.gridSpacing, y = jt.y + dy * l.gridSpacing;
    if (x < l.buildArea.minX || x > l.buildArea.maxX || y < l.buildArea.minY || y > l.buildArea.maxY || [...pos.values()].some((p) => Math.hypot(p.x - x, p.y - y) < 1e-6)) continue;
    const n: Design = { ...d, joints: d.joints.map((q) => (q === jt ? { ...q, x, y } : q)) };
    const p2 = positions(n);
    if (n.members.every((m) => len(m.a, m.b, p2) <= MATERIALS[m.material].maxLength + 1e-9)) out.push(n);
  }
  return out;
}
let d = structuredClone(start), e = excess(d), n = 0;
const c0 = cost(l, start), e0 = e; const log: string[] = [];
while (e > 0 && left() > 0) {
  let best: { d: Design; e: number; score: number } | null = null;
  const list = changes(d);
  for (const c of list) {
    if (left() < 0) break;
    const x = excess(c); if (x >= e - 1e-4) continue;
    const dc = Math.max(20, cost(l, c) - cost(l, d));
    const score = (e - x) / dc;
    if (!best || score > best.score) best = { d: c, e: x, score };
  }
  if (!best) break;
  d = best.d; e = best.e; n++; log.push(`${e.toFixed(2)}@$${Math.round(cost(l, d))}`);
}
UNB = false;
const spots = kind === 'rock' ? [0.27, 0.52, 0.77].map((f) => rock(l, d, x0 + f * (x1 - x0), A, 10, 0.3, false, 200).r.broken.length ? 'X' : '.').join('') : '';
const more = kind === 'rock' ? [0.15, 0.35, 0.42, 0.6, 0.68, 0.88].map((f) => rock(l, d, x0 + f * (x1 - x0), A, 10, 0.3, false, 200).r.broken.length ? 'X' : '.').join('') : '';
console.log(`${id.padEnd(15)} ${kind} ${amt}: over ${e0.toFixed(2)} -> ${e === 0 ? 'FIXED' : 'NOT fixed, over ' + e.toFixed(2)} +${((cost(l, d) / c0 - 1) * 100).toFixed(1)}% ($${Math.round(c0)} to $${Math.round(cost(l, d))}) ${n} changes; plain run ${run(l, d, null).r.outcome} tornado ${kind === 'tor' ? [1, -1].map((q) => run(l, d, null, { modifiers: [tornado(l, d, A, q as 1)] }).r.outcome) : ''}; spots ${spots} others ${more}; budget ${l.budget} three ${l.stars.three}; ${(limit - left()).toFixed(0)}s`);
