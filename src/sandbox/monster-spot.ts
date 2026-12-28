// Where the monster thumps when you don't aim (S5): a half metre in the middle 60% of the road, picked by a seed, so the same
// bridge gives the same spots every time. DOM-free.
type Road = { start: { x: number }; end: { x: number } };

export function monsterSpot({ start, end }: Road, seed: number): number {
  const span = end.x - start.x;
  const first = Math.ceil((start.x + 0.2 * span) * 2);
  const count = Math.floor((end.x - 0.2 * span) * 2) - first + 1;
  const n = seed + 0x6d2b79f5;
  let bits = Math.imul(n ^ (n >>> 15), n | 1);
  bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
  return (first + Math.floor((((bits ^ (bits >>> 14)) >>> 0) / 4294967296) * count)) / 2;
}

/** The next seed whose spot differs from this one's, so a new spot never looks like the old one. */
export function nextSpot(road: Road, seed: number): { seed: number; at: number } {
  const was = monsterSpot(road, seed);
  let next = seed;
  let at = was;
  // A road under about 2 m has room for one spot only, so it gives up after a while.
  while (at === was && next < seed + 50) at = monsterSpot(road, ++next);
  return { seed: next, at };
}
