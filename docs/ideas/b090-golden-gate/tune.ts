// Which shape still stands with one hanger out? Heavy truck and car; whole, C-middle hanger out, a quarter hanger out, main cable out.
import { make, run, without } from './variants';
const isC = (id: string) => /^C\d/.test(id);
for (const [main, top, sag, depth] of [[22, 9, 1.5, 1.75], [22, 9, 1.5, 2], [22, 9, 1, 2], [20, 9, 1.5, 1.5], [20, 9, 1.5, 2], [18, 9, 1.5, 1.5], [22, 9, 3, 1.5], [22, 9, 3, 2]] as const) {
  const b = make({ side: 6, main, arch: 6, top, sag, depth, deckPins: true, hangers: 'steel', posts: true });
  const mid = 2 * Math.round((b.W + b.E) / 4), quarter = b.W + 6;
  const h = (x: number) => without(b.design, (m) => m.a === `C${x}` && m.b === `R${x}`);
  const noMain = without(b.design, (m) => [m.a, m.b].some((i) => isC(i) && +i.slice(1) > b.W && +i.slice(1) < b.E));
  const go = (d: typeof b.design) => ['car', 'heavy-truck'].map((c) => run(b.level, d, c as never).replace(/ ".*/, '')).join(', ');
  console.log(`${main} top ${top} sag ${sag} depth ${depth}: whole ${go(b.design)} | hanger ${mid} ${go(h(mid))} | hanger ${quarter} ${go(h(quarter))} | no main cable ${go(noMain)}`);
}
