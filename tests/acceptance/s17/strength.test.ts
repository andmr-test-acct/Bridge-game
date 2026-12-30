// S17 PR A (AC-S17-03, the strength rule): fixtures F1 to F8 of the criteria, with F2, F4, F6 and F8 as guards at other lifts.
// If F7 or F8 brings Heavy river down, or F1 or F2 breaks something, STOP AND ASK THE USER. Don't drop the bridge or move a number.
// Also AC-S17-02's "Probed 2026-12-29" repeats. Contract: fixtures.ts.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { EventStrength } from '../../../src/core/event-plan';
import { VEHICLE_CHOICES } from '../../../src/core/vehicles';
import { call, fell, level, levels, newRun, OFF, ownTraffic, play, press, quietEvents, readyBridges, tornadoCall, tornadoModule, windAt, withVehicle, type Bridge, type TornadoModule, type Traffic } from './fixtures';

const all: Bridge[] = [...readyBridges(), ...levels.map((l) => level(l.id))];
const survivors = ['heavy-river', 'railway-truss', 'steel-arch'];
const sixAndOff: [string, Traffic][] = [...VEHICLE_CHOICES.map((v) => [v, withVehicle(v)] as [string, Traffic]), ['off', OFF]];

/** Changes TORNADO for one block of tests. */
function guard(change: Partial<TornadoModule['TORNADO']>) {
  let was: TornadoModule['TORNADO'];
  let tornado: TornadoModule['TORNADO'] | undefined;
  beforeAll(async () => {
    tornado = (await tornadoModule().catch(() => undefined))?.TORNADO;
    if (!tornado) return; // the tests then fail on their own checks
    was = { ...tornado };
    Object.assign(tornado, change);
  });
  afterAll(() => void (tornado && Object.assign(tornado, was)));
  it('AC-S17-03: fixture check: the guard lift is the one in use', () => {
    const events = quietEvents();
    events.beginFrame(0);
    const [strength, lift] = Object.entries(change)[0] as [EventStrength, number];
    events.command(tornadoCall(strength));
    events.beginFrame(1);
    expect(windAt(events, 1)!.lift).toBe(lift);
  });
}

function breaks(b: Bridge, strength: EventStrength, list: [string, Traffic][]) {
  const wrong: string[] = [];
  for (const [name, t] of list) {
    const run = press(newRun(b, t), strength);
    const { broken, loose } = run.tally;
    if (broken || loose || fell(run)) wrong.push(`${name}: ${broken} broken, ${loose} loose, ${run.ending}`);
  }
  return wrong;
}
function stands(b: Bridge, strength: EventStrength) {
  const wrong: string[] = [];
  for (const [name, t] of sixAndOff) {
    const run = press(newRun(b, t), strength);
    if (!fell(run)) wrong.push(`${name}: ${run.ending}`);
  }
  return wrong;
}

it('AC-S17-03: fixture check: five ready-made bridges, and every bundled and world level has a solution', () => {
  expect(readyBridges()).toHaveLength(5);
  expect(levels.every((l) => l.reference)).toBe(true);
  expect(levels.length).toBeGreaterThanOrEqual(19);
  expect(ownTraffic(level('heavy-river')).length, 'a level with a vehicle of its own').toBe(3);
});

it('AC-S17-03: the numbers in TORNADO, PATH, TAKES, REACH and LETS_GO', async () => {
  const m = await tornadoModule();
  expect(m.TORNADO).toEqual({ strong: 0.5, severe: 6, extreme: 17, other: 0.15, half: 3, pull: 0.5, limit: 12 });
  expect(m.TAKES).toEqual({ strong: [], severe: ['car', 'truck'], extreme: ['car', 'truck', 'heavy-truck', 'monster-truck'] });
  expect([m.REACH, m.LETS_GO, m.PATH]).toEqual([2.2, 0.5, { at: 1.5, seconds: 5.5 }]);
});

describe('AC-S17-03: F1, Strong breaks nothing', () => {
  it.each(all.map((b) => b.name))('AC-S17-03: F1, %s, with the car, traffic off and its own vehicle', (name) => {
    const b = all.find((x) => x.name === name)!;
    expect(breaks(b, 'strong', ownTraffic(b))).toEqual([]);
  }, 60000);
});

describe('AC-S17-03: F2, the guard: a Strong of 0.55 breaks nothing', () => {
  guard({ strong: 0.55 });
  it.each(all.map((b) => b.name))('AC-S17-03: F2, %s, with the car, traffic off and its own vehicle', (name) => {
    const b = all.find((x) => x.name === name)!;
    expect(breaks(b, 'strong', ownTraffic(b))).toEqual([]);
  }, 60000);
});

const names = readyBridges().map((b) => b.name);
const byName = (name: string) => readyBridges().find((b) => b.name === name)!;
for (const [fixture, strength, lift] of [['F3', 'severe', 6], ['F4', 'severe', 5], ['F5', 'extreme', 17], ['F6', 'extreme', 14]] as const) {
  describe(`AC-S17-03: ${fixture}, the ready-made bridges fall at a ${strength} of ${lift}`, () => {
    if (fixture === 'F4' || fixture === 'F6') guard({ [strength]: lift });
    it.each(names)(`AC-S17-03: ${fixture}, %s, with all six vehicles and traffic off`, (name) => {
      expect(stands(byName(name), strength)).toEqual([]);
    }, 60000);
  });
}

describe('AC-S17-03: F7, the strongest bridges hold Extreme', () => {
  it.each(survivors)('AC-S17-03: F7, %s, with the car, traffic off and its own vehicle', (id) => {
    expect(breaks(level(id), 'extreme', ownTraffic(level(id)))).toEqual([]);
  }, 60000);
});

describe('AC-S17-03: F8, the guard: and an Extreme of 18.5', () => {
  guard({ extreme: 18.5 });
  it.each(survivors)('AC-S17-03: F8, %s, with the car, traffic off and its own vehicle', (id) => {
    expect(breaks(level(id), 'extreme', ownTraffic(level(id)))).toEqual([]);
  }, 60000);
});

// Probed 2026-12-29.
describe('AC-S17-02: tornadoes in a row', () => {
  it.each(names)('AC-S17-02: six Strong tornadoes in a row break nothing on %s', (name) => {
    const run = newRun(byName(name));
    for (let i = 0; i < 6; i++) press(run, 'strong');
    expect(run.tally).toMatchObject({ broken: 0, loose: 0 });
  }, 60000);

  it.each(names)('AC-S17-02: %s holds Strong snow then a Strong tornado, and then a Severe one brings it down', (name) => {
    const run = press(newRun(byName(name)), 'strong', 'snow');
    press(run, 'strong');
    expect(run.tally).toMatchObject({ broken: 0, loose: 0 });
    play(call(run, 'severe'));
    expect(['fell', 'cut']).toContain(run.ending);
  }, 60000);
});
