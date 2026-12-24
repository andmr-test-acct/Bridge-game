// Disaster ideas, quick probes: rock, tornado, corrosion, hurricane, missing piece, pier sink / loss.
import { DESIGNS, jobs, run, SECRET } from './lab';
import { wind } from './wind';
import { createSimulation } from './src/physics/dynamic/simulation';
import { anchorsWithPiers, type LoadedLevel } from './src/core/level';
import { MATERIALS } from './src/core/materials';
import type { Design } from './src/core/design';
type S = any;
const mk = (l: LoadedLevel, d: Design, o: object = {}): S => createSimulation(l, d, o) as any;
const cell = (r: any) => (r.outcome !== 'win' ? 'X' : r.broken.length ? 'b' : '.');
const pos = (l: LoadedLevel, d: Design) => new Map([...anchorsWithPiers(l, d.piers), ...d.joints].map((p) => [p.id, p]));
/** A rock dropped at x: lands at `land` s at `v` m/s; spring contact with the first unbroken piece it meets from above; quarter-strength rebound; gone after one hit. */
function rock(l: LoadedLevel, d: Design, x: number, mass: number, v: number, land: number, veh: boolean) {
  const g = 9.81, K = 1000; let y = 0, vy = 0, last = 0, on = false, gone = false, hit = false, peak = 0; let sim: S;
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
  sim = mk(l, d, { modifiers: [mod], ...(veh ? {} : { vehicles: [], timeLimit: 4 }) });
  const r = sim.runUntilDone(); return { r, peak };
}
/** Tornado: a 6 m wide patch of upward suction p kN per metre of road crossing the bridge in 4 s, following or against the vehicle. */
function tornado(l: LoadedLevel, d: Design, p: number, dir: 1 | -1) {
  const m0 = pos(l, d), xs = [...m0.values()].map((q) => q.x), a0 = Math.min(...xs), b0 = Math.max(...xs); const dk = d.members.filter((m) => MATERIALS[m.material].deck);
  return { id: 'tor', forces: (_n: any, t: number) => { const u = (t - 0.5) / 4; if (u < 0 || u > 1) return []; const c = dir > 0 ? a0 - 3 + u * (b0 - a0 + 6) : b0 + 3 - u * (b0 - a0 + 6);
    return dk.flatMap((m) => { const a = m0.get(m.a)!, b = m0.get(m.b)!, q = Math.abs((a.x + b.x) / 2 - c); const w = q < 3 ? 1 - (q / 3) ** 2 : 0; const f = (p * w * Math.abs(a.x - b.x)) / 2; return f ? [{ node: m.a, fx: 0, fy: f }, { node: m.b, fx: 0, fy: f }] : []; }); } };
}
const corrode = (l: LoadedLevel, d: Design, c: number, only?: string[]) => { const s = mk(l, d); for (let i = 0; i < s.ma.length; i++) if (!only || only.includes(s.materialOf[i])) { s.tensionCap[i] *= 1 - c; s.compressionCap[i] *= 1 - c; } return s.runUntilDone(); };
const support = (l: LoadedLevel, d: Design, id: string, drop: number | null) => { const s = mk(l, d); const i = s.index.get(id); const y0 = s.py[i]; while (!s.outcome) { if (drop === null) { if (s.time > 0.5 && !s.released(id)) { s.fixX[i] = 0; s.fixY[i] = 0; const q = s.supports.find((z: any) => z.id === id); if (q) q.released = true; } } else s.py[i] = y0 - drop * Math.min(1, s.time / 1); s.step(); } return s.result(); };
const M = [100, 250, 500, 1000, 2000];
const part = process.env.PART!;
jobs(DESIGNS.filter((x) => process.env.TRAIN ? x.key.includes('railway') : !x.key.includes('railway')), ({ l, d, key }) => {
  const k = key.padEnd(24), ps = [...pos(l, d).values()], a = Math.min(...ps.map((p) => p.x)), b = Math.max(...ps.map((p) => p.x)); const out: string[] = [];
  if (part === 'rock') for (const veh of [false, true]) out.push(`${k} rock 14m/s ${veh ? 'veh  ' : 'empty'} ` + M.map((m) => `${m}kg:` + [0.27, 0.52, 0.77].map((f) => { const q = rock(l, d, a + f * (b - a), m, 14, veh ? 2 : 0.3, veh); return veh ? cell(q.r) : q.r.broken.length ? 'X' : '.'; }).join('')).join(' ') + (veh ? '' : ` peak500=${rock(l, d, a + 0.52 * (b - a), 500, 14, 0.3, false).peak.toFixed(0)}kN`));
  if (part === 'wind') { out.push(`${k} tornado with ` + [2, 4, 6, 8, 12].map((p) => p + ':' + cell(run(l, d, null, { modifiers: [tornado(l, d, p, 1)] }).r)).join(' ') + '  against ' + [2, 4, 6, 8, 12].map((p) => p + ':' + cell(run(l, d, null, { modifiers: [tornado(l, d, p, -1)] }).r)).join(' ') + '  empty ' + [2, 4, 6, 8, 12].map((p) => p + ':' + (run(l, d, null, { vehicles: [], timeLimit: 6, modifiers: [tornado(l, d, p, 1)] }).r.broken.length ? 'X' : '.')).join(' '));
    out.push(`${k} hurricane drag only 60,70,80: ` + [60, 70, 80].map((v) => cell(run(l, d, null, { modifiers: [wind(l, d, v, { lift: 0 })] }).r)).join('') + '  all: ' + [60, 70, 80].map((v) => cell(run(l, d, null, { modifiers: [wind(l, d, v)] }).r)).join('')); }
  if (part === 'rust') { const cs = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5]; out.push(`${k} corrode all  ` + cs.map((c) => cell(corrode(l, d, c))).join('') + '  steel+cable ' + cs.map((c) => cell(corrode(l, d, c, ['steel', 'cable']))).join(''));
    let ok = 0, dmg = 0; const n = d.members.length; for (let j = 0; j < n; j++) { const s = mk(l, d); s.broken[j] = 1; const r = s.runUntilDone(); if (r.outcome === 'win') { ok++; if (r.broken.length) dmg++; } } out.push(`${k} one piece missing: crosses ${ok}/${n} (${dmg} with more damage)`);
    if (d.piers?.length) for (const p of d.piers as any[]) { const id = typeof p === 'string' ? p : p.id ?? p.slot; const lab = SECRET.has(l.id) ? 'pier' : id; out.push(`${k} ${lab} sinks .02 .05 .1 .2 .5: ` + [0.02, 0.05, 0.1, 0.2, 0.5].map((q) => cell(support(l, d, id, q))).join('') + ' gone: ' + cell(support(l, d, id, null))); } }
  return out.join('\n');
});
