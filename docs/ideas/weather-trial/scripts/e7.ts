import { DESIGNS, jobs, run } from './lab';
import { nudgeDesign } from './src/validation/robustness';
// Fairness: win or lose at every strength, for the design and five nudged copies (joints moved by up to 2% of the grid).
jobs(DESIGNS.filter((x) => !x.key.includes('railway')), ({ l, d, key }) => {
  const gs = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
  const row = (D: typeof d) => gs.map((g) => { const { r } = run(l, D, { strength: g }); return r.outcome !== 'win' ? 'x' : r.broken.length ? 'b' : '.'; }).join('');
  const own = row(d);
  const nud = [1, 2, 3, 4, 5].map((s) => row(nudgeDesign(d, s, l.gridSpacing)));
  const flips = gs.filter((_, i) => new Set([own, ...nud].map((r) => (r[i] === 'x' ? 'x' : '.'))).size > 1);
  const back = [own, ...nud].filter((r) => /x.*[.b]/.test(r)).length;
  return `${key.padEnd(26)} own ${own}  nudged ${nud.join(' ')}  strengths where a nudge flips it: ${flips.join(',') || 'none'}; stronger passes after weaker fails: ${back}/6`;
});
