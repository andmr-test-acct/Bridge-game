// S5 criteria probe (2026-12-26): S3's engine on main (97d4178) with s3-monster.patch and Extreme set to 48 kN.
// Traffic loops (events.traffic.repeat), the call at frame 0, spots from round 2's surprise(seed). Run from tests/unit/zz/.
import { test } from 'vitest';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { MATERIALS } from '../../../src/core/materials';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { loadLevel } from '../../../src/core/level-schema';
import { createSimulation, levelRoad } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import starterFile from '../../fixtures/sandbox/starter-bridge.json';
const starter = (starterFile as any).design;

function surprise(n: number, sx: number, ex: number) {
  const span = ex - sx;
  const first = Math.ceil((sx + 0.2 * span) * 2), count = Math.floor((ex - 0.2 * span) * 2) - first + 1;
  let bits = Math.imul((n += 0x6d2b79f5) ^ (n >>> 15), n | 1);
  bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
  return (first + Math.floor((((bits ^ (bits >>> 14)) >>> 0) / 4294967296) * count)) / 2;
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
function run(name: string, level: any, design: any, strength: any, aim: number, traffic = true) {
  const events = createEvents({ version: 1, kind: 'monster', strength, aim, startFrame: 0, seed: 1 });
  events.traffic.repeat = true;
  const sim = createSimulation(level, design, { events, ...(traffic ? {} : { vehicles: [] }) });
  let broke = 0, cut: number | null = null;
  for (let i = 0; i < 60 * 25; i++) { sim.step(); if (sim.breaks.length !== broke) { broke = sim.breaks.length; if (cut === null && !open(sim, level, design)) cut = sim.frameIndex / 60; } }
  const b = sim.breaks;
  const times = b.map(e => e.time);
  const by = (t: number) => b.filter(e => e.time <= t && e.member).length;
  console.log(`${name} | ${strength} | aim ${aim} | traffic ${traffic ? 'on' : 'off'} | pieces ${design.members.length} | first ${b[0] ? `${b[0].member ?? b[0].anchor} ${b[0].mode} ${b[0].time.toFixed(2)}s` : 'none'} | cut ${cut?.toFixed(2) ?? '-'} | broken by 4.2s ${by(4.2)}, by 5.5s ${by(5.5)}, by 25s ${by(25)} | loose ${b.filter(e => e.anchor).length} | last break ${times.length ? Math.max(...times).toFixed(2) : '-'} | breaks after 1.5s quiet from first: ${quietEnd(times)}`);
}
function quietEnd(times: number[]) { if (!times.length) return '-'; const s = [...times].sort((a, b) => a - b); for (let i = 0; i < s.length; i++) if (i === s.length - 1 || s[i + 1] - s[i] > 1.5) return (s[i] + 1.5).toFixed(2); return '-'; }
test('probe', { timeout: 600000 }, () => {
  const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((r: any) => loadLevel(r)) as any[];
  const R = (l: any) => levelRoad(l)!;
  const sr = R(DEFAULT_LEVEL);
  for (const seed of [1, 2, 3]) {
    const a = surprise(seed, sr.start.x, sr.end.x);
    for (const s of ['strong', 'severe', 'extreme']) for (const t of [true, false]) run(`starter seed ${seed}`, DEFAULT_LEVEL, starter, s, a, t);
  }
  for (const id of ['first-crossing', 'railway-truss', 'heavy-river', 'the-canyon', 'marsh', 'wider-gap', 'stone-arch']) {
    const l = levels.find(x => x.id === id); if (!l) { console.log('missing', id); continue; }
    const r = R(l); const a = surprise(1, r.start.x, r.end.x);
    console.log(id, 'road', r.start.x, r.end.x, 'seed1 spot', a);
    for (const s of ['strong', 'severe', 'extreme']) for (const t of [true, false]) run(`${id} seed 1`, l, l.reference, s, a, t);
  }
  const marsh = levels.find(x => x.id === 'marsh');
  for (const [st, a] of [['severe', 5], ['extreme', 12], ['extreme', 12.5], ['severe', 12.5], ['extreme', 11.5]] as const) for (const t of [true, false]) run('marsh', marsh, marsh.reference, st, a, t);
});
