import { DESIGNS, jobs, run, SECRET, what } from './lab';
import { wind } from './wind';
const VS = [20, 30, 40, 50, 60];
jobs(DESIGNS.filter((x) => !x.key.includes('railway')).flatMap((x) => [0, 1, 2, 3].map((c) => ({ ...x, c }))), ({ l, d, key, c }) => {
  const [name, o, extra] = ([['all        ', {}, {}], ['lift only  ', { drag: 0 }, {}], ['drag only  ', { lift: 0 }, {}], ['no vehicle ', {}, { vehicles: [], timeLimit: 8 }]] as const)[c];
  let first = '';
  const row = VS.map((v) => { const { r } = run(l, d, null, { modifiers: [wind(l, d, v, o)], ...extra }); if (r.broken.length && !first) first = `${v}: ${what(l, r)}`; const pk = Math.max(...Object.values(r.peakUtilisation)); return (c === 3 ? (r.broken.length ? 'X' : '.') : r.outcome !== 'win' ? 'X' : r.broken.length ? 'b' : '.') + (100 * pk).toFixed(0).padStart(4); }).join(' ');
  return `${key.padEnd(24)} ${name} ${row}  ${first}`;
});
