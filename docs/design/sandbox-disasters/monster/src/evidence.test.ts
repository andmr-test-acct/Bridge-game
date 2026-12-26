import { test } from 'vitest';
import { DEFAULT_LEVEL } from '../../src/core/level';
import { MATERIALS } from '../../src/core/materials';
import { LEVELS, levelIndex } from '../../src/levels';
import { createSimulation, levelRoad } from '../../src/physics/dynamic/simulation';
import { createEvents } from '../../src/physics/events/engine';
import { THUMP } from '../../src/physics/events/monster';
import starter from '../zz-starter.json';

type S = 'strong' | 'severe' | 'extreme';
function setup(name: string) {
  const l: any = name === 'starter' ? DEFAULT_LEVEL : LEVELS[levelIndex(name)];
  return { level: l, design: (name === 'starter' ? starter : l.reference) as any };
}
function open(sim: any, level: any, design: any) {
  const road = levelRoad(level)!;
  const members = design.members.filter((m: any) => (MATERIALS as any)[m.material].deck && !sim.member(m.id).broken);
  const nodes = new Set<string>(members.flatMap((m: any) => [m.a, m.b]));
  const reach = new Set([...nodes].filter(id => sim.position(id).x <= road.start.x + 0.05));
  let n = -1;
  while (reach.size !== n) { n = reach.size; for (const m of members) if (reach.has(m.a) || reach.has(m.b)) { reach.add(m.a); reach.add(m.b); } }
  return [...reach].some(id => sim.position(id).x >= road.end.x - 0.05);
}
function go(name: string, strength: S, aim: number, press = 0, traffic = true) {
  const { level, design } = setup(name);
  const events = createEvents({ version: 1, kind: 'monster', strength, aim, startFrame: 1e9, seed: 1 });
  events.traffic.repeat = true;
  const sim = createSimulation(level, design, { events, ...(traffic ? {} : { vehicles: [] }) });
  for (let i = 0; i < press; i++) sim.step();
  const before = sim.breaks.length, t0 = sim.time;
  events.command({ type: 'thump', strength, aim });
  let cut: number | null = null;
  for (let i = 0; i < 900; i++) { sim.step(); if (cut === null && sim.breaks.length && !open(sim, level, design)) cut = sim.time - t0; }
  const b = sim.breaks[before];
  return { broke: sim.breaks.length, cut, first: b ? b.time - t0 : null, id: b?.member ?? b?.anchor, mode: b?.mode, total: design.members.length };
}
const code = (r: ReturnType<typeof go>) => r.cut !== null ? 'X' : r.broke ? 'd' : '.';
test('evidence', { timeout: 1800000 }, async () => {
  const len: Record<string, number> = { starter: 12, 'first-crossing': 8, 'wider-gap': 12 };
  console.log('THUMP', JSON.stringify(THUMP));
  for (const name of Object.keys(len)) {
    const { level, design } = setup(name);
    const sim = createSimulation(level, design, { events: Object.assign(createEvents({ version: 1, kind: 'quake', strength: 'severe', startFrame: 1e9, seed: 1 }), { traffic: { repeat: true } }) });
    // One lap: from the start to the vehicle setting off again.
    let lap = 0, last = sim.vehicles[0].frontX;
    for (let i = 1; i < 2000 && !lap; i++) { sim.step(); const x = sim.vehicles[0].frontX; if (x < last - 1) lap = i; last = x; }
    console.log(name, 'lap frames', lap);
    const aims = Array.from({ length: len[name] * 2 + 1 }, (_, i) => i / 2);
    for (const s of ['strong', 'severe', 'extreme'] as S[]) {
      console.log(name, s, 'waiting    ', aims.map(a => code(go(name, s, a))).join(''));
      console.log(name, s, 'traffic off', aims.map(a => code(go(name, s, a, 0, false))).join(''));
      const mid = len[name] / 2;
      let cut = 0, dmg = 0, n = 0;
      for (let p = 0; p < lap; p += 2) { const r = go(name, s, mid, p); n++; if (r.cut !== null) cut++; else if (r.broke) dmg++; }
      console.log(name, s, `middle, every 2nd moment of a lap: cut ${cut}, damaged ${dmg}, of ${n}`);
      console.log(name, s, 'middle waiting', JSON.stringify(go(name, s, mid)));
    }
    for (const k of [0.9, 1.1]) {
      const save = { ...THUMP };
      for (const s of ['strong', 'severe', 'extreme'] as S[]) (THUMP as any)[s] *= k;
      for (const s of ['strong', 'severe', 'extreme'] as S[]) console.log(name, s, 'x' + k, aims.map(a => code(go(name, s, a))).join(''));
      Object.assign(THUMP, save);
    }
    await new Promise(r => setTimeout(r, 20));
  }
});
