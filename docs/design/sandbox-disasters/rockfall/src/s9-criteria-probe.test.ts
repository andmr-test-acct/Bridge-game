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
function run(level: any, design: any, strength: 'strong'|'severe'|'extreme', mass: number, seed: number, press: number, traffic = true) {
  const aim = spot(level, seed);
  ROCK.severe = mass;
  const events = createEvents({ version: 1, kind: 'rock', strength: 'severe', aim, startFrame: 1e9, seed });
  events.traffic.repeat = true;
  const sim = createSimulation(level, traffic ? design : design, traffic ? { events } : { events, vehicles: [] } as any);
  for (let i = 0; i < press; i++) sim.step();
  events.command({ type: 'rocks', strength: strength === 'extreme' ? 'extreme' : 'severe', aim });
  const t0 = sim.time;
  let broke = 0, first = '', cut = '';
  for (let i = 0; i < 480; i++) { sim.step(); if (sim.breaks.length !== broke) { if (!broke) { const b: any = sim.breaks[0]; first = `${b.member ?? b.id ?? JSON.stringify(b).slice(0,40)}@${(sim.time - t0).toFixed(2)}`; } broke = sim.breaks.length; if (!cut && !open(sim, level, design)) cut = (sim.time - t0).toFixed(2); } }
  const hits = events.bodies.map((b: any) => b.hit < 0 ? '-' : b.hit.toFixed(2)).join('/');
  return `seed ${seed} aim ${aim} ${strength} ${mass}kg ${press ? 'midway' : 'waiting'}${traffic ? '' : ' no-traffic'}: hits ${hits} | broken ${broke} first ${first || '-'} cut ${cut || '-'}`;
}
test('s9', { timeout: 600000 }, () => {
  writeFileSync(OUT, '');
  const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((r: any) => loadLevel(r));
  const get = (id: string) => { const l: any = levels.find((x: any) => x.id === id); return { level: l, design: l.reference }; };
  const mid = (level: any, design: any) => { const { start, end } = levelRoad(level)!; const p = createSimulation(level, design); let m = 0; while (m < 2400 && p.vehicles[0].frontX < (start.x + end.x) / 2) { p.step(); m++; } return m; };
  const S = { level: DEFAULT_LEVEL, design: (starter as any).design };
  const w = (s: string) => appendFileSync(OUT, s + '\n');
  const sm = mid(S.level, S.design); w(`starter midway frame ${sm}`);
  for (const seed of [1, 2, 3]) for (const [st, m] of [['strong', 2], ['severe', 45], ['extreme', 45]] as const) { w(run(S.level, S.design, st, m, seed, 0)); }
  for (const seed of [1, 2, 3]) w(run(S.level, S.design, 'severe', 45, seed, sm));
  w(run(S.level, S.design, 'severe', 45, 1, 0, false));
  w(run(S.level, S.design, 'extreme', 45, 1, 0, false));
  w(run(S.level, S.design, 'strong', 2, 1, 0, false));
  const M = get('marsh'); const mm = mid(M.level, M.design); w(`marsh midway ${mm}`);
  for (const kg of [2, 2.2]) for (const seed of [1, 2, 3]) w('marsh ' + run(M.level, M.design, 'strong', kg, seed, 0));
  const H = get('heavy-river'); const hm = mid(H.level, H.design);
  for (const seed of [1, 3, 5, 6]) w('heavy ' + run(H.level, H.design, 'extreme', 45, seed, 0));
  w('heavy ' + run(H.level, H.design, 'extreme', 45, 3, 0, false));
  const R = get('railway-truss');
  for (const seed of [1, 2, 3]) w('railway ' + run(R.level, R.design, 'extreme', 45, seed, 0));
  w('railway ' + run(R.level, R.design, 'extreme', 45, 1, 0, false));
  const F = get('first-crossing');
  for (const seed of [1]) for (const [st, m] of [['severe', 45], ['extreme', 45]] as const) w('first ' + run(F.level, F.design, st, m, seed, 0));
});
