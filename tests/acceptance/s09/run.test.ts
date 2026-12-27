// S9 PR B (rock fall in Destroy it): the run, the spot and the endings. Criteria: docs/acceptance/S9-rock-fall.md.
//
// CONTRACT for the build, on top of PR A's (fixtures.ts) and S4/S5's (src/ui/sandbox/disaster-run.ts):
//   choose('rock') then call(strength) sends the engine { type: 'rocks', strength, aim: spot.at } (the run's events keep plan.seed 1,
//   so the first press is launch(strength, 7, 1) on the starter).
//   `look` is 'rocks' after a Strong or Severe rock fall and 'meteor' after an Extreme one.
//   `spot` (the monster's and rock fall's, shared): shown and not moving from a rock press until the visit ends (frame 330), then S5's table.
//   `ready` is false for 330 frames after a rock press, at every strength, and no call of any disaster is taken.
import { describe, expect, it } from 'vitest';
import type { EventStrength } from '../../../src/core/event-plan';
import { vehicleChoiceOf } from '../../../src/core/vehicles';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { launch } from '../../../src/physics/events/rock';
import { frameOf } from '../../../src/replay/frame';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import { NEVER, STRENGTHS } from '../s03/support';
import { original, reference, rocks, rocksPlan, type Bridge } from './fixtures';

/** A rock press's visit, in frames (5.5 s). */
const VISIT = 330;

function make(bridge: Bridge = original(), traffic = true, vehicle = vehicleChoiceOf(bridge.level.vehicles ?? ['car']) ?? 'car') {
  const r = new DisasterRun(bridge.level, bridge.design, { vehicle, traffic });
  r.choose('rock');
  return r;
}
const starterRun = (traffic = true) => make(original(), traffic, 'car');
function step(r: DisasterRun, n: number) {
  for (let i = 0; i < n; i++) r.step();
}
const fall = (r: DisasterRun) => r.history.frames.at(-1)?.event?.rocks;
/** Steps the whole visit, checking the run doesn't end inside it, then on to the end. */
function finish(r: DisasterRun, called = r.frame) {
  while (r.frame < called + VISIT - 1) {
    r.step();
    expect(r.ending, `no ending at frame ${r.frame - called} of the visit`).toBeNull();
  }
  for (let i = 0; i < 2400 && !r.ending; i++) r.step();
  expect(r.phase).toBe('ended');
  expect(r.frame - called).toBeGreaterThanOrEqual(VISIT);
}
/** The call really was a rock fall on this spot. */
function falls(r: DisasterRun, aim: number, meteor = false) {
  r.step();
  expect(fall(r)).toMatchObject({ aim, meteor });
}

describe('AC-S9-07: the spot', () => {
  it('AC-S9-07: the first press hits seed 1 with seed 1 slants, frame for frame as the engine', () => {
    for (const strength of STRENGTHS) {
      const events = createEvents(rocksPlan(strength, 7, 1, NEVER));
      events.traffic.repeat = true;
      const sim = createSimulation(original().level, original().design, { events });
      events.command(rocks(strength, 7));
      const r = starterRun();
      expect(r.spot).toEqual({ at: 7, moves: false, shown: false, aiming: false, seed: 1 });
      r.call(strength);
      expect(r.look).toBe(strength === 'extreme' ? 'meteor' : 'rocks');
      for (let i = 1; i <= 200; i++) {
        sim.step();
        r.step();
        expect(r.history.frames.at(-1), `${strength}, frame ${i}`).toEqual(frameOf(sim));
      }
      expect(fall(r)?.bodies).toHaveLength(strength === 'extreme' ? 1 : 3);
    }
  }, 30000);

  it('AC-S9-07: the ring warns for the whole visit, then hides after a held run and the next press moves on', () => {
    const r = starterRun();
    r.call('strong');
    expect(r.spot).toMatchObject({ at: 7, moves: false, shown: true });
    for (let f = 1; f < VISIT; f++) {
      r.step();
      expect(r.spot.shown && !r.spot.moves, `frame ${f}`).toBe(true);
    }
    step(r, 2);
    expect(r.spot).toMatchObject({ at: 7, moves: true, shown: false });
    for (let i = 0; i < 900 && !r.ending; i++) r.step();
    expect(r.ending).toBe('held');
    r.call('strong');
    falls(r, 8);
    expect(r.spot.seed).toBe(2);
  });

  it('AC-S9-07: Reset after a hold shows the ring at 7, and the same rocks fall again', () => {
    const r = starterRun();
    const record = () => {
      r.call('strong');
      const seen: unknown[] = [];
      for (let i = 0; i < 200; i++) {
        r.step();
        seen.push(structuredClone(fall(r)));
      }
      return seen;
    };
    const first = record();
    expect(first[0]).toBeDefined();
    for (let i = 0; i < 900 && !r.ending; i++) r.step();
    expect(r.ending).toBe('held');
    r.putBack();
    expect(r.spot).toMatchObject({ at: 7, moves: false, shown: true });
    expect(record()).toEqual(first);
  });

  it('AC-S9-07: a cut keeps the ring, the same spot is hit again, and New spot moves it without calling', () => {
    const r = starterRun();
    r.call('severe');
    finish(r);
    expect(['cut', 'fell']).toContain(r.ending);
    expect(r.spot).toMatchObject({ at: 7, moves: false, shown: true });
    r.putBack();
    r.call('severe');
    falls(r, 7);
    finish(r, 0);
    r.newSpot();
    expect(r.spot).toMatchObject({ at: 8, moves: false, shown: true, seed: 2 });
    expect(r.phase).toBe('ended');
  });

  it('AC-S9-07: the monster and rock fall share the spot and Aim; Earthquake hides the ring', () => {
    const r = starterRun();
    r.aim(3);
    expect(r.spot).toMatchObject({ at: 3, shown: true, aiming: true, seed: null });
    r.choose('monster');
    expect(r.spot).toMatchObject({ at: 3, shown: true, aiming: true });
    r.choose('quake');
    expect(r.spot.shown).toBe(false);
    r.choose('rock');
    expect(r.spot).toMatchObject({ at: 3, shown: true, aiming: true });
    r.call('strong');
    falls(r, 3);
    r.putBack();
    r.aimOff();
    const moved = r.spot.at;
    r.choose('monster');
    expect(r.spot).toMatchObject({ at: moved, aiming: false, moves: false });
  });
});

describe('AC-S9-07: no call during a visit', () => {
  for (const strength of ['strong', 'extreme'] as const) {
    it(`AC-S9-07: from a ${strength} rock press until 5.5 s later no disaster takes a call`, () => {
      const r = make(reference('railway-truss'), false);
      r.call(strength);
      for (let f = 0; f < VISIT; f++) {
        expect(r.ready, `frame ${f}`).toBe(false);
        if ([1, 60, 110, 250, VISIT - 1].includes(f)) {
          r.call(strength === 'strong' ? 'severe' : 'strong');
          r.shake('severe');
          r.choose('monster');
          r.call('severe');
          r.choose('rock');
        }
        r.step();
        expect(r.strength).toBe(strength);
        expect(r.look).toBe(strength === 'extreme' ? 'meteor' : 'rocks');
        if (f < VISIT - 1) expect(fall(r)?.since).toBeCloseTo((f + 1) / 60, 6);
      }
      expect(r.tally.broken, 'fixture check: the bridge still takes calls afterwards').toBe(0);
      expect(r.ready).toBe(true);
    }, 30000);
  }

  it('AC-S9-07: a rock press after 1 s replaces a quake, with the next seed; one before is ignored', () => {
    const r = starterRun();
    r.choose('quake');
    r.shake('strong');
    step(r, 59);
    r.choose('rock');
    r.call('strong');
    expect(r.look).toBeNull();
    expect(r.ready).toBe(false);
    r.step();
    expect(r.ready).toBe(true);
    r.call('strong');
    expect(r.look).toBe('rocks');
    r.step();
    expect(r.history.frames.at(-1)?.event?.acceleration).toEqual({ x: 0, y: 0 });
    // Nothing has set off after one frame, so each rock is where its slant put it: the second seed's.
    const xs = (seed: number) => launch('strong', 7, seed).map((b) => b.x);
    expect(xs(2), 'fixture check: the seeds differ').not.toEqual(xs(1));
    expect(fall(r)?.bodies.map((b) => b.x)).toEqual(xs(2));
  });
});

describe('AC-S9-07: endings', () => {
  it('AC-S9-07: starter at Strong: contacts at 1.30, 2.20 and 3.10 s, nothing broken, held after 5.5 s', () => {
    const r = starterRun();
    r.call('strong');
    const landed: number[] = [];
    for (let f = 1; f < VISIT; f++) {
      r.step();
      fall(r)!.bodies.forEach((b, k) => { if (b.hit !== null) landed[k] ??= fall(r)!.since - b.hit; });
    }
    expect(landed).toHaveLength(3);
    for (const [k, at] of [1.3, 2.2, 3.1].entries()) expect(Math.abs(landed[k] - at), `rock ${k + 1}`).toBeLessThanOrEqual(0.02);
    expect(r.ending).toBeNull();
    for (let i = 0; i < 900 && !r.ending; i++) r.step();
    expect(r.ending).toBe('held');
    expect(r.frame).toBeGreaterThanOrEqual(VISIT);
    expect(r.tally).toMatchObject({ broken: 0, loose: 0 });
  });

  it('AC-S9-07: starter at Severe: the road goes at 1.35 s, and the run ends fell or cut, not before 5.5 s', () => {
    const r = starterRun();
    r.call('severe');
    finish(r);
    expect(['fell', 'cut']).toContain(r.ending);
    expect(Math.abs(r.firstBreak!.frame / 60 - 1.35)).toBeLessThanOrEqual(0.03);
  });

  for (const traffic of [true, false]) {
    it(`AC-S9-07: Railway truss at Extreme, traffic ${traffic}: held-extreme, the closest call from the visit's frames`, () => {
      const r = make(reference('railway-truss'), traffic);
      r.call('extreme');
      finish(r);
      expect(r.ending).toBe('held-extreme');
      expect(r.tally).toMatchObject({ broken: 0, loose: 0 });
      const frames = r.history.frames.filter((f) => f.index > 0 && f.index < VISIT);
      const peak = Math.max(...frames.map((f) => Math.max(...f.utilisation)));
      expect(peak).toBeGreaterThan(0);
      expect(r.closest?.share).toBeCloseTo(peak, 6);
      expect(frames.find((f) => f.index === r.closest!.frame)?.utilisation).toContain(peak);
    }, 30000);
  }

  it('AC-S9-07: Strong rocks on an empty road end held, not held-extreme', () => {
    const r = starterRun(false);
    r.call('strong');
    expect(r.look).toBe('rocks');
    finish(r);
    expect(r.ending).toBe('held');
  });

  it('AC-S9-07: Heavy river at Extreme with traffic off ends damaged', () => {
    const r = make(reference('heavy-river'), false);
    r.call('extreme');
    finish(r);
    expect(r.ending).toBe('damaged');
    expect(r.tally.broken).toBeGreaterThan(0);
  }, 30000);

  it('AC-S9-07: the same bridge and presses give identical frames and the same ending', () => {
    const run = (strength: EventStrength) => {
      const r = starterRun();
      r.aim(5);
      r.call(strength);
      finish(r);
      return { ending: r.ending, frames: JSON.stringify(r.history.frames) };
    };
    for (const strength of ['severe', 'extreme'] as const) {
      const a = run(strength);
      expect(a.frames).toContain('"rocks"');
      expect(run(strength)).toEqual(a);
    }
  }, 30000);
});
