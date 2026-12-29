import { bridges, run } from './trial';
for (const [q, slab] of [[2.5, 3], [2.5, 6], [3, 4]]) {
  const holds = bridges.filter((b) => !run(b.level, b.design, q, true, 8, 14, slab)).map((b) => b.name);
  const pile = bridges.filter((b) => !run(b.level, b.design, q, true, 8, 14, 0)).map((b) => b.name);
  console.log(`pile ${q}, slab +${slab}: holds with slab ${holds.join(' ')} | holds pile only ${pile.join(' ')}`);
}
