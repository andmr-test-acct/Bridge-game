// S10 PR A (AC-S10-04): the strength rule, fixtures F1 to F8. Strong breaks no ready-made bridge or level solution, the starter
// falls at Severe and Extreme, and Marsh and Heavy river survive Extreme. F2, F4, F6 and F8 are guards with other loads.
// If F1 or F2 breaks something, stop and ask the user (a lighter Strong), don't drop the bridge.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { EventStrength } from '../../../src/core/event-plan';
import { vehicleChoiceOf, type VehicleId } from '../../../src/core/vehicles';
import { READY } from '../../../src/sandbox/starter';
import { CAR, fell, level, levels, newRun, OFF, press, ready, snowModule, snowNow, starter, type Bridge, type SnowModule, type Traffic } from './fixtures';

const bridges: Bridge[] = [...READY.map((b) => ready(b.name)), ...levels.map((l) => level(l.id))];

/** Car, traffic off, and the level's own vehicle if a level can choose it. */
function traffics(b: Bridge): [string, Traffic][] {
  const own = vehicleChoiceOf((b.level.vehicles ?? []) as VehicleId[]);
  return [['car', CAR], ['off', OFF], ...(own && own !== 'car' ? [['own ' + own, { traffic: true, vehicle: own }] as [string, Traffic]] : [])];
}

/** One storm from the first press to its ending, with the snow checked to have landed. */
function storm(b: Bridge, strength: EventStrength, t: Traffic, load: number) {
  const run = press(newRun(b, t), strength);
  // The pile is full after 6 s; a run that cut early is still growing.
  if (run.frame >= 361) expect(snowNow(run)?.pile, `fixture check: ${b.name} carried the snow`).toBeCloseTo(load, 9);
  else expect(snowNow(run)?.pile, `fixture check: ${b.name} had snow`).toBeGreaterThan(0);
  return run;
}

function holds(b: Bridge, strength: EventStrength, list: [string, Traffic][], load: number) {
  const wrong: string[] = [];
  for (const [name, t] of list) {
    const run = storm(b, strength, t, load);
    const { broken, loose } = run.tally;
    if (broken || loose || fell(run)) wrong.push(`${name}: ${broken} broken, ${loose} loose, ${run.ending}`);
  }
  return wrong;
}
function falls(strength: EventStrength, load: number) {
  const wrong: string[] = [];
  for (const [name, t] of [['car', CAR], ['off', OFF]] as const) {
    const run = storm(starter(), strength, t, load);
    if (!fell(run)) wrong.push(`${name}: ${run.ending}`);
  }
  return wrong;
}

/** Changes SNOW for one block of tests. */
function guard(change: Partial<SnowModule['SNOW']>) {
  let was: SnowModule['SNOW'];
  let snow: SnowModule['SNOW'] | undefined;
  beforeAll(async () => {
    snow = (await snowModule().catch(() => undefined))?.SNOW;
    if (!snow) return; // the tests then fail on their own snow checks
    was = { ...snow };
    Object.assign(snow, change);
  });
  afterAll(() => void (snow && Object.assign(snow, was)));
}

it('AC-S10-04: fixture check: five ready-made bridges and every bundled and world level has a solution', () => {
  expect(READY).toHaveLength(5);
  expect(levels.every((l) => l.reference)).toBe(true);
  expect(levels.length).toBeGreaterThanOrEqual(16);
  expect(traffics(level('heavy-river')).length, 'a level with a vehicle of its own').toBe(3);
});

it('AC-S10-04: the numbers in SNOW and SLIDE', async () => {
  const { SNOW, SLIDE } = await snowModule();
  expect(SNOW).toEqual({ strong: 0.2, severe: 1.5, extreme: 2.5, road: 2 });
  expect(SLIDE).toEqual({ at: 1.5, seconds: 3 });
});

describe('AC-S10-04: F1, Strong breaks nothing', () => {
  it.each(bridges.map((b) => b.name))('AC-S10-04: F1, %s, with the car, traffic off and its own vehicle', (name) => {
    const b = bridges.find((x) => x.name === name)!;
    expect(holds(b, 'strong', traffics(b), 0.2)).toEqual([]);
  }, 60000);
});

describe('AC-S10-04: F2, the guard: Strong at 0.21 breaks nothing', () => {
  guard({ strong: 0.21 });
  it.each(bridges.map((b) => b.name))('AC-S10-04: F2, %s, with the car, traffic off and its own vehicle', (name) => {
    const b = bridges.find((x) => x.name === name)!;
    expect(holds(b, 'strong', traffics(b), 0.21)).toEqual([]);
  }, 60000);
});

describe('AC-S10-04: the starter falls', () => {
  it('AC-S10-04: F3, at Severe, with the car and traffic off', () => expect(falls('severe', 1.5)).toEqual([]), 30000);
  it('AC-S10-04: F5, at Extreme, with the car and traffic off', () => expect(falls('extreme', 2.5)).toEqual([]), 30000);

  describe('F4', () => {
    guard({ severe: 1.2 });
    it('AC-S10-04: F4, the guard: at a Severe of 1.2', () => expect(falls('severe', 1.2)).toEqual([]), 30000);
  });
  describe('F6', () => {
    guard({ extreme: 2, road: 1.6 });
    it('AC-S10-04: F6, the guard: at an Extreme of 2 and 1.6 on the road', () => expect(falls('extreme', 2)).toEqual([]), 30000);
  });

  // Probed 2026-12-29: the first break on the starter.
  for (const [strength, t, seconds] of [['severe', CAR, 2.33], ['severe', OFF, 4.53], ['extreme', CAR, 1.6], ['extreme', OFF, 2.28]] as const) {
    it(`AC-S10-04: the starter's first piece breaks at ${seconds} s (${strength}, ${t.traffic ? 'car' : 'off'})`, () => {
      const run = storm(starter(), strength, t, strength === 'severe' ? 1.5 : 2.5);
      expect(Math.abs(run.firstBreak!.frame / 60 - seconds)).toBeLessThanOrEqual(0.05);
    }, 30000);
  }
});

describe('AC-S10-04: survivors of Extreme', () => {
  const two = [['car', CAR], ['off', OFF]] as [string, Traffic][];
  it.each(['marsh', 'heavy-river'])('AC-S10-04: F7, %s survives Extreme with the car and traffic off', (id) => {
    expect(holds(level(id), 'extreme', two, 2.5)).toEqual([]);
  }, 30000);
  describe('F8', () => {
    guard({ extreme: 2.75, road: 2.2 });
    it.each(['marsh', 'heavy-river'])('AC-S10-04: F8, the guard: %s survives an Extreme of 2.75 and 2.2 on the road', (id) => {
      expect(holds(level(id), 'extreme', two, 2.75)).toEqual([]);
    }, 30000);
  });
});
