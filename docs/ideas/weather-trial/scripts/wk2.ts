import { DESIGNS, jobs } from './lab'; import { Wreck, type Tool } from './src/trial/wreck';
jobs(DESIGNS.filter((x) => x.n === 'ref' && !x.key.includes('railway')), ({ l, d, key }) => {
  const out: string[] = [];
  for (const tool of ['fire', 'monster', 'rock'] as Tool[]) out.push(tool + ' ' + [0, 1, 2, 3].map((p) => { const w = new Wreck(l, d, true); let n = 0;
    for (let i = 0; i < 60 * (tool === 'fire' ? 45 : 24) && w.downAt === null; i++) { if (tool === 'fire' ? i === 60 : i >= 60 && (i - 60) % (tool === 'rock' ? 150 : 400) === 0) { w.use(tool, p); n++; } w.sim.step(); w.after(); if (i % 60 === 0 && ![...w.sim.nodes].every((q) => Number.isFinite(w.sim.position(q).y))) return 'NaN'; }
    return w.downAt === null ? `-(b${w.broken})` : tool === 'fire' ? `${(w.downAt - 2.3).toFixed(0)}s` : String(n); }).join('/'));
  // Tornado: does it carry off the vehicle, starting at different moments of a crossing?
  out.push('caught ' + [1, 2, 3].map((p) => { let c = 0; const T = [0, 1, 2, 3, 4, 5, 6, 7]; for (const at of T) { const w = new Wreck(l, d, true); let got = false; for (let i = 0; i < 60 * (at + 9); i++) { if (i === Math.round(at * 60)) w.use('tornado', p); w.sim.step(); w.after(); if ((w.sim as any).drivers.some((q: any) => q.constructor.name === 'Flying')) { got = true; break; } } if (got) c++; } return `${c}/${T.length}`; }).join(' '));
  return `${key.padEnd(23)} ${out.join(' | ')}`; });
