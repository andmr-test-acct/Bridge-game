import { DESIGNS, jobs, run, SECRET, what } from './lab';
import { wind } from './wind';
import { createSimulation } from './src/physics/dynamic/simulation';
import { anchorsWithPiers, type LoadedLevel } from './src/core/level';
import type { Design } from './src/core/design';
import { MATERIALS } from './src/core/materials';
const snow = (l: LoadedLevel, d: Design, w: number) => { const pos = new Map([...anchorsWithPiers(l, d.piers), ...d.joints].map((p) => [p.id, p])); const f = new Map<string, number>();
  for (const m of d.members) if (MATERIALS[m.material].deck) { const a = pos.get(m.a)!, b = pos.get(m.b)!; for (const e of [m.a, m.b]) f.set(e, (f.get(e) ?? 0) - (w * Math.abs(a.x - b.x)) / 2); }
  return { id: 'snow', forces: () => [...f].map(([node, fy]) => ({ node, fx: 0, fy })) }; };
const ALPHA: Record<string, number> = { road: 12e-6, steel: 12e-6, cable: 12e-6, wood: 5e-6, masonry: 8e-6 };
const heat = (l: LoadedLevel, d: Design, dT: number) => { const s = createSimulation(l, d) as any; const L0 = Float64Array.from(s.restLength); const mats = s.materialOf as string[];
  while (!s.outcome) { const k = Math.min(1, s.time / 0.8); for (let i = 0; i < L0.length; i++) s.restLength[i] = L0[i] * (1 + ALPHA[mats[i]] * dT * k); s.step(); } return s.result(); };
const cell = (r: any) => (r.outcome !== 'win' ? 'X' : r.broken.length ? 'b' : '.') + (100 * Math.max(...(Object.values(r.peakUtilisation) as number[]))).toFixed(0).padStart(4);
const f = (l: LoadedLevel, rs: any[]) => { const bad = rs.find((r) => r.broken.length); return rs.map(cell).join(' ') + (bad ? '  ' + what(l, bad) : ''); };
const only9 = process.env.ONLY9;
jobs(DESIGNS.filter((x) => !x.key.includes('railway') && (!only9 || SECRET.has(x.l.id))), ({ l, d, key }) => [
  only9 ? `${key.padEnd(24)} wind 20..60   ${f(l, [20, 30, 40, 50, 60].map((v) => run(l, d, null, { modifiers: [wind(l, d, v)] }).r))}` : '',
  `${key.padEnd(24)} snow 1,2,3,4 kN/m ${f(l, [1, 2, 3, 4].map((w) => run(l, d, null, { modifiers: [snow(l, d, w)] }).r))}`,
  `${key.padEnd(24)} heat +30,+45,-30  ${f(l, [30, 45, -30].map((t) => heat(l, d, t)))}`].filter(Boolean).join('\n'));
