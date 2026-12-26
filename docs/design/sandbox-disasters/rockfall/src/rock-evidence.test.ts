// S9 rock-fall trial evidence. OUT=<file> [ONLY=<regex>] [KIND=rocks|meteor] [MASSES=40,100,...] [RADII=0.6,1.0] [SEEDS=20]
import { appendFileSync, writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { DEFAULT_LEVEL } from '../../src/core/level';
import { MATERIALS } from '../../src/core/materials';
import { BUNDLED_LEVEL_JSON } from '../../src/levels';
import { WORLD_LEVEL_JSON } from '../../src/levels/world';
import { loadLevel } from '../../src/core/level-schema';
import { createSimulation, levelRoad } from '../../src/physics/dynamic/simulation';
import { createEvents } from '../../src/physics/events/engine';
import { METEOR, ROCK } from '../../src/physics/events/rock';
import starter from '../fixtures/sandbox/starter-bridge.json';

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
/** S5's surprise(seed): the middle 60% of the road, to the half metre. */
function spot(level: any, n: number) {
  const { start, end } = levelRoad(level)!, span = end.x - start.x;
  const first = Math.ceil((start.x + 0.2 * span) * 2), count = Math.floor((end.x - 0.2 * span) * 2) - first + 1;
  let bits = Math.imul((n += 0x6d2b79f5) ^ (n >>> 15), n | 1);
  bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
  return (first + Math.floor((((bits ^ (bits >>> 14)) >>> 0) / 4294967296) * count)) / 2;
}
function run(level: any, design: any, strength: 'severe' | 'extreme' | null, seed: number, press: number) {
  const aim = spot(level, seed);
  const events = createEvents({ version: 1, kind: 'rock', strength: 'severe', aim, startFrame: 1e9, seed });
  events.traffic.repeat = true;
  const sim = createSimulation(level, design, { events });
  for (let i = 0; i < press; i++) sim.step();
  if (strength) events.command({ type: 'rocks', strength, aim });
  let broke = 0;
  for (let i = 0; i < 480; i++) { sim.step(); if (sim.breaks.length !== broke) { broke = sim.breaks.length; if (!open(sim, level, design)) return 'X'; } }
  return !open(sim, level, design) ? 'X' : broke ? 'd' : '.';
}
test('rock', { timeout: 7200000 }, async () => {
  writeFileSync(OUT, '');
  const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((r: any) => loadLevel(r));
  const list: { name: string; level: any; design: any }[] = [{ name: 'starter', level: DEFAULT_LEVEL, design: (starter as any).design }];
  for (const l of levels as any[]) if (l.reference) list.push({ name: l.id + ' solution', level: l, design: l.reference });
  if (process.env.STIFF) ROCK.stiffness = Number(process.env.STIFF);
  if (process.env.DROP) ROCK.drop = Number(process.env.DROP);
  const only = process.env.ONLY, seeds = Number(process.env.SEEDS ?? 20), mode = process.env.KIND ?? 'rocks';
  const settings = mode === 'rocks'
    ? (process.env.MASSES ?? '25,40,60,100,150,250').split(',').map(v => ({ label: `${v} kg`, set: () => { ROCK.severe = Number(v); }, strength: 'severe' as const }))
    : (process.env.METEORS ?? 'remove:0.6,remove:1.0,remove:1.4,push:2000').split(',').map(v => {
        const [m, x] = v.split(':');
        return { label: v, strength: 'extreme' as const, set: () => { METEOR.mode = m as any; if (m === 'remove') METEOR.radius = Number(x); else METEOR.mass = Number(x); } };
      });
  for (const { name, level, design } of list) {
    if (only && !new RegExp(only).test(name)) continue;
    const { start, end } = levelRoad(level)!;
    const probe = createSimulation(level, design);
    let mid = 0;
    while (mid < 2400 && probe.vehicles[0].frontX < (start.x + end.x) / 2) { probe.step(); mid++; }
    const calm = run(level, design, null, 1, 0);
    appendFileSync(OUT, `${name} | span ${end.x - start.x} | ${level.vehicles ?? 'car'} | pieces ${design.members.length} | calm ${calm} | seeds 1..${seeds} spots ${Array.from({ length: 5 }, (_, k) => spot(level, k + 1)).join(',')}..\n`);
    for (const s of settings) {
      s.set();
      let w = '', m = '';
      for (let k = 1; k <= seeds; k++) { w += run(level, design, s.strength, k, 0); m += run(level, design, s.strength, k, mid); }
      const n = (x: string) => [...x].filter(c => c !== 'X').length;
      appendFileSync(OUT, `  ${s.label.padEnd(12)} waiting ${w} (${n(w)} open)  midway ${m} (${n(m)} open)\n`);
      await new Promise(r => setTimeout(r, 5));
    }
  }
});
