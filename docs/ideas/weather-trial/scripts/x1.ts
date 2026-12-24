import { DESIGNS, jobs, run } from './lab';
import { modelFromDesign } from './src/physics/static/analyse';
import { selfWeightLoads, staticDisplacements } from './src/physics/static/solver';
// How far the bridge itself bends per 1 g of ground push (mm), and pass/fail with "any broken part is a fail" at higher strengths.
jobs(DESIGNS, ({ l, d, key }) => {
  const m = modelFromDesign(l, d), w = selfWeightLoads(m);
  const big = (fx: number, fy: number) => { const u = staticDisplacements({ ...m, loads: w.map((q) => ({ node: q.node, fx: fx * -q.fy, fy: fy * q.fy })) }, { selfWeight: false }); return u ? Math.max(...[...u.values()].map((p) => Math.hypot(p.x, p.y))) * 1000 : NaN; };
  const cell = (g: number) => [1, 2, 3].map((seed) => { const { r } = run(l, d, { strength: g, seed }); return r.outcome !== 'win' ? 'X' : r.broken.length ? 'b' : '.'; }).join('');
  const gs = key.includes('railway') ? [0.8] : [0.8, 1, 1.2, 1.5];
  return `${key.padEnd(24)} bends sideways ${big(1, 0).toFixed(2)} mm, up/down ${big(0, 1).toFixed(2)} mm | ` + gs.map((g) => `${g}:${cell(g)}`).join(' ');
});
