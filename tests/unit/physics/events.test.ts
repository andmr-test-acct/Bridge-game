// The disaster engine's own rules that the S3 acceptance tests don't reach: a still ground adds nothing, presses during a
// shake, and repeating traffic. The first shake of a run always has the plan's seed.
import { describe, expect, it } from 'vitest';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import type { EventPlan } from '../../../src/core/event-plan';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { quake, QUAKE_SECONDS } from '../../../src/physics/events/quake';
import { LEVELS } from '../../../src/levels';
import { parseDesign } from '../../../src/core/design';

const NEVER = 10_000_000;
const plan = (over: Partial<EventPlan> = {}): EventPlan => ({ version: 1, kind: 'quake', strength: 'strong', startFrame: 0, seed: 5, ...over });
const level = LEVELS.find((l) => l.id === 'first-crossing')!;
const design = () => parseDesign(JSON.stringify(level.reference), { anchorIds: level.anchors.map((a) => a.id) });

describe('an earthquake', () => {
  it.each([['strong', 0.4], ['severe', 0.8], ['extreme', 1.2]] as const)('%s peaks at %f g sideways and half that up and down, and starts and ends still', (strength, peak) => {
    const shake = quake(strength, 5);
    let ax = 0;
    let ay = 0;
    for (let i = 0; i <= QUAKE_SECONDS * 240; i++) {
      const g = shake.ground(i / 240);
      ax = Math.max(ax, Math.abs(g.ax));
      ay = Math.max(ay, Math.abs(g.ay));
    }
    expect(ax).toBeCloseTo(peak * 9.81, 6);
    expect(ay).toBeCloseTo((peak / 2) * 9.81, 6);
    expect(Math.abs(shake.ground(0).ax) + Math.abs(shake.ground(QUAKE_SECONDS).ax)).toBe(0);
  });

  it('is drawn moving against its acceleration, far enough to see and not wildly far', () => {
    const shake = quake('severe', 5);
    let far = 0;
    let against = 0;
    for (let i = 0; i <= QUAKE_SECONDS * 60; i++) {
      const { x } = shake.offset(i / 60);
      far = Math.max(far, Math.abs(x));
      against += x * shake.ground(i / 60).ax;
    }
    expect(far).toBeGreaterThan(0.1);
    expect(far).toBeLessThan(0.4);
    expect(against).toBeLessThan(0);
    expect(Math.abs(shake.offset(0).x) + Math.abs(shake.offset(QUAKE_SECONDS).x)).toBe(0);
  });

  it('the first press gives the plan’s own shake, and a press during a shake takes over with a new one', () => {
    const e = createEvents(plan({ startFrame: NEVER }));
    e.command({ type: 'shake', strength: 'severe' });
    e.beginFrame(0);
    expect(e.ground(1)).toEqual(quake('severe', 5).ground(1));
    e.command({ type: 'shake', strength: 'extreme' });
    expect(e.ground(1.5), 'not before the next frame').toEqual(quake('severe', 5).ground(1.5));
    e.beginFrame(120);
    expect(e.ground(3)).toEqual(quake('extreme', 6).ground(1));
    expect(e.cause(3)).toEqual({ kind: 'quake', strength: 'extreme', acting: true });
    expect(e.cause(2 + QUAKE_SECONDS)).toStrictEqual({ kind: 'quake', strength: 'extreme', acting: false });
    expect(e.ground(2 + QUAKE_SECONDS)).toEqual({ ax: 0, ay: 0 });
  });
});

describe('a run with events', () => {
  it('is bit for bit the ordinary run while the ground is still', () => {
    const still = createSimulation(level, design(), { events: createEvents(plan({ startFrame: NEVER })) });
    const { event, ...result } = still.runUntilDone();
    expect(event).toEqual({ kind: 'quake', strength: 'strong', acting: false, before: true });
    expect(result).toStrictEqual(createSimulation(level, design()).runUntilDone());
  });

  it('repeating traffic sets off again after 0.7 s with no outcome, and turning it off lets the run end', () => {
    const events = createEvents(plan({ startFrame: NEVER }));
    events.traffic.repeat = true;
    const sim = createSimulation(level, design(), { events });
    const start = sim.vehicles[0].frontX;
    while (!sim.vehicles[0].finished) sim.step();
    const home = sim.frameIndex;
    while (sim.vehicles[0].finished) sim.step();
    expect(sim.frameIndex - home).toBe(42);
    expect(sim.vehicles[0].frontX).toBe(start);
    expect(sim.outcome).toBeNull();
    // Just after setting off, it isn't taken for a vehicle that has been stuck since the run began.
    events.traffic.repeat = false;
    sim.step();
    expect(sim.outcome).toBeNull();
    expect(sim.runUntilDone().reason).toBe('reached_goal');
  });

  it('repeating traffic with no vehicles just goes on', () => {
    const events = createEvents(plan());
    events.traffic.repeat = true;
    const sim = createSimulation(DEFAULT_LEVEL, { schemaVersion: 1, joints: [], members: [] }, { events, vehicles: [], timeLimit: 1 });
    sim.run(2);
    expect(sim.outcome).toBeNull();
  });
});
