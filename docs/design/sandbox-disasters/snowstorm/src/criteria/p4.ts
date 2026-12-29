import { all, go, SNOW } from './p1';
const S: any = SNOW, base = { ...S };
const by = (n: string) => all.find((b) => b.name.endsWith(':' + n));
const strongest = ['marsh', 'heavy-river', 'the-canyon', 'last-crossing'].map(by);
const lim = (ok: (k: number) => boolean) => { let lo = 0, hi = 3; if (!ok(0.05)) return 'none'; while (hi - lo > 0.01) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } return lo.toFixed(2); };
console.log('Extreme scale limit (1 = 2.5 + 2 on the road)');
for (const b of [...strongest, by('stone-arch'), by('stone-viaduct'), by('first-crossing'), by('railway-truss')]) {
  const t = (v: string, tr: boolean) => lim((k) => { S.extreme = 2.5 * k; S.road = 2 * k; const o = go(b, ['extreme'], tr, v); return !o.broke; });
  console.log(b.name, 'car', t('car', true), 'off', t('car', false), b.own !== 'car' ? `${b.own} ${t(b.own, true)}` : '');
}
Object.assign(S, base);
console.log('starter: smallest scale at which Severe / Extreme cut it');
for (const tr of [true, false]) console.log(tr ? 'car' : 'off', 'severe', lim((k) => { S.severe = 1.5 * k; return go(by('starter'), ['severe'], tr).cut === null; }), 'extreme', lim((k) => { S.severe = 1.5; S.extreme = 2.5 * k; S.road = 2 * k; return go(by('starter'), ['extreme'], tr).cut === null; }));
Object.assign(S, base);
for (const st of [0.15, 0.2, 0.25]) { S.strong = st; const row = all.filter((b) => b.name.startsWith('ready') || b.own === 'truck').map((b) => { const o = go(b, Array(20).fill('strong'), true, b.own); return `${b.name}(${b.own}):${o.seq.length}`; }); console.log('Strong', st, 'calls until the road is cut:', row.join(' ')); }
S.strong = 0.15;
console.log('Strong, Severe, Extreme in turn, and Severe then Extreme');
for (const b of strongest) for (const tr of [true, false]) console.log(b.name, tr ? 'car' : 'off', go(b, ['strong', 'severe', 'extreme'], tr).seq.join(), '|', go(b, ['severe', 'extreme'], tr).seq.join(), '|', go(b, ['extreme', 'extreme'], tr).seq.join());
