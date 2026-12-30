// S17 PR A (AC-S17-02): how the tornado moves and lifts. The loads are read from the support reactions of hand-made pinned
// pieces, which don't move, so no bridge's own behavior gets in the way. Contract: fixtures.ts.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MaterialId } from '../../../src/core/materials';
import type { EventStrength } from '../../../src/core/event-plan';
import { Simulation, type SimModel } from '../../../src/physics/dynamic/simulation';
import { createEvents, type SimEvents } from '../../../src/physics/events/engine';
import { plan, STRENGTHS } from '../s03/support';
import { quietEvents, tornadoCall, tornadoModule, tornadoPlan, windAt, type TornadoModule } from './fixtures';

const LIFT = { strong: 0.5, severe: 6, extreme: 17 } as const;
/** A road from 0 to 20 m. The middle of the patch is at 23 - (since - 1.5) x 26 / 5.5, so at x = 10 after 4.25 s. */
const ROAD = { start: { x: 0, y: 0 }, end: { x: 20, y: 0 } };
const AT_10 = 255;
const AT_13_5 = 210;

/** A tornado called at frame 60, so at t = 1 s. */
function called(strength: EventStrength) {
  const events = quietEvents();
  events.beginFrame(0);
  events.command(tornadoCall(strength));
  events.beginFrame(60);
  return events;
}

describe('AC-S17-02: the path and the clock', () => {
  it('AC-S17-02: the numbers', async () => {
    const m = await tornadoModule();
    expect(m.TORNADO_SECONDS).toBe(8);
    expect(m.PATH).toEqual({ at: 1.5, seconds: 5.5 });
    expect(m.TORNADO).toMatchObject({ other: 0.15, half: 3, pull: 0.5, limit: 12 });
  });

  it.each([[0, 12], [0, 20], [2, 24]])('AC-S17-02: the patch reaches the right end at 1.5 s and leaves the left at 7 s, steadily (road %i to %i)', async (start, end) => {
    const { funnelX } = await tornadoModule();
    expect(funnelX(1.5, start, end)).toBeCloseTo(end + 3, 9);
    expect(funnelX(7, start, end)).toBeCloseTo(start - 3, 9);
    for (const share of [0.25, 0.5, 0.75]) expect(funnelX(1.5 + 5.5 * share, start, end)).toBeCloseTo(end + 3 - share * (end - start + 6), 9);
    expect(funnelX(0.5, start, end), 'it comes in from the right').toBeGreaterThanOrEqual(end + 3 - 1e-9);
    expect(funnelX(7.5, start, end), 'and leaves to the left').toBeLessThanOrEqual(start - 3 + 1e-9);
  });

  it.each(STRENGTHS)('AC-S17-02: a %s tornado starts on the frame after the call and is there for 8 s', async (strength) => {
    const { TAKES } = await tornadoModule();
    const events = quietEvents();
    events.beginFrame(0);
    expect(windAt(events, 0)).toBeNull();
    events.command(tornadoCall(strength));
    expect(windAt(events, 0.5), 'not before the next frame').toBeNull();
    events.beginFrame(60);
    expect(events.commands).toEqual([{ frame: 60, command: tornadoCall(strength) }]);
    for (const since of [0, 2, 5, 7.99]) {
      const wind = windAt(events, 1 + since)!;
      expect(wind.since).toBeCloseTo(since, 9);
      expect(wind.lift).toBe(LIFT[strength]);
      expect(wind.takes).toEqual(TAKES[strength]);
      expect(events.cause(1 + since)).toEqual({ kind: 'tornado', strength, acting: true });
      expect(events.moment(1 + since).acting).toBe(true);
    }
    for (const t of [9, 12]) {
      expect(windAt(events, t)).toBeNull();
      expect(events.cause(t)).toEqual({ kind: 'tornado', strength, acting: false });
      expect(events.moment(t).acting).toBe(false);
    }
  });

  it.each(STRENGTHS)('AC-S17-02: %s moves no ground, pushes no spot and has no bodies', (strength) => {
    const events = called(strength);
    expect(windAt(events, 3), 'fixture check: it is there').not.toBeNull();
    for (let i = 0; i <= 180; i++) {
      const t = 1 + i / 20;
      expect(events.ground(t)).toEqual({ ax: 0, ay: 0 });
      expect(events.moment(t).offset).toEqual({ x: 0, y: 0 });
      expect(events.push(t)).toEqual([]);
    }
    expect(events.bodies).toEqual([]);
    expect(events.contact(4, 0.001, () => null)).toEqual([]);
  });

  it('AC-S17-02: a plan that starts a tornado by itself does the same, at its start frame', () => {
    const events = createEvents(tornadoPlan('severe', 120));
    events.beginFrame(0);
    expect(windAt(events, 0)).toBeNull();
    events.beginFrame(120);
    expect(windAt(events, 5)!.since).toBeCloseTo(3, 9);
    expect(events.cause(5)).toEqual({ kind: 'tornado', strength: 'severe', acting: true });
  });

  it('AC-S17-02: it uses no seed and does not move the seed counter, so later quakes and rocks are the same as without it', () => {
    const later = (withWind: boolean, after: { type: string; strength: string; aim?: number }) => {
      const events = createEvents({ ...plan('severe'), startFrame: 1e7, seed: 5 }) as SimEvents;
      events.beginFrame(0);
      if (withWind) {
        events.command(tornadoCall('extreme'));
        events.beginFrame(10);
        events.command(tornadoCall('severe'));
        events.beginFrame(20);
        expect(windAt(events, 1), 'fixture check: there was a tornado').not.toBeNull();
      }
      events.command(after as never);
      events.beginFrame(600);
      return { ground: Array.from({ length: 100 }, (_, i) => events.ground(10 + i / 20)), bodies: events.bodies.map((b) => ({ ...b })) };
    };
    const quake = { type: 'shake', strength: 'severe' };
    const rocks = { type: 'rocks', strength: 'severe', aim: 7 };
    expect(later(true, quake)).toEqual(later(false, quake));
    expect(later(true, rocks)).toEqual(later(false, rocks));
  });

  it('AC-S17-02: the latest call takes over, so lift never adds up, and another disaster ends the tornado', () => {
    const events = called('strong');
    events.command(tornadoCall('severe'));
    events.beginFrame(180);
    expect(windAt(events, 3)).toMatchObject({ since: 0, lift: 6 });
    events.command({ type: 'shake', strength: 'strong' });
    events.beginFrame(240);
    expect(windAt(events, 4.5)).toBeNull();
  });

  it('AC-S17-02: snow keeps its weight, and a tornado during a storm stops the snowfall where it is', () => {
    const events = quietEvents();
    events.beginFrame(0);
    events.command({ type: 'snow', strength: 'extreme' });
    events.beginFrame(60);
    events.command(tornadoCall('severe'));
    events.beginFrame(240);
    expect(windAt(events, 5), 'fixture check: the tornado is there').not.toBeNull();
    const then = events.snow(4)!;
    expect(then.pile, 'fixture check: half a storm lies there').toBeCloseTo(1.25, 9);
    for (const t of [6, 20, 100]) expect(events.snow(t)).toEqual(then);
  });
});

type Piece = [ax: number, ay: number, bx: number, by: number];
/** Each piece pinned at both ends; the lift and sideways pull (kN) on all the joints, `frames` after the call. */
function loads(pieces: Piece[], material: MaterialId, strength: EventStrength, frames: number) {
  const nodes = pieces.flatMap(([ax, ay, bx, by], i) => [{ id: `P${i}`, x: ax, y: ay }, { id: `Q${i}`, x: bx, y: by }]);
  const model: SimModel = {
    nodes,
    members: pieces.map((_, i) => ({ id: `M${i}`, a: `P${i}`, b: `Q${i}`, material })),
    supports: nodes.map((n) => ({ node: n.id, x: true, y: true, type: 'rock' })),
    loads: [],
  };
  const run = (events: SimEvents) => {
    const sim = new Simulation(model, { events, vehicles: [], road: ROAD });
    for (let i = 0; i < frames; i++) sim.step();
    return nodes.map((n) => sim.reaction(n.id));
  };
  const still = run(quietEvents());
  const windy = run(createEvents(tornadoPlan(strength)));
  const lift = nodes.map((_, i) => still[i].fy - windy[i].fy);
  const pull = nodes.map((_, i) => still[i].fx - windy[i].fx);
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  return { lift, pull, total: sum(lift), sideways: sum(pull) };
}
const WHOLE: Piece = [0, 0, 20, 0];

describe('AC-S17-02: what it lifts', () => {
  it.each(STRENGTHS)('AC-S17-02: a %s tornado lifts a road piece that spans the patch by 4 times its strength', (strength) => {
    expect(loads([WHOLE], 'road', strength, AT_10).total).toBeCloseTo(4 * LIFT[strength], 1);
  });

  it('AC-S17-02: the lift acts at the middle of the patch, split between the ends by distance', () => {
    const { lift, total } = loads([WHOLE], 'road', 'severe', AT_13_5);
    expect(total).toBeCloseTo(24, 1);
    expect(lift[1], 'the far joint takes 13.55 of 20 parts').toBeCloseTo((24 * (23 - (2 * 26) / 5.5)) / 20, 0);
    expect(lift[0]).toBeCloseTo(total - lift[1], 6);
  });

  it('AC-S17-02: it fades to nothing at the edges, 3 m each side of the middle', () => {
    expect(loads([[0, 0, 10, 0]], 'road', 'severe', AT_10).total, 'the left half').toBeCloseTo(12, 0);
    expect(loads([[10, 0, 20, 0]], 'road', 'severe', AT_10).total, 'the right half').toBeCloseTo(12, 0);
    expect(loads([[0, 0, 6, 0], [14, 0, 20, 0]], 'road', 'severe', AT_10).total, 'outside the patch').toBeCloseTo(0, 6);
  });

  it('AC-S17-02: by level span, so a slope adds nothing and an upright piece takes none', () => {
    expect(loads([[0, 0, 20, 15]], 'road', 'severe', AT_10).total).toBeCloseTo(24, 1);
    expect(loads([[10, 0, 10, 6]], 'wood', 'severe', AT_10).total).toBeCloseTo(0, 6);
  });

  it.each(['wood', 'steel'] as const)('AC-S17-02: a %s piece takes 0.15 of it', (material) => {
    expect(loads([WHOLE], material, 'severe', AT_10).total).toBeCloseTo(0.15 * 24, 1);
  });

  it('AC-S17-02: cables take none', () => {
    expect(loads([WHOLE], 'cable', 'severe', AT_10).total).toBeCloseTo(0, 6);
    expect(loads([WHOLE], 'road', 'severe', AT_10).total, 'fixture check: a road piece does').toBeGreaterThan(20);
  });

  // The exact size of the pull isn't fixed here: "half the lift times d", which is at most half the lift.
  it('AC-S17-02: it draws pieces toward the middle, by no more than half the lift', () => {
    const left = loads([[0, 0, 10, 0]], 'road', 'severe', AT_10);
    const right = loads([[10, 0, 20, 0]], 'road', 'severe', AT_10);
    expect(left.sideways, 'from the left, rightwards').toBeGreaterThan(1);
    expect(left.sideways).toBeLessThanOrEqual(left.total / 2 + 0.01);
    expect(right.sideways, 'from the right, leftwards').toBeCloseTo(-left.sideways, 0);
    expect(loads([WHOLE], 'road', 'severe', AT_10).sideways, 'centred: none').toBeCloseTo(0, 0);
  });

  describe('a free piece under a much stronger lift', () => {
    let tornado: TornadoModule['TORNADO'] | undefined;
    let was: number | undefined;
    beforeAll(async () => {
      tornado = (await tornadoModule().catch(() => undefined))?.TORNADO;
      if (tornado) [was, tornado.strong] = [tornado.strong, 60];
    });
    afterAll(() => void (tornado && (tornado.strong = was!)));

    // Revised 2026-12-30 (the user): under this much stronger lift the built engine passes 12.5 m/s, so the bound is 15 m/s.
    it('AC-S17-02: it cannot throw things forever: no piece is lifted or drawn faster than 15 m/s', () => {
      const model: SimModel = {
        nodes: [{ id: 'P', x: 8, y: 0 }, { id: 'Q', x: 12, y: 0 }],
        members: [{ id: 'M1', a: 'P', b: 'Q', material: 'road' }],
        supports: [],
        loads: [],
      };
      const sim = new Simulation(model, { events: createEvents(tornadoPlan('strong')), vehicles: [], road: ROAD, damping: 0 });
      let up = -Infinity;
      let side = 0;
      for (let i = 0; i < 480; i++) {
        sim.step();
        for (const id of sim.nodes) {
          up = Math.max(up, sim.velocity(id).y);
          side = Math.max(side, Math.abs(sim.velocity(id).x));
        }
      }
      expect(up, 'fixture check: it was thrown up').toBeGreaterThan(6);
      expect(up).toBeLessThanOrEqual(15);
      expect(side).toBeLessThanOrEqual(15);
    });
  });
});
