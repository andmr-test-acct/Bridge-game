import { DESIGNS, jobs, run } from './lab';
// Weakest strength at which anything breaks (0.1 g scan, then halved to 0.025 g), by rhythm, seed, length and start.
const cfg: [string, object][] = [
  ...[1, 2, 4, 8, 16].map((hz) => [`hz${hz}`, { hz }] as [string, object]),
  ...[2, 3, 4, 5].map((seed) => [`seed${seed}`, { seed }] as [string, object]),
  ...[2, 5].map((length) => [`len${length}`, { length, build: 0.5 }] as [string, object]),
  ['start2', { start: 2 }], ['noveh-hz2', { NV: 1 }],
];
jobs(DESIGNS.flatMap((x) => cfg.map((c) => ({ ...x, c }))), ({ l, d, key, c: [name, s] }) => {
  const { NV, ...spec } = s as any;
  const extra = NV ? { vehicles: [], timeLimit: 6 } : {};
  const breaks = (g: number) => run(l, d, { ...spec, strength: g }, extra).r.broken.length > 0;
  let g = 0.1; while (g <= 1.25 && !breaks(g)) g += 0.1;
  if (g > 1.25) return `${key.slice(0, 26).padEnd(27)}${name}=>1.2`;
  let lo = g - 0.1, hi = g; for (let i = 0; i < 2; i++) { const m = (lo + hi) / 2; if (breaks(m)) hi = m; else lo = m; }
  return `${key.slice(0, 26).padEnd(27)}${name}=${hi.toFixed(2)}`;
});
