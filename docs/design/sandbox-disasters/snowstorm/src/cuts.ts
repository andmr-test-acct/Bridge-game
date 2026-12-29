import { bridges, run } from './trial';
for (const q of [0.25, 1.5, 3.5]) {
  const out = bridges.map((b) => {
    const car = run(b.level, b.design, q, true), empty = run(b.level, b.design, q, false);
    return `${b.name}:${car ? 'breaks' : 'holds'}/${empty ? 'breaks' : 'holds'}${car ? ` (${car.first.mode}${car.first.anchor ? ' anchor' : ''} at ${(car.frame / 60).toFixed(1)}s)` : ''}`;
  });
  console.log(`\nq=${q}\n` + out.join('\n'));
}
