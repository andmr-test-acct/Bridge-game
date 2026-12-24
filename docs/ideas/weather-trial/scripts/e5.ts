import { DESIGNS, jobs, run, SECRET } from './lab';
import { quakeStatic, staticLimit } from './quakestatic';
const f = (x: number) => (x === Infinity ? '>1.6' : x.toFixed(2));
jobs(DESIGNS, ({ l, d, key }) => {
  const s = staticLimit(l, d);
  const out: string[] = []; const base = quakeStatic(l, d, 0).ranked.slice(0, 3).map((x) => x.id);
  for (const seed of [1, 2, 3]) {
    let g = 0.1, r = run(l, d, { seed, strength: g }).r; while (!r.broken.length && g < 1.55) { g += 0.1; r = run(l, d, { seed, strength: g }).r; }
    if (!r.broken.length) { out.push('>1.5'); continue; }
    const id = r.failure!.memberId ?? r.failure!.anchorId!;
    const at = quakeStatic(l, d, g).ranked; const rank = at.findIndex((x) => x.id === id) + 1;
    out.push(`${g.toFixed(1)}${SECRET.has(l.id) ? '' : ' ' + id}#${rank}(util ${at[rank - 1]?.u.toFixed(2)}${base.includes(id) ? ', top3 without quake' : ''})`);
  }
  return `${key.padEnd(26)} static ${f(s.k)}${SECRET.has(l.id) ? '' : ' ' + s.q.id} | ${out.join(' | ')}`;
});
