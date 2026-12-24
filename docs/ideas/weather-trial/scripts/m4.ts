import fs from 'node:fs';
import { LEVELS, SECRET, fit, get, ref, run } from './lab';
const i = +(process.env.SHARD ?? 0), n = 3; const A = '/home/user/Bridge-game/docs/ideas/m17-probes/designs/', W = '/tmp/claude-0/s/888930961864/scratchpad/w/';
if (i === 0) { const l: any = get('marsh'); const weak = { ...l, anchors: l.anchors.map((a: any) => (a.id === 'A1' ? { ...a, capacity: 0.01 } : a)) }; const { r } = run(weak, ref(l), null); console.log('Z marsh, A1 gone, no shaking:', r.outcome, r.duration.toFixed(1), r.broken.map((b) => b.anchor ?? b.member).join()); }
const files = [...fs.readdirSync(A).filter((f) => f.startsWith('best-')).map((f) => A + f), ...fs.readdirSync(W).filter((f) => f.startsWith('fix-')).map((f) => W + f)];
files.forEach((f, k) => { if (k % n !== i) return; const base = f.split('/').pop()!; const l = LEVELS.find((q) => base.replace(/^(best|fix)-/, '').startsWith(q.id)); if (!l || SECRET.has(l.id)) return; let d; try { d = fit(l, JSON.parse(fs.readFileSync(f, 'utf8'))); } catch { return; }
  if (run(l, d, null).r.outcome !== 'win') return; const c = { w: 0, b: 0, x: 0 };
  for (const g of [0.4, 0.8, 1.2]) for (const seed of [1, 2, 3]) { const { r } = run(l, d, { strength: g, seed }); c[r.outcome !== 'win' ? 'x' : r.broken.length ? 'b' : 'w']++; } console.log('Y', l.id, c.w, c.b, c.x); });
