import { DESIGNS, jobs, limits, what } from './lab';
const f = (x: number) => (x === Infinity ? '>1.6' : x.toFixed(1));
jobs(DESIGNS.flatMap((x) => [0, 1, 2].map((v) => ({ ...x, v }))), ({ l, d, key, v }) => {
  const [name, s, e] = ([['a both     ', {}, {}], ['b side only', { vertical: 0 }, {}], ['c no veh in', {}, { vehicleInertia: false }]] as const)[v];
  const r = limits(l, d, { ...s }, 1.6, 0.1, e);
  return `${key} ${name} breaks ${f(r.breakAt)} loses ${f(r.lose)}  ${what(l, r.first)}`;
});
