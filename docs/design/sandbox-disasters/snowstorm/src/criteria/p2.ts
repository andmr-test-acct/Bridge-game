import { all, go } from './p1';
for (const s of ['strong', 'severe', 'extreme']) {
  console.log('\n' + s);
  for (const b of all) {
    const row = [['car', true], ['car', false], ...(b.own !== 'car' ? [[b.own, true]] : [])].map(([v, t]: any) => { const o = go(b, [s], t, v); return `${t ? v : 'off'}: ${o.seq} b${o.broke} c${o.cut} e${o.end} ${o.tally.broken}/${o.tally.pieces}+${o.tally.loose}`; });
    console.log(b.name.padEnd(24), row.join(' | '));
  }
}
