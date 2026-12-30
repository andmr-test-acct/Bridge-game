// M29 pass 2 probe: the final file (golden-gate.json), every vehicle, whole and with parts out, plus one piece out at a time.
// Run: npx tsx docs/ideas/b090-golden-gate/parts.ts [--each]
import fs from 'node:fs';
import type { Design } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { run, without } from './variants';
const L = JSON.parse(fs.readFileSync('docs/ideas/b090-golden-gate/level.json', 'utf8'));
const D = JSON.parse(fs.readFileSync('docs/ideas/b090-golden-gate/design.json', 'utf8')) as Design;
type M = Design['members'][number];
const x = (id: string) => [...D.joints, ...L.anchors].find((j: { id: string }) => j.id === id).x as number;
const mx = (m: M) => (x(m.a) + x(m.b)) / 2;
const c = (id: string) => /^C\d/.test(id);
const hanger = (m: M) => m.material !== 'road' && c(m.a) && /^R\d/.test(m.b);
const cable = (m: M) => m.material === 'cable' && !hanger(m);
const middle = (m: M) => mx(m) > 6 && mx(m) < 28;
const truss = (m: M) => [m.a, m.b].some((i) => /^B\d/.test(i));
const arch = (m: M) => [m.a, m.b].some((i) => /^K\d/.test(i));
const V = ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'] as const;
const show = (name: string, d: Design) => console.log(`${name} (${d.members.length}): ${V.map((v) => run(L, d, v)).join(' | ')}`);
if (process.argv.includes('--each')) {
  let ok = 0; const cross: string[] = [], inf: string[] = [];
  for (const m of D.members.filter((m) => m.material !== 'road')) {
    const r = run(L, without(D, (o) => o === m), 'heavy-truck');
    if (r.startsWith('crosses')) { ok++; cross.push(`${m.a}-${m.b}:${r.replace('crosses ', '')}`); }
    if (r.includes('inf')) inf.push(`${m.a}-${m.b}`);
  }
  console.log(`heavy truck, one piece out: ${ok} of ${D.members.filter((m) => m.material !== 'road').length} still cross; ${cross.join(' ')}; infinite ${inf.join(' ')}`);
} else {
  const count = (f: (m: M) => boolean) => D.members.filter(f).length;
  console.log({ middleCable: count((m) => cable(m) && middle(m)), sideCables: count((m) => cable(m) && !middle(m)), hangers: count(hanger), middleHangers: count((m) => hanger(m) && middle(m)), truss: count(truss), arch: count(arch), road: count((m) => m.material === 'road') });
  for (const lc of ['self-weight', 'envelope'] as const) { const s = analyseDesign({ ...parseLevelSpec(L), vehicles: ['heavy-truck'] }, D, { loadCase: lc } as never); console.log(lc, 'slack', s.slack.map((id) => { const m = D.members.find((o) => o.id === id)!; return `${m.a}-${m.b}`; })); }
  show('whole', D);
  show('middle cable only, hangers left', without(D, (m) => cable(m) && middle(m)));
  show('middle cable and its hangers', without(D, (m) => (cable(m) || hanger(m)) && middle(m)));
  show('side cables and hangers', without(D, (m) => (cable(m) || hanger(m)) && !middle(m)));
  show('hanger C18', without(D, (m) => hanger(m) && m.a === 'C18'));
  show('all hangers', without(D, hanger));
  show('truss', without(D, truss));
  show('fort arch', without(D, arch));
}
