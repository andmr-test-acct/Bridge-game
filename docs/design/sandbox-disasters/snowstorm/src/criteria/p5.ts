import { all, go, SNOW, SLIDE } from './p1';
import { diagnose } from './new/src/learning/diagnosis';
import { deltaE2000 } from './new/src/render/looks';
import { analysisColour } from './new/src/render/analysis-colours';
const S: any = SNOW; S.strong = 0.15;
const by = (n: string) => all.find((b) => b.name.endsWith(':' + n));
console.log('Strong 0.15, any break?'); const bad: string[] = [];
for (const b of all) for (const [v, t] of [['car', true], ['car', false], [b.own, true]] as any) { const o = go(b, ['strong'], t, v); if (o.broke) bad.push(b.name + v); }
console.log(bad.length ? bad : 'none');
console.log('no snow at all (humps car, cable-stays truck):'); S.strong = 1e-9; for (const [n, v] of [['humps', 'car'], ['cable-stays', 'truck']]) { const o = go(by(n), Array(8).fill('strong'), true, v); console.log(n, o.seq.length, o.broke); } S.strong = 0.15;
console.log('S16 ladder on the starter at Strong'); for (const v of ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy', 'train']) { const o = go(by('starter'), ['strong'], true, v); console.log(v, o.seq, o.broke, o.end); }
for (const v of ['monster-truck', 'train']) for (const s of ['severe', 'extreme']) { const o = go(by('starter'), [s], true, v); console.log(s, v, o.broke); }
console.log('mixed:'); for (const c of [['strong', 'quake:strong'], ['strong', 'rock:severe'], ['quake:severe', 'severe']]) { const o = go(by('towers'), c, true); console.log(c.join('+'), o.seq, o.broke, o.end); }
for (const k of [0.9, 1.1]) { S.extreme = 2.5 * k; S.road = 2 * k; console.log('extreme x', k, all.filter((b) => { const o = go(b, ['extreme'], true); return o.seq[0] === 'held-extreme'; }).length, all.filter((b) => go(b, ['extreme'], false).seq[0] === 'held-extreme').length); }
S.extreme = 2.5; S.road = 2;
console.log('trial order: pile first, slide 6.5 s'); // needs longer visit; only the engine order differs
const others = ['#43a047', '#fbc02d', '#e53935', '#8d6e63', '#9e9e9e', '#ffd54f', '#ffb300', '#5a2d82', '#b34f00'];
for (const st of ['tension', 'compression'] as const) for (let i = 0; i <= 100; i++) others.push(analysisColour(st, i / 100));
for (const c of ['#ffffff', '#8fa6c8', '#6f86ad', '#c4d2ea']) { const r = others.map((o) => [deltaE2000(c, o), o] as const).sort((a, b) => a[0] - b[0])[0]; console.log(c, r[0].toFixed(1), r[1]); }
const t0 = performance.now(); go(by('covered-truss'), ['strong'], true); console.log('ms', performance.now() - t0);
