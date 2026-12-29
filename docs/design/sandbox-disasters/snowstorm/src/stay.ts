import { bridges, run } from './trial';
for (const [q, d] of [[2.5, 1], [2.5, 2], [1.5, 3]]) {
  const holds = bridges.filter((b) => !run(b.level, b.design, q, true, 8, 14, d)).map((b) => b.name);
  console.log(`pile ${q}, road snow left behind +${d}: ${holds.length} hold: ${holds.join(' ')}`);
}
