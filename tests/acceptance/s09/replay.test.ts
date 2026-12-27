// S9 PR A: replay runs no simulation, so a rock-fall run's frames carry the rocks (AC-S9-06). The first contacts on real
// bridges (AC-S9-02) are read from the same frames: contact time = since - hit.
import { describe, expect, it } from 'vitest';
import type { EventStrength } from '../../../src/core/event-plan';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { EventHistory } from '../../../src/replay/event-history';
import { frameOf, type ReplayFrame } from '../../../src/replay/frame';
import { plan, SITE, starter, STRENGTHS, stepFrames } from '../s03/support';
import { visit } from '../s05/fixtures';
import { original, reference, rocksPlan, spot, type Bridge, type RockFrame } from './fixtures';

const rocksOf = (frame: ReplayFrame) => (frame.event as { rocks?: RockFrame } | undefined)?.rocks;

function frames(bridge: Bridge, strength: EventStrength, aim: number, seed: number, count: number) {
  const events = createEvents(rocksPlan(strength, aim, seed));
  events.traffic.repeat = true;
  const sim = createSimulation(bridge.level, bridge.design, { events });
  const out: ReplayFrame[] = [frameOf(sim)];
  for (let i = 0; i < count; i++) {
    sim.step();
    out.push(frameOf(sim));
  }
  return { out, sim };
}

/** When each body first touched a piece (s after the call), from the first frame that says so. */
function landings(bridge: Bridge, strength: EventStrength, seed: number) {
  const { out } = frames(bridge, strength, spot(bridge.level, seed), seed, 220);
  const count = strength === 'extreme' ? 1 : 3;
  return Array.from({ length: count }, (_, k) => {
    const r = out.map(rocksOf).find((f) => f && f.bodies[k]?.hit !== null && f.bodies[k]?.hit !== undefined);
    return r ? r.since - r.bodies[k].hit! : NaN;
  });
}

describe('AC-S9-02: landings on bridges whose pieces have not moved', () => {
  for (const [name, bridge] of [['the starter', original], ['Marsh', () => reference('marsh')]] as const) {
    it(`AC-S9-02: Strong on ${name} lands at 1.30, 2.20 and 3.10 s, seeds 1 to 3`, () => {
      for (const seed of [1, 2, 3])
        for (const [k, at] of landings(bridge(), 'strong', seed).entries()) expect(Math.abs(at - [1.3, 2.2, 3.1][k]), `seed ${seed} rock ${k}: ${at}`).toBeLessThanOrEqual(0.02);
    }, 30000);
  }
  it('AC-S9-02: the meteor lands at 1.58 to 1.60 s on the starter, Heavy river and Railway truss', () => {
    for (const bridge of [original(), reference('heavy-river'), reference('railway-truss')]) {
      const [at] = landings(bridge, 'extreme', 1);
      expect(at).toBeGreaterThanOrEqual(1.575);
      expect(at).toBeLessThanOrEqual(1.605);
    }
  }, 30000);
});

describe('AC-S9-06: a rock-fall run can be replayed', () => {
  it.each(STRENGTHS)('AC-S9-06: %s frames carry the rocks while they are drawn, over still ground', (strength) => {
    const { out } = frames(original(), strength, 7, 1, 360);
    for (let i = 1; i < out.length; i++) {
      const event = out[i].event!;
      expect(event.offset).toEqual({ x: 0, y: 0 });
      expect(event.acceleration).toEqual({ x: 0, y: 0 });
      const r = rocksOf(out[i]);
      if (i >= 331) {
        expect(r, `frame ${i}: the visit is over`).toBeUndefined();
        continue;
      }
      if (i > 186) continue; // after the last landing, when to stop drawing is the build's business
      expect(r, `frame ${i}`).toBeDefined();
      expect(r!.since).toBeCloseTo(i / 60, 8);
      expect(r!.aim).toBe(7);
      expect(r!.meteor).toBe(strength === 'extreme');
      expect(r!.bodies).toHaveLength(strength === 'extreme' ? 1 : 3);
      for (const b of r!.bodies) {
        for (const v of [b.x, b.y, b.spin]) expect(Number.isFinite(v)).toBe(true);
        expect(b.hit === null || b.hit >= 0).toBe(true);
      }
    }
    const early = rocksOf(out[30])!.bodies[0];
    const later = rocksOf(out[60])!.bodies[0];
    expect(early.hit).toBeNull();
    expect([later.x, later.y]).not.toEqual([early.x, early.y]);
    expect(rocksOf(out[120])!.bodies[0].hit, 'seconds since it touched').toBeGreaterThan(0);
  }, 20000);

  it('AC-S9-06: a frame keeps its own copy, so later steps do not move its rocks', () => {
    const events = createEvents(rocksPlan('severe'));
    const sim = createSimulation(SITE, starter(), { events });
    stepFrames(sim, 30);
    const frame = frameOf(sim);
    expect(rocksOf(frame)).toBeDefined();
    const was = JSON.stringify(rocksOf(frame));
    stepFrames(sim, 90);
    expect(JSON.stringify(rocksOf(frame))).toBe(was);
  });

  it('AC-S9-06: the same run gives the same rocks, frame for frame', () => {
    const run = () => frames(original(), 'severe', 7, 1, 240).out.map(rocksOf);
    const first = run();
    expect(first[60]).toBeDefined();
    expect(run()).toEqual(first);
  }, 20000);

  it('AC-S9-06: the first break keeps its cause and its rocks, however old', () => {
    const events = createEvents(rocksPlan('severe'));
    events.traffic.repeat = true;
    const sim = createSimulation(SITE, starter(), { events });
    const history = new EventHistory(sim);
    for (let i = 0; i < 1500; i++) {
      sim.step();
      history.capture();
    }
    const cause = { kind: 'rock', strength: 'severe', acting: true };
    expect(history.firstBreak?.cause).toEqual(cause);
    expect(sim.result().failure?.event).toEqual(cause);
    const frame = history.firstBreak!.frame;
    expect(frame.time, 'the first rock broke it').toBeCloseTo(1.35, 1);
    expect(rocksOf(frame)).toMatchObject({ aim: 7, meteor: false, since: expect.closeTo(frame.time, 8) });
    expect(rocksOf(frame)!.bodies).toHaveLength(3);
    expect(history.frames[0]).toEqual(frame);
  }, 20000);

  it('AC-S9-06: quake, monster and ordinary frames have no rocks key, nor frames once a quake takes over', () => {
    const rockRun = frames(original(), 'strong', 7, 1, 30);
    expect(rocksOf(rockRun.out[30]), 'fixture check: rock fall records them').toBeDefined();
    for (const p of [plan('severe'), visit('severe')]) {
      const sim = createSimulation(SITE, starter(), { events: createEvents(p) });
      for (let i = 0; i < 200; i++) {
        sim.step();
        expect(frameOf(sim).event).not.toHaveProperty('rocks');
      }
    }
    const events = createEvents(rocksPlan('strong'));
    const sim = createSimulation(SITE, starter(), { events });
    stepFrames(sim, 30);
    events.command({ type: 'shake', strength: 'strong' });
    stepFrames(sim, 30);
    expect(frameOf(sim).event).not.toHaveProperty('rocks');
    expect(createSimulation(SITE, starter()).eventMoment).toBeUndefined();
  }, 20000);
});
