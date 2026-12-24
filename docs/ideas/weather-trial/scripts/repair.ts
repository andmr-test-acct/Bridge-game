import fs from 'node:fs';
import { get, cheap, cost, SECRET } from './lab';
import { anchorsWithPiers } from './src/core/level';
import type { Design } from './src/core/design';
import { MATERIALS, type MaterialId } from './src/core/materials';
import { createSimulation } from './src/physics/dynamic/simulation';
import { makeShake } from './src/physics/loads/shake';
import { quakeMargin, setQuake } from './rq';
// Repair the cheapest design by the best single change per dollar, again and again, until nothing is over 97%.
const [id, gs, limit = '80', target = '0.97'] = process.argv.slice(2);
const g = +gs, T = +target, t0 = performance.now();
const l = get(id), shake = makeShake({ strength: g }), start = cheap(l);
const left = () => +limit - (performance.now() - t0) / 1000;
const excess = (d: Design): number => {
  const s = createSimulation(l, d, { shake, unbreakable: true });
  const r = s.runUntilDone();
  if (r.outcome !== 'win') return 99;
  let e = 0;
  for (const u of [...Object.values(r.peakUtilisation), ...Object.values(s.peakAnchor)]) e += Math.max(0, u - T);
  return e;
};
const mats = l.materials.filter((m) => !MATERIALS[m].deck);
const positions = (d: Design) => new Map([...anchorsWithPiers(l, d.piers), ...d.joints].map((p) => [p.id, p]));
function changes(d: Design): Design[] {
  const out: Design[] = [];
  const pos = positions(d);
  const len = (a: string, b: string, p = pos) => Math.hypot(p.get(a)!.x - p.get(b)!.x, p.get(a)!.y - p.get(b)!.y);
  for (const m of d.members) if (!MATERIALS[m.material].deck) for (const x of mats) if (x !== m.material && len(m.a, m.b) <= MATERIALS[x].maxLength + 1e-9) out.push({ ...d, members: d.members.map((q) => (q === m ? { ...q, material: x as MaterialId } : q)) });
  const ids = [...pos.keys()], have = new Set(d.members.flatMap((m) => [m.a + '|' + m.b, m.b + '|' + m.a]));
  let k = 1; while (d.members.some((m) => m.id === `R${k}`)) k++;
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const n = len(ids[i], ids[j]);
    if (have.has(ids[i] + '|' + ids[j]) || n < 1e-6 || (l.anchors.some((a) => a.id === ids[i]) && l.anchors.some((a) => a.id === ids[j]))) continue;
    for (const x of mats) if (n <= MATERIALS[x].maxLength + 1e-9) out.push({ ...d, members: [...d.members, { id: `R${k}`, a: ids[i], b: ids[j], material: x as MaterialId }] });
  }
  const deck = new Set(d.members.filter((m) => MATERIALS[m.material].deck).flatMap((m) => [m.a, m.b]));
  for (const jt of d.joints) if (!deck.has(jt.id)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = jt.x + dx * l.gridSpacing, y = jt.y + dy * l.gridSpacing;
    if (x < l.buildArea.minX || x > l.buildArea.maxX || y < l.buildArea.minY || y > l.buildArea.maxY || [...pos.values()].some((p) => Math.hypot(p.x - x, p.y - y) < 1e-6)) continue;
    const n: Design = { ...d, joints: d.joints.map((q) => (q === jt ? { ...q, x, y } : q)) };
    const p2 = positions(n);
    if (n.members.every((m) => len(m.a, m.b, p2) <= MATERIALS[m.material].maxLength + 1e-9)) out.push(n);
  }
  return out;
}
let d = structuredClone(start), e = excess(d), n = 0;
const c0 = cost(l, start), e0 = e; const log: string[] = [];
while (e > 0 && left() > 0) {
  let best: { d: Design; e: number; score: number } | null = null;
  const list = changes(d);
  for (const c of list) {
    if (left() < 0) break;
    const x = excess(c); if (x >= e - 1e-4) continue;
    const dc = Math.max(20, cost(l, c) - cost(l, d));
    const score = (e - x) / dc;
    if (!best || score > best.score) best = { d: c, e: x, score };
  }
  if (!best) break;
  d = best.d; e = best.e; n++; log.push(`${e.toFixed(2)}@$${Math.round(cost(l, d))}`);
}
setQuake(g);
const mr = quakeMargin({ ...l, budget: 1e9 }, d);
if (!SECRET.has(id)) fs.writeFileSync(`/tmp/claude-0/s/888930961864/scratchpad/w/fix-${id}-${g}.json`, JSON.stringify(d));
const c1 = cost(l, d);
console.log(`${id.padEnd(15)} ${g}: over by ${e0.toFixed(2)} -> ${e === 0 ? `FIXED +${((c1 / c0 - 1) * 100).toFixed(1)}% ($${Math.round(c0)} to $${Math.round(c1)}), ${n} changes` : `not fixed, still over by ${e.toFixed(2)} after ${n} changes at $${Math.round(c1)}`}; crosses ${mr.passes}, with margin ${mr.robust}; budget $${l.budget} three stars $${l.stars.three}; ${(+limit - left()).toFixed(0)}s${left() < 0 ? ' TIME' : ''}${SECRET.has(id) ? '' : ' ' + log.join(' ')}`);
