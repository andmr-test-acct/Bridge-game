// PR A. Fixed inputs from the trial. The margin cases scale the public pushes,
// leaving timing, width, contact, traffic and failure entirely to the engine.
import { expect, it } from 'vitest';
import type { EventStrength } from '../../../src/core/event-plan';
import { eventRun, roadMembers, stepFrames } from '../s03/support';
import { heavy, levels, original, reference, spots, visit } from './fixtures';

function strike(bridge: ReturnType<typeof original>, s: EventStrength, aim: number, traffic = true, scale = 1, seed = 1) {
  const { sim, events } = eventRun(bridge.level, bridge.design, visit(s, aim, seed), { repeat: true, ...(traffic ? {} : { vehicles: [] }) });
  expect(events.cause(0).kind, 'monster plan, not a quake').toBe('monster');
  const engine = events as typeof events & { push(t: number): { x: number; fy: number }[] };
  expect(engine).toHaveProperty('push');
  const push = engine.push.bind(engine);
  let hit = false;
  engine.push = t => push(t).map(p => {
    if (p.fy < 0) hit = true;
    return { ...p, fy: p.fy * scale };
  });
  stepFrames(sim, 900);
  expect(hit, 'a real push reached the simulation').toBe(true);
  return sim;
}
for (const [strength, scale, cut] of [
  ['strong', 1, false], ['strong', 1.1, false], ['severe', 0.9, true], ['severe', 1, true], ['extreme', 1, true],
] as const) {
  for (const traffic of [true, false]) {
    if (!traffic && scale !== 1) continue;
    it(`AC-S5-03: starter ${strength} × ${scale}, traffic ${traffic}, every half metre ${cut ? 'cuts' : 'holds'}`, () => {
      const b = original();
      const deck = roadMembers(b.design);
      expect(deck).toHaveLength(6);
      for (let aim = 2.5; aim <= 9.5; aim += 0.5) {
        const sim = strike(b, strength, aim, traffic, scale);
        // The starter has one unbranched road. Losing any span disconnects it.
        if (cut) expect(deck.some(id => sim.member(id).broken), aim + ' m').toBe(true);
        else expect(sim.breaks, aim + ' m').toEqual([]);
      }
    }, 30000);
  }
}
for (const l of levels) {
  it(`AC-S5-03: Strong spares ${l.id} with its own vehicles at seeds 1 to 3`, () => {
    expect(spots[l.id]).toHaveLength(3);
    spots[l.id].forEach((aim, i) => expect(strike(reference(l.id), 'strong', aim, true, 1, i + 1).breaks, 'seed ' + (i + 1)).toEqual([]));
  }, 20000);
}
for (const traffic of [true, false]) it(`AC-S5-03: Heavy river at 11.5 m survives Extreme, traffic ${traffic}`, () => {
  expect(strike(heavy(), 'extreme', 11.5, traffic).breaks).toEqual([]);
}, 10000);
