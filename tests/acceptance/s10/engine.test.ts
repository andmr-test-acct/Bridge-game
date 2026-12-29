// S10 PR A (AC-S10-02): how the snow lands. The loads are checked on small hand-made models in free fall or on two ties, so no
// bridge's own behavior gets in the way ("it adds weight, not mass": a free piece under snow falls faster than g).
import { describe, expect, it } from 'vitest';
import { MATERIALS, type MaterialId } from '../../../src/core/materials';
import { Simulation, type SimModel } from '../../../src/physics/dynamic/simulation';
import { createEvents, type SimEvents } from '../../../src/physics/events/engine';
import type { EventStrength } from '../../../src/core/event-plan';
import { plan, STRENGTHS } from '../s03/support';
import { quietEvents, snowAt, snowCall, snowModule, snowPlan, type SnowEvents } from './fixtures';

const G = 9.81;
const FULL = { strong: 0.2, severe: 1.5, extreme: 2.5 } as const;
/** A storm called at frame 60, so its call is at t = 1 s. */
function called(strength: EventStrength) {
  const events = quietEvents();
  events.beginFrame(0);
  events.command(snowCall(strength));
  events.beginFrame(60);
  return events;
}

describe('AC-S10-02: the pile, the avalanche and the clock', () => {
  it('AC-S10-02: the loads and times', async () => {
    const m = await snowModule();
    expect(m.SNOW).toEqual({ strong: 0.2, severe: 1.5, extreme: 2.5, road: 2 });
    expect(m.PILE_SECONDS).toBe(6);
    expect(m.SNOW_SECONDS).toBe(8);
    expect(m.SLIDE).toEqual({ at: 1.5, seconds: 3 });
  });

  it.each(STRENGTHS)('AC-S10-02: a %s storm starts on the next frame and grows steadily to its full load over 6 s', (strength) => {
    const events = quietEvents();
    events.beginFrame(0);
    expect(snowAt(events, 0)).toBeNull();
    events.command(snowCall(strength));
    expect(snowAt(events, 0.5), 'not before the next frame').toBeNull();
    events.beginFrame(60);
    expect(events.commands).toEqual([{ frame: 60, command: snowCall(strength) }]);
    for (const [after, share] of [[0, 0], [1.5, 0.25], [3, 0.5], [4.5, 0.75], [6, 1], [7.9, 1], [30, 1]] as const)
      expect(snowAt(events, 1 + after)!.pile, `${after} s`).toBeCloseTo(FULL[strength] * share, 9);
    expect(snowAt(events, 4)!.laid).toBe(0);
  });

  it('AC-S10-02: at Extreme the avalanche reaches the left end at 1.5 s and the right at 4.5 s, at a steady speed, and stays', () => {
    const events = called('extreme');
    for (const [after, front] of [[0, 0], [1.4, 0], [1.5, 0], [2.25, 0.25], [3, 0.5], [3.75, 0.75], [4.5, 1], [7, 1], [40, 1]] as const)
      expect(snowAt(events, 1 + after)!.front, `${after} s`).toBeCloseTo(front, 9);
    expect(snowAt(events, 4)!.road).toBeCloseTo(2, 9);
  });

  it.each(['strong', 'severe'] as const)('AC-S10-02: %s has no avalanche', (strength) => {
    const events = called(strength);
    for (const after of [0, 3, 5, 8]) {
      const s = snowAt(events, 1 + after)!;
      expect(s.road * s.front + s.laid, `${after} s`).toBe(0);
    }
  });

  it.each(STRENGTHS)('AC-S10-02: %s is acting for 8 s from the call, with the ground still, no pushes and no bodies', (strength) => {
    const events = called(strength);
    for (const t of [1, 4, 8.99]) {
      expect(events.cause(t)).toEqual({ kind: 'snow', strength, acting: true });
      expect(events.moment(t).acting).toBe(true);
    }
    for (const t of [9, 12]) {
      expect(events.cause(t)).toEqual({ kind: 'snow', strength, acting: false });
      expect(events.moment(t).acting).toBe(false);
    }
    for (let i = 0; i <= 180; i++) {
      const t = 1 + i / 20;
      expect(events.ground(t)).toEqual({ ax: 0, ay: 0 });
      expect(events.moment(t).offset).toEqual({ x: 0, y: 0 });
      expect(events.push(t)).toEqual([]);
    }
    expect(events.bodies).toEqual([]);
    expect(events.contact(4, 0.001, () => null)).toEqual([]);
  });

  it('AC-S10-02: a plan that starts snow by itself does the same, at its start frame', () => {
    const events = createEvents(snowPlan('severe', 120)) as SnowEvents;
    events.beginFrame(0);
    expect(snowAt(events, 0)).toBeNull();
    events.beginFrame(120);
    expect(snowAt(events, 5)!.pile).toBeCloseTo(0.75, 9);
    expect(events.cause(5)).toEqual({ kind: 'snow', strength: 'severe', acting: true });
  });

  it('AC-S10-02: snow uses no seed and does not move the seed counter, so later quakes and rocks are the same as without it', () => {
    const later = (withSnow: boolean, after: { type: string; strength: string; aim?: number }) => {
      const events = createEvents({ ...plan('severe'), startFrame: 1e7, seed: 5 }) as SimEvents;
      events.beginFrame(0);
      if (withSnow) {
        events.command(snowCall('extreme'));
        events.beginFrame(10);
        events.command(snowCall('severe'));
        events.beginFrame(20);
      }
      events.command(after as never);
      events.beginFrame(600);
      return { ground: Array.from({ length: 100 }, (_, i) => events.ground(10 + i / 20)), bodies: events.bodies.map((b) => ({ ...b })) };
    };
    const quake = { type: 'shake', strength: 'severe' };
    const rocks = { type: 'rocks', strength: 'severe', aim: 7 };
    expect(later(true, quake).ground.some((g) => g.ax !== 0), 'fixture check: it shakes').toBe(true);
    expect(later(true, quake)).toEqual(later(false, quake));
    expect(later(true, rocks).bodies.length, 'fixture check: rocks').toBe(3);
    expect(later(true, rocks)).toEqual(later(false, rocks));
  });
});

/** A model in free fall (no supports), with snow from frame 0 if `strength` is given. */
function falling(nodes: SimModel['nodes'], members: { id: string; a: string; b: string; material: MaterialId }[], strength?: EventStrength, extra: Partial<ConstructorParameters<typeof Simulation>[1] & object> = {}, loads: SimModel['loads'] = []) {
  const events = strength ? createEvents(snowPlan(strength)) : quietEvents();
  const sim = new Simulation({ nodes, members, supports: [], loads }, { events, vehicles: [], damping: 0, ...extra });
  const heights: number[] = [];
  const height = () => sim.nodes.reduce((sum, id) => sum + sim.position(id).y, 0) / sim.nodes.length;
  /** The mean downward acceleration of the joints around frame k (m/s²). */
  return {
    sim,
    fall(k: number) {
      while (sim.frameIndex <= k + 1) {
        heights[sim.frameIndex] = height();
        sim.step();
        heights[sim.frameIndex] = height();
      }
      return -(heights[k + 1] - 2 * heights[k] + heights[k - 1]) * 3600;
    },
  };
}
const FLAT = [{ id: 'P', x: 0, y: 0 }, { id: 'Q', x: 4, y: 0 }];
const piece = (material: MaterialId, b = 'Q') => [{ id: 'M1', a: 'P', b, material }];
/** G plus the snow force (kN) over the 4 m piece's mass. */
const under = (material: MaterialId, kn: number) => G + (kn * 1000) / (MATERIALS[material].massPerMetre * 4);

describe('AC-S10-02: how it pushes', () => {
  it.each(['wood', 'steel'] as const)('AC-S10-02: a flat %s piece carries the load times its level span, as weight and not mass', (material) => {
    expect(falling(FLAT, piece(material)).fall(420), 'fixture check: free fall').toBeCloseTo(G, 3);
    const run = falling(FLAT, piece(material), 'severe');
    expect(run.fall(180), 'half the pile after 3 s').toBeCloseTo(under(material, 0.75 * 4), 1);
    expect(run.fall(420), 'the full pile').toBeCloseTo(under(material, 1.5 * 4), 1);
  });

  it('AC-S10-02: a vertical piece carries none, and a cable never does', () => {
    const upright = [{ id: 'P', x: 0, y: 0 }, { id: 'Q', x: 0, y: 4 }];
    expect(falling(upright, piece('wood'), 'severe').fall(420)).toBeCloseTo(G, 3);
    expect(falling(FLAT, piece('cable'), 'severe').fall(420)).toBeCloseTo(G, 3);
    expect(falling(FLAT, piece('wood'), 'severe').fall(420), 'fixture check: a flat piece does').toBeGreaterThan(G + 1);
  });

  it('AC-S10-02: a sloping piece carries by its width seen from above, not its length, half at each end', () => {
    const sloped = [{ id: 'P', x: 0, y: 0 }, { id: 'Q', x: 2.4, y: 3.2 }]; // 4 m long, 2.4 m wide
    const run = falling(sloped, piece('wood'), 'severe');
    expect(run.fall(420)).toBeCloseTo(under('wood', 1.5 * 2.4), 1);
    const dy = run.sim.position('Q').y - run.sim.position('P').y;
    expect(dy, 'the same push at each end: it does not turn').toBeCloseTo(3.2, 2);
  });

  it('AC-S10-02: the avalanche adds 2 to the road piece behind its front, in proportion to how much it has covered; other pieces get none', () => {
    // The road runs 0 to 8 m; the piece spans 2 to 6 m. The front is at 8 x (since - 1.5) / 3.
    const nodes = [{ id: 'P', x: 2, y: 0 }, { id: 'Q', x: 6, y: 0 }];
    const road = { road: { start: { x: 0, y: 0 }, end: { x: 8, y: 0 } } };
    const deck = falling(nodes, piece('road'), 'extreme', road);
    const other = falling(nodes, piece('wood'), 'extreme', road);
    for (const [since, covered] of [[2, 0], [2.625, 1], [3, 2], [3.375, 3], [4.5, 4], [7, 4]] as const) {
      const pile = 2.5 * Math.min(1, since / 6);
      const k = Math.round(since * 60);
      expect(deck.fall(k), `road at ${since} s`).toBeCloseTo(under('road', pile * 4 + 2 * covered), 0);
      expect(other.fall(k), `wood at ${since} s`).toBeCloseTo(under('wood', pile * 4), 0);
    }
  });

  it('AC-S10-02: on two ties the pile shows up in their force', () => {
    // J hangs from two pinned ends; each tie is 2 m wide, so J takes pile x 2, and each tie pile x 2 / (2 x 0.6).
    const model: SimModel = {
      nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 4, y: 0 }, { id: 'J', x: 2, y: -1.5 }],
      members: [{ id: 'M1', a: 'A', b: 'J', material: 'steel' }, { id: 'M2', a: 'J', b: 'B', material: 'steel' }],
      supports: [{ node: 'A', x: true, y: true, type: 'rock' }, { node: 'B', x: true, y: true, type: 'rock' }],
      loads: [],
    };
    const force = (snow: boolean) => {
      const sim = new Simulation(model, { events: snow ? createEvents(snowPlan('extreme')) : quietEvents(), vehicles: [] });
      for (let i = 0; i < 900; i++) sim.step();
      return sim.member('M1').force;
    };
    expect(force(true) - force(false)).toBeCloseTo((2.5 * 2) / 1.2, 1);
  });
});
