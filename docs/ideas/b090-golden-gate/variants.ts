// Throwaway probe for B-090 / M29 pass 1. Run: npx tsx docs/ideas/b090-golden-gate/variants.ts a|b [--save] (a: 40 m, b: 42 m)
// Builds candidate Golden Gate bridges, checks them, and runs every Discover vehicle, whole and with parts taken out.
import fs from 'node:fs';
import type { Design } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { validateLevel } from '../../../src/core/level-schema';
import { choiceVehicles, VEHICLES, type VehicleChoice } from '../../../src/core/vehicles';
import { diagnose } from '../../../src/learning/diagnosis';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { costOf } from '../../../src/validation/robustness';
import { overLengthMembers } from '../../../tools/lib/over-length';

type M = Design['members'][number];
interface Opt { side: number; main: number; arch: number; top: number; sag: number; depth: number; deckPins: boolean; hangers: 'steel' | 'cable'; posts?: boolean }
const q = (v: number) => Math.round(v * 4) / 4;

export function make(o: Opt) {
  const W = o.side, E = W + o.main, P = E + o.side, L = P + o.arch, mid = (W + E) / 2;
  const anchors: object[] = [
    { id: 'A1', x: 0, y: 0, support: 'pin' }, { id: 'A2', x: L, y: 0, support: 'pin' },
    { id: 'WT', x: W, y: o.top, support: 'pin' }, { id: 'ET', x: E, y: o.top, support: 'pin' },
    { id: 'P', x: P, y: 0, support: 'pin' },
    { id: 'F1', x: P, y: -3, support: 'pin' }, { id: 'F2', x: L, y: -3, support: 'pin' },
  ];
  if (o.deckPins) anchors.push({ id: 'WD', x: W, y: 0, support: 'pin' }, { id: 'ED', x: E, y: 0, support: 'pin' });
  const joints: Design['joints'] = [], members: M[] = [];
  const j = (id: string, x: number, y: number) => { joints.push({ id, x, y }); return id; };
  const m = (a: string, b: string, material: M['material']) => members.push({ id: `m${members.length}`, a, b, material });
  const road = (x: number) => x === 0 ? 'A1' : x === L ? 'A2' : x === P ? 'P' : o.deckPins && x === W ? 'WD' : o.deckPins && x === E ? 'ED' : `R${x}`;
  for (let x = 2; x < L; x += 2) if (road(x) === `R${x}`) j(`R${x}`, x, 0);
  for (let x = 0; x < L; x += 2) {
    if (o.posts && x < P) { j(`R${x + 1}`, x + 1, 0); m(road(x), `R${x + 1}`, 'road'); m(`R${x + 1}`, road(x + 2), 'road'); } else m(road(x), road(x + 2), 'road');
  }
  for (let x = 1; x < P; x += 2) j(`B${x}`, x, -o.depth);
  for (let x = 1; x < P; x += 2) {
    if (o.posts) m(`R${x}`, `B${x}`, 'steel');
    m(road(x - 1), `B${x}`, 'steel'); m(`B${x}`, road(x + 1), 'steel');
    const skip = o.deckPins && (x + 1 === W || x + 1 === E);
    if (x + 2 < P && !skip) m(`B${x}`, `B${x + 2}`, 'steel');
  }
  const cable = (xs: number[], y: (x: number) => number, from: string, to: string) => {
    let last = from;
    for (const x of xs) { const id = j(`C${x}`, x, q(y(x))); m(last, id, 'cable'); m(id, road(x), o.hangers === 'cable' || y(x) > 4 ? 'cable' : 'steel'); last = id; }
    m(last, to, 'cable');
  };
  const evens = (a: number, b: number) => { const r: number[] = []; for (let x = Math.floor(a / 2) * 2 + 2; x < b; x += 2) r.push(x); return r; };
  const side = (d: number) => o.top * d / o.side - 1.2 * (d / o.side) * (1 - d / o.side);
  cable(evens(0, W), (x) => side(x), 'A1', 'WT');
  cable(evens(W, E), (x) => o.sag + (o.top - o.sag) * ((x - mid) / (o.main / 2)) ** 2, 'WT', 'ET');
  cable(evens(E, P), (x) => side(P - x), 'ET', 'P');
  // The arch over the fort: a rib braced to the road.
  j('K1', P + 1, -1.5); j('K2', P + o.arch / 2, -1); j('K3', L - 1, -1.5);
  m('F1', 'K1', 'steel'); m('K1', 'K2', 'steel'); m('K2', 'K3', 'steel'); m('K3', 'F2', 'steel');
  m('K1', 'P', 'steel'); m('K1', road(P + 2), 'steel'); m('K2', road(P + 2), 'steel'); m('K2', road(L - 2), 'steel'); m('K3', road(L - 2), 'steel'); m('K3', 'A2', 'steel');
  const level = {
    schemaVersion: 2, id: 'discover-golden-gate', name: 'Golden Gate Bridge', mood: 'river-dusk', gridSpacing: 0.25,
    terrain: { banks: [
      { polygon: [{ x: -14, y: 0 }, { x: 0, y: 0 }, { x: 0, y: -2 }, { x: W - 1, y: -3.75 }, { x: W - 1, y: -20 }, { x: -14, y: -20 }] },
      { polygon: [{ x: L, y: 0 }, { x: L + 14, y: 0 }, { x: L + 14, y: -20 }, { x: P - 0.5, y: -20 }, { x: P - 0.5, y: -3 }, { x: L, y: -3 }] }] },
    anchors: anchors.map((a) => ({ type: 'rock', ...a })),
    towers: [
      { id: 'north', x: W, width: 0.5, bottomY: -10, topY: o.top + 0.5 }, { id: 'south', x: E, width: 0.5, bottomY: -10, topY: o.top + 0.5 }],
    buildArea: { minX: -1, minY: -4, maxX: L + 1, maxY: o.top + 1 },
    road: { start: { x: 0, y: 0 }, end: { x: L, y: 0 } }, goal: { x: L + 1 },
    materials: ['road', 'wood', 'steel', 'cable'], vehicles: ['heavy-truck'], budget: 1_000_000_000, vehicleChoice: true,
  };
  return { level, design: { schemaVersion: 1, joints, members } as Design, W, E, P, L };
}

const CHOICES: VehicleChoice[] = ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'];
const pct = (u: number | undefined) => u === undefined ? 'n/a' : Number.isFinite(u) ? `${Math.round(u * 100)}%` : 'inf';
export function run(raw: object, design: Design, choice: VehicleChoice) {
  const ids = choiceVehicles(choice);
  const level = { ...parseLevelSpec(raw), vehicles: ids };
  const s = analyseDesign(level, design, { loadCase: 'envelope' });
  const sim = createSimulation(level, design, { vehicles: ids.map((v) => ({ vehicle: VEHICLES[v] })) } as never);
  const r = sim.runUntilDone(60 * 60);
  const won = (r as { outcome: string }).outcome === 'win';
  const card = won ? '' : ` "${diagnose({ level, design, result: r, vehicles: sim.vehicles.map((v) => ({ id: v.id, state: v.state })) }).card.title}"`;
  return `${won ? 'crosses' : 'falls'} ${s.stable ? pct(s.critical?.utilisation) : 'unstable'}${card}`;
}
export function without(d: Design, out: (m: M) => boolean): Design {
  const members = d.members.filter((m) => !out(m));
  const used = new Set(members.flatMap((m) => [m.a, m.b]));
  return { ...d, members, joints: d.joints.filter((x) => used.has(x.id)) };
}
export const report = (name: string, o: Opt, parts = false) => {
  const b = make(o);
  const bad = validateLevel({ ...b.level, stars: { two: 2_000_000, three: 1_000_000 } });
  const lvl = parseLevelSpec(b.level);
  console.log(`\n## ${name} L=${b.L} towers ${b.W},${b.E} pylon ${b.P}; ${b.design.members.length} pieces; $${Math.round(costOf(lvl, b.design))}; over-length ${overLengthMembers(lvl, b.design).length}; level errors ${JSON.stringify(bad)}`);
  for (const c of CHOICES) console.log(`  ${c}: ${run(b.level, b.design, c)}`);
  if (parts) {
    const at = (m: M, re: RegExp) => re.test(m.a) || re.test(m.b);
    const jx = (id: string) => [...b.design.joints, ...(b.level.anchors as { id: string; x: number }[])].find((x) => x.id === id)!.x;
    const mx = (m: M) => (jx(m.a) + jx(m.b)) / 2;
    const isCable = (m: M) => m.material === 'cable';
    const hanger = (m: M) => m.material !== 'road' && at(m, /^C\d/) && !(/^C/.test(m.a) && /^C/.test(m.b)) && !at(m, /^(WT|ET|A1|P)$/) ;
    const main = (m: M) => isCable(m) && !hanger(m);
    const truss = (m: M) => at(m, /^B\d/);
    const arch = (m: M) => at(m, /^K\d/);
    const midC = `C${2 * Math.round((b.W + b.E) / 4)}`;
    const cases: [string, (m: M) => boolean][] = [
      ['no main cables, no hangers', (m) => main(m) || hanger(m)],
      ['side cables out (both)', (m) => (main(m) || hanger(m)) && (mx(m) < b.W || mx(m) > b.E)],
      ['main-span cable out', (m) => (main(m) || hanger(m)) && mx(m) > b.W && mx(m) < b.E],
      ['no hangers', hanger],
      [`one hanger out (${midC})`, (m) => hanger(m) && at(m, new RegExp(`^${midC}$`))],
      ['every other hanger out', (m) => hanger(m) && (Number((/^C(\d+)$/.exec(m.a) ?? /^C(\d+)$/.exec(m.b))![1]) / 2) % 2 === 0],
      ['no truss', truss],
      ['truss bottom only out', (m) => /^B/.test(m.a) && /^B/.test(m.b)],
      ['no fort arch', arch],
      ['fort arch rib only out', (m) => /^(F1|F2|K\d)$/.test(m.a) && /^(F1|F2|K\d)$/.test(m.b)],
    ];
    for (const [n, f] of cases) {
      const d = without(b.design, f);
      console.log(`  - ${n} (${d.members.length} left): ${CHOICES.slice(0, 4).map((c) => `${c} ${run(b.level, d, c)}`).join(' | ')}`);
    }
  }
  return b;
};

if (process.argv[1].endsWith('variants.ts')) {
  const base: Opt = { side: 6, main: 22, arch: 6, top: 9, sag: 1.5, depth: 1.5, deckPins: true, hangers: 'steel', posts: true };
  const which = process.argv[2] ?? 'a';
  const b = which === 'a' ? report('A: 40 m, 6/22/6 and a 6 m fort arch', base, true) : report('B: 42 m, 6/24/6 and a 6 m fort arch', { ...base, main: 24 }, true);
  if (process.argv.includes('--save')) {
    fs.writeFileSync(`docs/ideas/b090-golden-gate/${which}-level.json`, JSON.stringify(b.level));
    fs.writeFileSync(`docs/ideas/b090-golden-gate/${which}-design.json`, JSON.stringify(b.design));
  }
}
