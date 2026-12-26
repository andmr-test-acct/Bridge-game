// AC-S3-08: replay runs no simulation, so an event run's frames record the ground, and a long session keeps the last
// 20 s and the first break.
import { describe, expect, it } from 'vitest';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { EventHistory } from '../../../src/replay/event-history';
import { frameOf, type ReplayFrame } from '../../../src/replay/frame';
import { firstCrossing, hangingWeight, NEVER, plan, SITE, starter } from './support';

function record(sim: Simulation, frames: number) {
  const history = new EventHistory(sim);
  let broke: ReplayFrame | null = null;
  for (let f = 0; f < frames; f++) {
    sim.step();
    history.capture();
    if (!broke && sim.breaks.length) broke = frameOf(sim);
  }
  return { history, broke };
}
const indices = (h: EventHistory) => h.frames.map((f) => f.index);
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const weight = (ramp: number, startFrame = 0) => new Simulation(hangingWeight(ramp), { events: createEvents(plan('severe', { startFrame })) });

describe('AC-S3-08', () => {
  it('AC-S3-08: each frame of an event run records the ground offset, its acceleration and whether it is acting', () => {
    const sim = createSimulation(SITE, starter(), { events: createEvents(plan('strong', { startFrame: 60 })) });
    const frames: ReplayFrame[] = [];
    for (let f = 0; f < 1500; f++) {
      sim.step();
      frames.push(frameOf(sim));
    }
    const before = frames.filter((f) => f.index <= 60);
    expect(before.some((f) => f.event?.acting), 'nothing moves before the start frame').toBe(false);
    const acting = frames.filter((f) => f.event?.acting);
    expect(acting.length, 'frames while the ground shakes').toBeGreaterThan(120);
    for (const f of acting) for (const v of [f.event!.offset.x, f.event!.offset.y, f.event!.acceleration.x, f.event!.acceleration.y]) expect(Number.isFinite(v)).toBe(true);
    const moving = (of: (f: ReplayFrame) => { x: number; y: number }) => acting.filter((f) => Math.abs(of(f).x) + Math.abs(of(f).y) > 0).length;
    expect(moving((f) => f.event!.offset)).toBeGreaterThan(acting.length / 2);
    expect(moving((f) => f.event!.acceleration)).toBeGreaterThan(acting.length / 2);
    expect(frames.at(-1)!.event?.acting ?? false, 'the shake stops').toBe(false);
  });

  it('AC-S3-08: an ordinary run’s frames have no event key', () => {
    const { level, design } = firstCrossing();
    const sim = createSimulation(level, design);
    for (let f = 0; f < 120; f++) {
      sim.step();
      expect(Object.keys(frameOf(sim))).not.toContain('event');
    }
  });

  it('AC-S3-08: a short run keeps every frame, from frame 0', () => {
    const { history } = record(weight(1000), 300);
    expect(indices(history)).toEqual(range(0, 300));
    expect(history.firstBreak).toBeNull();
  });

  it('AC-S3-08: a long session keeps the last 1,200 frames, oldest first out', () => {
    const { history, broke } = record(weight(1000, NEVER), 1500);
    expect(broke, 'fixture check: nothing broke').toBeNull();
    expect(indices(history)).toEqual(range(301, 1500));
  });

  it('AC-S3-08: the first break’s frame, with its forces and cause, is kept whatever its age', () => {
    const { history, broke } = record(weight(2), 2400);
    expect(broke, 'fixture check: it snapped early').not.toBeNull();
    expect(broke!.index).toBeLessThan(180);
    expect(indices(history)).toEqual([broke!.index, ...range(1201, 2400)]);
    expect(history.firstBreak?.frame).toEqual(broke);
    expect(history.frames[0]).toEqual(broke);
    expect(history.firstBreak?.cause).toEqual({ kind: 'quake', strength: 'severe', acting: true });
  });

  it('AC-S3-08: a first break still inside the last 1,200 frames is kept once', () => {
    const { history, broke } = record(weight(2), 600);
    expect(broke, 'fixture check: it snapped').not.toBeNull();
    expect(indices(history)).toEqual(range(0, 600));
    expect(history.firstBreak?.frame.index).toBe(broke!.index);
  });
});

// Revised 2026-12-26 (S5: optional monster fields; the user agreed)
it('AC-S3-08: only a visit adds monster replay data', () => {
  const sim = weight(10);
  const p = { ...plan('strong'), kind: 'monster', aim: 7 } as unknown as ReturnType<typeof plan>;
  const visit = new Simulation(hangingWeight(10), { events: createEvents(p) });
  expect(record(sim, 1).history.frames[1].event).not.toHaveProperty('monster');
  expect(record(visit, 1).history.frames[1].event).toMatchObject({ monster: { aim: 7, look: 'rumble' } });
});
