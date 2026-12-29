// S10 PR A (AC-S10-03): the snow stays, more can come, and a whole bridge has none. The press counts and survivals are the
// criteria's "Probed 2026-12-29" notes (with the car unless said). A small physics change can move them; a changed number
// needs the user's yes, not a looser test.
import { describe, expect, it } from 'vitest';
import type { EventStrength } from '../../../src/core/event-plan';
import { Simulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import type { SimEvents } from '../../../src/physics/events/engine';
import { destroyRoom } from '../s13/room';
import { CAR, fell, level, newRun, OFF, press, quietEvents, ready, snowAt, snowCall, snowNow, snowPlan, starter, type Snow } from './fixtures';

/** The weight on the road from the avalanches, once all have crossed. */
const onRoad = (s: Snow) => s.laid + s.road * s.front;
/** Storms called 10 s apart; returns what lies there after each, having sampled that it never dips. */
function storms(...strengths: EventStrength[]) {
  const events = quietEvents();
  events.beginFrame(0);
  let pile = 0;
  let road = 0;
  return strengths.map((s, i) => {
    events.command(snowCall(s));
    events.beginFrame(600 * (i + 1));
    for (let k = 0; k <= 160; k++) {
      const snow = snowAt(events, 10 * (i + 1) + k / 20)!;
      expect(snow.pile, `storm ${i + 1} never dips`).toBeGreaterThanOrEqual(pile - 1e-9);
      expect(onRoad(snow), `storm ${i + 1} road never dips`).toBeGreaterThanOrEqual(road - 1e-9);
      pile = snow.pile;
      road = onRoad(snow);
      if (k === 60) expect(snow.pile, 'grows from what was there, over 6 s').toBeLessThan(snowAt(events, 10 * (i + 1) + 6)!.pile);
    }
    return [Number(pile.toFixed(6)), Number(road.toFixed(6))];
  });
}

describe('AC-S10-03: what each storm adds', () => {
  it('AC-S10-03: a stronger storm brings the pile up to its own load; the same or a weaker one adds its own load on top', () => {
    expect(storms('strong', 'strong')).toEqual([[0.2, 0], [0.4, 0]]);
    expect(storms('strong', 'severe', 'extreme')).toEqual([[0.2, 0], [1.5, 0], [2.5, 2]]);
    expect(storms('extreme', 'extreme')).toEqual([[2.5, 2], [5, 4]]);
    expect(storms('severe', 'strong')).toEqual([[1.5, 0], [1.7, 0]]);
  });

  // Revised 2026-12-29 (the user): a stronger storm on snow that's already as deep still adds a Strong storm's load.
  it('AC-S10-03: a stronger storm on snow that is already deeper adds a little', () => {
    expect(storms('severe', 'severe', 'extreme')).toEqual([[1.5, 0], [3, 0], [3.2, 2]]);
    // The heaviest storm so far is what counts: after Severe then Strong, another Severe isn't a stronger one.
    expect(storms('severe', 'strong', 'severe')).toEqual([[1.5, 0], [1.7, 0], [3.2, 0]]);
  });

  it('AC-S10-03: after the storm the snow keeps its full weight', () => {
    const events = quietEvents();
    events.beginFrame(0);
    events.command(snowCall('extreme'));
    events.beginFrame(60);
    for (const t of [9, 100, 1000]) expect(snowAt(events, t)).toMatchObject({ pile: 2.5, road: 2, front: 1 });
  });

  it('AC-S10-03: another disaster during a storm stops the snowfall and the avalanche where they are', () => {
    for (const [name, command] of [['shake', { type: 'shake', strength: 'strong' }], ['thump', { type: 'thump', strength: 'strong', aim: 7 }], ['rocks', { type: 'rocks', strength: 'strong', aim: 7 }]] as const) {
      const events = quietEvents();
      events.beginFrame(0);
      events.command(snowCall('extreme'));
      events.beginFrame(60);
      events.command(command);
      events.beginFrame(240);
      for (const t of [4, 6, 20]) {
        expect(snowAt(events, t)!.pile, `${name} at ${t}`).toBeCloseTo(1.25, 9);
        expect(snowAt(events, t)!.front, `${name} at ${t}`).toBeCloseTo(0.5, 9);
      }
    }
  });

  it('AC-S10-03: a snow call during another disaster takes over at once', () => {
    const events = createEvents({ version: 1, kind: 'quake', strength: 'severe', startFrame: 0, seed: 1 }) as SimEvents;
    events.beginFrame(0);
    expect(events.ground(1).ax, 'fixture check: it is shaking').not.toBe(0);
    events.command(snowCall('severe'));
    events.beginFrame(60);
    expect(events.cause(2)).toEqual({ kind: 'snow', strength: 'severe', acting: true });
    expect(events.ground(2)).toEqual({ ax: 0, ay: 0 });
    expect(snowAt(events, 7)!.pile).toBeCloseTo(1.5, 9);
  });

  it('AC-S10-03: a piece that breaks drops its snow and carries none afterwards', () => {
    // A free flat piece, pulled apart at its ends at 3 s. The pulls are sideways, so only snow and gravity act downwards.
    const sim = new Simulation(
      {
        nodes: [{ id: 'P', x: 0, y: 0 }, { id: 'Q', x: 4, y: 0 }],
        members: [{ id: 'M1', a: 'P', b: 'Q', material: 'wood' }],
        supports: [],
        loads: [{ node: 'P', fx: -500, fy: 0, ramp: 30 }, { node: 'Q', fx: 500, fy: 0, ramp: 30 }],
      },
      { events: createEvents(snowPlan('severe')), vehicles: [], damping: 0 },
    );
    const ys: number[] = [];
    let brokeAt = -1;
    for (let i = 1; i <= 600; i++) {
      sim.step();
      ys[i] = (sim.position('P').y + sim.position('Q').y) / 2;
      if (brokeAt < 0 && sim.member('M1').broken) brokeAt = i;
    }
    expect(brokeAt, 'fixture check: it broke while there was snow').toBeGreaterThan(30);
    expect(brokeAt).toBeLessThan(420);
    const fall = (k: number) => -(ys[k + 1] - 2 * ys[k] + ys[k - 1]) * 3600;
    expect(fall(Math.round(brokeAt / 2)), 'fixture check: it carried snow before').toBeGreaterThan(9.9);
    expect(fall(brokeAt + 60)).toBeCloseTo(9.81, 3);
    expect(fall(560)).toBeCloseTo(9.81, 3);
  });
});

describe('AC-S10-03: snowy bridges in Destroy it', () => {
  it('AC-S10-03: another disaster on a snowy bridge leaves the snow and its weight as they are', () => {
    const run = press(newRun(level('heavy-river')), 'strong');
    expect(snowNow(run)).toMatchObject({ pile: 0.2 });
    press(run, 'strong', 'quake');
    expect(snowNow(run)).toMatchObject({ pile: 0.2, since: null });
  }, 30000);

  it('AC-S10-03: a whole bridge has no snow: after Reset, Edit (a new run) and another bridge', () => {
    const at = destroyRoom({ site: 'starter' });
    const snowy = () => {
      at.room.run.choose('snow' as never);
      at.room.shake('strong');
      at.room.step(600);
      expect(snowNow(at.room.run)?.pile, 'fixture check: snowy').toBeCloseTo(0.2, 9);
    };
    snowy();
    at.room.putBack();
    expect(snowNow(at.room.run)).toBeUndefined();
    snowy();
    at.room.run.putBack();
    expect(snowNow(at.room.run)).toBeUndefined();
    expect(snowNow(newRun(starter()))).toBeUndefined();
  }, 30000);

  it('AC-S10-03: a call after a collapse starts on a whole, snow-free bridge', () => {
    const at = destroyRoom({ site: 'starter' });
    at.room.run.choose('snow' as never);
    at.room.shake('severe');
    at.room.step(4000);
    expect(fell(at.room.run), 'fixture check: it came down').toBe(true);
    at.room.shake('strong');
    at.room.step(600);
    expect(snowNow(at.room.run)?.pile, 'not 1.7').toBeCloseTo(0.2, 9);
  }, 30000);

  it('AC-S10-03: a heavier vehicle (S16) gets the same storm on a whole, snow-free bridge', () => {
    const at = destroyRoom({ site: 'heavy' });
    at.room.run.choose('snow' as never);
    at.room.shake('strong');
    at.room.step(4000);
    expect(at.room.run.ending, 'fixture check: it held').toBe('held');
    expect(snowNow(at.room.run)?.pile).toBeCloseTo(0.2, 9);
    at.room.heavier();
    expect(at.game.vehicleChoice, 'fixture check: heavier').toBe('truck');
    at.room.step(480);
    expect(snowNow(at.room.run)?.pile, 'the same strength, not 0.4').toBeCloseTo(0.2, 9);
  }, 30000);

  for (const [name, b, presses] of [['the starter', starter(), 3], ['The mantis', ready('The mantis'), 2], ['The cricket', ready('The cricket'), 4], ['Low rider', ready('Low rider'), 6], ['Two towers', ready('Two towers'), 6]] as const) {
    it(`AC-S10-03: Strong storms cut the road on ${name} at press ${presses}, with the car`, () => {
      const run = newRun(b);
      for (let i = 1; i < presses; i++) {
        press(run, 'strong');
        expect(snowNow(run)!.pile, `press ${i}`).toBeCloseTo(0.2 * i, 9);
        expect(fell(run), `open after press ${i}`).toBe(false);
      }
      expect(fell(press(run, 'strong'))).toBe(true);
    }, 60000);
  }

  it('AC-S10-03: a Strong storm then a Strong quake brings the starter down', () => {
    const run = press(newRun(starter()), 'strong');
    expect(fell(run)).toBe(false);
    expect(snowNow(run)!.pile).toBeCloseTo(0.2, 9);
    expect(fell(press(run, 'strong', 'quake'))).toBe(true);
  }, 30000);

  for (const id of ['marsh', 'heavy-river']) {
    for (const [name, traffic] of [['the car', CAR], ['traffic off', OFF]] as const) {
      for (const sequence of [['severe', 'extreme'], ['strong', 'severe', 'extreme']] as const) {
        it(`AC-S10-03: ${id} with ${name} holds ${sequence.join(', ')}, and a second Extreme brings it down`, () => {
          const run = newRun(level(id), traffic);
          for (const s of sequence) {
            press(run, s);
            expect(fell(run), s).toBe(false);
          }
          expect(run.tally.broken).toBe(0);
          expect(run.ending).toBe('held-extreme');
          expect(snowNow(run)).toMatchObject({ pile: 2.5, road: 2 });
          expect(fell(press(run, 'extreme'))).toBe(true);
        }, 60000);
      }
    }
  }
});
