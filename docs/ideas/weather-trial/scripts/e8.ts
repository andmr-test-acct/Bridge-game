import { DESIGNS, jobs, run } from './lab';
import { quakeStatic } from './quakestatic';
// How well does a static sideways-and-up/down force predict the shaking? One line per run: J <json>.
const VIEWS: Record<string, [number, number][]> = {
  full: [[1, 0.5], [1, -0.5], [-1, 0.5], [-1, -0.5]],
  code: [[1, 0.15], [1, -0.15], [-1, 0.15], [-1, -0.15], [0.3, 0.5], [0.3, -0.5], [-0.3, 0.5], [-0.3, -0.5]],
  side: [[1, 0], [-1, 0]],
};
jobs(DESIGNS.filter((x) => !x.key.includes('railway')), ({ l, d, key }) => {
  const lines: string[] = [];
  for (const g of [0.2, 0.4, 0.8]) {
    const views = Object.fromEntries(Object.entries(VIEWS).map(([n, c]) => [n, quakeStatic(l, d, g, 0.5, c).ranked]));
    for (const seed of [1, 2, 3, 4, 5]) {
      const { r } = run(l, d, { strength: g, seed });
      const id = r.failure ? (r.failure.memberId ?? r.failure.anchorId) : null;
      const v = Object.fromEntries(Object.entries(views).map(([n, rk]) => [n, { max: +rk[0].u.toFixed(3), rank: id ? rk.findIndex((x) => x.id === id) + 1 : 0, u: id ? +(rk.find((x) => x.id === id)?.u ?? 0).toFixed(3) : 0 }]));
      lines.push('J' + JSON.stringify({ key: key.slice(0, 2) + (key.endsWith('cheap') ? 'c' : ''), g, seed, broke: !!id, v }));
    }
  }
  return lines.join('\n');
});
