import { DESIGNS, jobs, run, SECRET } from './lab';
// Main levels, both possible rules, over five seeds: X = fails to cross, b = crosses with something broken, . = whole.
jobs(DESIGNS.flatMap((x) => [0.2, 0.4, 0.8].map((g) => ({ ...x, g }))), ({ l, d, key, g }) => {
  const s = [1, 2, 3, 4, 5].map((seed) => { const { r } = run(l, d, { strength: g, seed }); return r.outcome !== 'win' ? 'X' : r.broken.length ? 'b' : '.'; }).join('');
  const { r } = run(l, d, { strength: g });
  const none = run(l, d, null).r;
  const pk = (x: typeof r) => (100 * Math.max(...Object.values(x.peakUtilisation))).toFixed(0);
  return `${key.padEnd(26)} ${g} seeds ${s}  busiest member ${pk(none)}% without shaking, ${pk(r)}% with (seed 1)${SECRET.has(l.id) ? '' : ''}`;
});
