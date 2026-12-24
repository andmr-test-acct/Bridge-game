import { DESIGNS, jobs } from './lab';
import { modelFromDesign } from './src/physics/static/analyse';
import { TrussSystem, staticDisplacements } from './src/physics/static/solver';
import { MATERIALS } from './src/core/materials';
import { hypot } from './src/core/trig';
// Lowest natural frequencies by inverse iteration with deflation (all cables active).
jobs(DESIGNS, ({ l, d, key }) => {
  const m = modelFromDesign(l, d);
  const sys = new TrussSystem(m, MATERIALS, new Set(m.members.map((x) => x.id)));
  if (!sys.factor()) return `${key} mechanism`;
  const pos = new Map(m.nodes.map((n) => [n.id, n]));
  const mass = new Map(m.nodes.map((n) => [n.id, 0]));
  for (const q of m.members) { const a = pos.get(q.a)!, b = pos.get(q.b)!; const w = MATERIALS[q.material].massPerMetre * hypot(a.x - b.x, a.y - b.y) / 2000; mass.set(q.a, mass.get(q.a)! + w); mass.set(q.b, mass.get(q.b)! + w); }
  const N = Math.max(...[...sys.dofs.values()].flatMap((v) => [v.x, v.y])) + 1;
  const M = new Float64Array(N), X = new Uint8Array(N);
  for (const [id, v] of sys.dofs) { if (v.x >= 0) { M[v.x] = mass.get(id)!; X[v.x] = 1; } if (v.y >= 0) M[v.y] = mass.get(id)!; }
  const modes: Float64Array[] = []; const out: string[] = []; let tot = 0; for (const [id, v] of sys.dofs) if (v.x >= 0) tot += mass.get(id)!;
  for (let k = 0; k < 4; k++) {
    let v = Float64Array.from({ length: N }, (_, i) => Math.sin(i * 1.7 + k + 1)); let lam = 0;
    for (let it = 0; it < 300; it++) {
      for (const q of modes) { let c = 0; for (let i = 0; i < N; i++) c += q[i] * M[i] * v[i]; for (let i = 0; i < N; i++) v[i] -= c * q[i]; }
      const f = Float64Array.from(v, (x, i) => x * M[i]); const u = Float64Array.from(sys.displacements(f));
      let c = 0; for (let i = 0; i < N; i++) c += u[i] * M[i] * u[i]; c = Math.sqrt(c); lam = 1 / c; v = u.map((x) => x / c);
    }
    modes.push(v); let px = 0; for (let i = 0; i < N; i++) if (X[i]) px += M[i] * v[i];
    out.push(`${(Math.sqrt(lam) / 6.2832).toFixed(1)}Hz(${((px * px / tot) * 100).toFixed(0)}% sideways)`);
  }
  return `${key} ${out.join(' ')}`;
});
