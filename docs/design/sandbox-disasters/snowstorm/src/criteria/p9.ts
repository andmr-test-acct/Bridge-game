import { all, go, SNOW } from './p1';
Object.assign(SNOW as any, { extreme: 4, road: 2 });
for (const t of [true, false]) console.log(t, all.filter((b) => go(b, ['extreme'], t).seq[0] === 'held-extreme').length, ['marsh', 'heavy-river'].map((n) => go(all.find((b) => b.name === 'level:' + n), ['extreme'], t).seq[0]));
