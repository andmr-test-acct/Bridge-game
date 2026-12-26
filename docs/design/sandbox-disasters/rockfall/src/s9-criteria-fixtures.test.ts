// S9 criteria probe (2026-12-26): S3 main 706284f with s3-rock.patch. Put in tests/unit/ and run: OUT=out.txt npx vitest run --project unit <file>. Timings, first breaks and fixtures for docs/acceptance/S9-rock-fall.md.
import { appendFileSync, writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { DEFAULT_LEVEL } from '../../src/core/level';
import { MATERIALS } from '../../src/core/materials';
import { BUNDLED_LEVEL_JSON } from '../../src/levels';
import { WORLD_LEVEL_JSON } from '../../src/levels/world';
import { loadLevel } from '../../src/core/level-schema';
import { createSimulation, levelRoad } from '../../src/physics/dynamic/simulation';
import { createEvents } from '../../src/physics/events/engine';
import { ROCK } from '../../src/physics/events/rock';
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
function spot(level: any, n: number) {
  const { start, end } = levelRoad(level)!, span = end.x - start.x;
  const first = Math.ceil((start.x + 0.2 * span) * 2), count = Math.floor((end.x - 0.2 * span) * 2) - first + 1;
  let bits = Math.imul((n += 0x6d2b79f5) ^ (n >>> 15), n | 1);
  bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
  return (first + Math.floor((((bits ^ (bits >>> 14)) >>> 0) / 4294967296) * count)) / 2;
}
function run(level: any, design: any, kind: 'rocks'|'meteor', mass: number, seed: number, press: number, traffic: boolean) {
  const aim = spot(level, seed);
  ROCK.severe = mass;
  const events = createEvents({ version: 1, kind: 'rock', strength: 'severe', aim, startFrame: 1e9, seed });
  events.traffic.repeat = true;
  const sim = createSimulation(level, design, traffic ? { events } : { events, vehicles: [] } as any);
  for (let i = 0; i < press; i++) sim.step();
  events.command({ type: 'rocks', strength: kind === 'meteor' ? 'extreme' : 'severe', aim });
  let broke = 0;
  for (let i = 0; i < 480; i++) { sim.step(); if (sim.breaks.length !== broke) { broke = sim.breaks.length; if (!open(sim, level, design)) return 'X'; } }
  return !open(sim, level, design) ? 'X' : broke ? 'd' : '.';
}
test('s9b', { timeout: 600000 }, () => {
  writeFileSync(OUT, '');
  const w = (s: string) => appendFileSync(OUT, s + '\n');
  const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((r: any) => loadLevel(r));
  const list: any[] = [{ name: 'starter', level: DEFAULT_LEVEL, design: (starter as any).design }];
  for (const l of levels as any[]) if (l.reference) list.push({ name: l.id, level: l, design: l.reference });
  const mid = (level: any, design: any) => { const { start, end } = levelRoad(level)!; const p = createSimulation(level, design); let m = 0; while (m < 2400 && p.vehicles[0].frontX < (start.x + end.x) / 2) { p.step(); m++; } return m; };
  const row = (x: any, kind: 'rocks'|'meteor', kg: number, seeds: number[], label: string) => {
    const m = mid(x.level, x.design);
    let a = '', b = '', c = '';
    for (const s of seeds) { a += run(x.level, x.design, kind, kg, s, 0, true); b += run(x.level, x.design, kind, kg, s, m, true); c += run(x.level, x.design, kind, kg, s, 0, false); }
    w(`${x.name.padEnd(16)} ${label.padEnd(10)} seeds ${seeds[0]}-${seeds[seeds.length-1]} waiting ${a} midway ${b} traffic-off ${c}`);
  };
  const s13 = [1, 2, 3];
  for (const x of list) { row(x, 'rocks', 2, s13, '2kg'); row(x, 'rocks', 3, s13, '3kg'); }
  const s20 = Array.from({ length: 20 }, (_, i) => i + 1);
  const S = list[0];
  row(S, 'rocks', 3, s20, '3kg'); row(S, 'rocks', 45, s20, '45kg'); row(S, 'rocks', 30, s20, '30kg'); row(S, 'rocks', 40.5, s20, '40.5kg'); row(S, 'meteor', 0, s20, 'meteor');
  const R = list.find(x => x.name === 'railway-truss'); row(R, 'meteor', 0, s20, 'meteor');
  const H = list.find(x => x.name === 'heavy-river'); row(H, 'meteor', 0, s20, 'meteor');
});
