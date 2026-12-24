import { DESIGNS, jobs } from './lab'; import { Wreck, type Tool } from './src/trial/wreck';
const tools: Tool[] = ['quake', 'rock', 'meteor', 'tornado', 'ice'];
jobs(DESIGNS.filter((x) => x.n === 'ref' && !x.key.includes('railway')), ({ l, d, key }) => {
  const xs = l.anchors.map((a) => a.x), a = Math.min(...xs), b = Math.max(...xs); const out: string[] = [];
  const idle = new Wreck(l, d, true); for (let i = 0; i < 1200; i++) { idle.sim.step(); idle.after(); } out.push(`idle20s ${idle.broken}${idle.downAt === null ? '' : 'DOWN'} laps ok`);
  for (const tool of tools) out.push(tool + ' ' + [0, 1, 2, 3].map((p) => { const w = new Wreck(l, d, true); let n = 0; const every = tool === 'quake' ? 7 : tool === 'tornado' ? 6 : 1.5; const spots = [0.5, 0.3, 0.7, 0.4, 0.6, 0.2, 0.8];
    for (let i = 0; i < 60 * 24 && w.downAt === null; i++) { if (tool === 'ice' ? i === 60 : i >= 60 && (i - 60) % Math.round(every * 60) === 0) { w.use(tool, p, a + (b - a) * spots[n % 7]); n++; } w.sim.step(); w.after(); if (![...w.sim.nodes].every((q) => Number.isFinite(w.sim.position(q).y))) return 'NaN'; }
    return w.downAt === null ? `-(${n},b${w.broken})` : tool === 'ice' ? `${Math.round(w.ice * 100)}cm` : String(n); }).join('/'));
  return `${key.padEnd(23)} ${out.join(' | ')}`; });
