import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { DEFAULT_LEVEL } from '../../src/core/level';
import { MATERIALS } from '../../src/core/materials';
import { BUNDLED_LEVEL_JSON } from '../../src/levels';
import { WORLD_LEVEL_JSON } from '../../src/levels/world';
import { loadLevel } from '../../src/core/level-schema';
import { createSimulation, levelRoad } from '../../src/physics/dynamic/simulation';
import { createEvents } from '../../src/physics/events/engine';
import { THUMP } from '../../src/physics/events/monster';
import starter from '../zz-starter.json';

const OUT = process.env.OUT!;
function open(sim: any, level: any, design: any) {
  const road = levelRoad(level)!;
  const members = design.members.filter((m: any) => (MATERIALS as any)[m.material].deck && !sim.member(m.id).broken);
  const nodes = new Set<string>(members.flatMap((m: any) => [m.a, m.b]));
  const reach = new Set([...nodes].filter(id => sim.position(id).x <= road.start.x + 0.05));
  let n = -1;
  while (reach.size !== n) { n = reach.size; for (const m of members) if (reach.has(m.a) || reach.has(m.b)) { reach.add(m.a); reach.add(m.b); } }
  return [...reach].some(id => sim.position(id).x >= road.end.x - 0.05);
}
function run(level: any, design: any, kN: number | null, aim: number, press: number, traffic = true) {
  if (kN !== null) (THUMP as any).extreme = kN;
  const events = createEvents({ version: 1, kind: 'monster', strength: 'extreme', aim, startFrame: 1e9, seed: 1 });
  events.traffic.repeat = true;
  const sim = createSimulation(level, design, { events, ...(traffic ? {} : { vehicles: [] }) });
  for (let i = 0; i < press; i++) sim.step();
  if (kN !== null) events.command({ type: 'thump', strength: 'extreme', aim });
  let broke = 0;
  for (let i = 0; i < 480; i++) { sim.step(); if (sim.breaks.length !== broke) { broke = sim.breaks.length; if (!open(sim, level, design)) return 'X'; } }
  return !open(sim, level, design) ? 'X' : broke ? 'd' : '.';
}
/** The middle 60% of the road, every half metre. */
function spots(level: any) {
  const { start, end } = levelRoad(level)!, span = end.x - start.x, out: number[] = [];
  for (let k = Math.ceil((start.x + 0.2 * span) * 2); k <= Math.floor((end.x - 0.2 * span) * 2); k++) out.push(k / 2);
  return out;
}
test('r2', { timeout: 3600000 }, async () => {
  writeFileSync(OUT, '');
  const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((r: any) => loadLevel(r));
  const list: { name: string; level: any; design: any }[] = [{ name: 'starter', level: DEFAULT_LEVEL, design: starter }];
  for (const l of levels as any[]) {
    if (l.reference) list.push({ name: l.id + ' solution', level: l, design: l.reference });
    try {
      const k = JSON.parse(readFileSync(`tests/fixtures/known-designs/${l.id}.json`, 'utf8')).designs;
      k.forEach((d: any, i: number) => list.push({ name: `${l.id} known${i + 1} (${String(d.name).slice(0, 50)}; cost ${d.cost})`, level: l, design: d.design }));
    } catch { /* none */ }
  }
  const only = process.env.ONLY;
  for (const { name, level, design } of list) {
    if (only && !new RegExp(only).test(name)) continue;
    const at = spots(level);
    const { start, end } = levelRoad(level)!;
    // A press with the vehicle half way over: frames for its front to reach the middle.
    const probe = createSimulation(level, design);
    let mid = 0;
    while (mid < 2400 && probe.vehicles[0].frontX < (start.x + end.x) / 2) { probe.step(); mid++; }
    const calm = run(level, design, null, 0, 0);
    let line = `${name} | span ${end.x - start.x} | ${level.vehicles ?? ''} | pieces ${design.members.length} | calm ${calm} | spots ${at[0]}..${at[at.length - 1]}`;
    appendFileSync(OUT, line + '\n');
    for (const kN of (process.env.KN ?? '6,20,30,36,42,48,60').split(',').map(Number)) {
      const w = at.map(a => run(level, design, kN, a, 0)).join('');
      const m = at.map(a => run(level, design, kN, a, mid)).join('');
      appendFileSync(OUT, `  ${kN} waiting ${w}  midway ${m}\n`);
      await new Promise(r => setTimeout(r, 5));
    }
  }
});
