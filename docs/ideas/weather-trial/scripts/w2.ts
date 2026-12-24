import { DESIGNS, jobs, run } from './lab';
import { wind } from './wind';
// Five seeds at each tier: how many fail, or cross with something broken.
jobs(DESIGNS.filter((x) => !x.key.includes('railway') && !/0[12] /.test(x.key)), ({ l, d, key }) => `${key.padEnd(24)} ` + [30, 40, 50].map((v) => v + ' ' + [1, 2, 3, 4, 5].map((seed) => { const { r } = run(l, d, null, { modifiers: [wind(l, d, v, { seed })] }); return r.outcome !== 'win' ? 'X' : r.broken.length ? 'b' : '.'; }).join('')).join('  '));
