import { DESIGNS, jobs, run, SECRET } from './lab';
// Whole / crossed with something broken / not across, over 8 seeds and 7 strengths.
jobs(DESIGNS, ({ l, d, key }) => { const rail = key.includes('railway'); const out: string[] = []; const n = { w: 0, b: 0, x: 0 }; const what: Record<string, number> = {};
  for (const g of rail ? [0.4, 0.8] : [0.2, 0.4, 0.8, 1.2]) { let row = ''; for (const seed of rail ? [1, 2, 3] : [1, 2, 3, 4, 5, 6, 7, 8]) { const { r } = run(l, d, { strength: g, seed }); const c = r.outcome !== 'win' ? 'x' : r.broken.length ? 'b' : 'w'; n[c]++; row += c === 'w' ? '.' : c; if (c === 'b') { const k = r.failure!.anchorId ? 'anchor' : r.failure!.material + ' member'; what[k] = (what[k] ?? 0) + 1; } } out.push(`${g}:${row}`); }
  return `${key.padEnd(24)} ${out.join(' ')} | whole ${n.w} partial ${n.b} lost ${n.x} ${SECRET.has(l.id) ? '' : JSON.stringify(what)}`; });
