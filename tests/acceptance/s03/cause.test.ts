// AC-S3-05: in a run with events, a failure (and the result) says it was a disaster, and whether the ground was shaking
// at that moment; loadCase still says where the vehicle was. Static analysis never sees events.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { emptyDesign } from '../../../src/core/design';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { VEHICLES } from '../../../src/core/vehicles';
import { REPO_ROOT } from '../../support/repo';
import { eventRun, hangingWeight, NEVER, plan, SITE, starter, stepFrames } from './support';

const snapped = (ramp: number, startFrame: number) => {
  const sim = new Simulation(hangingWeight(ramp), { events: createEvents(plan('severe', { startFrame })) });
  for (let f = 0; f < 60 * 40 && !sim.breaks.length; f++) sim.step();
  return sim;
};

describe('AC-S3-05', () => {
  it('AC-S3-05: a piece that breaks while the ground shakes carries the cause, acting', () => {
    const sim = snapped(2, 0);
    const r = sim.result();
    expect(r.failure?.memberId, 'fixture check: it snapped').toBe('M1');
    expect(r.failure!.time, 'fixture check: during the shake').toBeLessThan(3);
    expect(r.failure!.event).toEqual({ kind: 'quake', strength: 'severe', acting: true });
    expect(r.failure!.loadCase).toBe('self-weight');
  });

  it('AC-S3-05: a piece that gives way long after the shake stopped has acting false', () => {
    const sim = snapped(40, 0);
    expect(sim.result().failure?.memberId, 'fixture check: it snapped').toBe('M1');
    expect(sim.result().failure!.time, 'fixture check: long after the shake').toBeGreaterThan(15);
    expect(sim.result().failure!.event).toEqual({ kind: 'quake', strength: 'severe', acting: false });
  });

  it('AC-S3-05: a quake break keeps loadCase and the vehicle position truthful', () => {
    const { sim } = eventRun(SITE, starter(), plan('severe'), { repeat: true });
    for (let f = 0; f < 900 && !sim.breaks.length; f++) sim.step();
    const failure = sim.result().failure;
    expect(failure, 'fixture check: the starter breaks at Severe').not.toBeNull();
    expect(failure!.event).toEqual({ kind: 'quake', strength: 'severe', acting: true });
    // Independent check of where the car was: its wheels over the road from x = 0 to x = 12, at that moment.
    const onRoad = sim.vehicles.some((v) => v.wheels.some((w) => w.x > 0 && w.x < 12));
    expect(failure!.loadCase).toBe(onRoad ? 'vehicle' : 'self-weight');
    const front = Math.max(...sim.vehicles[0].wheels.map((w) => w.x));
    expect(failure!.vehicleXRatio).toBeCloseTo(Math.min(1, Math.max(0, front / 12)), 1);
  });

  it.each<[string, number, number, boolean]>([
    ['a fall while the ground shakes', 0, 3, true],
    ['a fall long after the shake stopped', 0, 0.05, false],
  ])('AC-S3-05: the result carries the cause when nothing broke: %s', (_name, startFrame, speed, acting) => {
    const events = createEvents(plan('strong', { startFrame }));
    const sim = createSimulation(SITE, emptyDesign(), { events, vehicles: [{ vehicle: VEHICLES.car, speed }], stallSeconds: 1000, timeLimit: 100 });
    const r = sim.runUntilDone(100);
    expect(r.reason, 'fixture check: it fell').toBe('vehicle_fell');
    expect(r.failure, 'fixture check: nothing broke').toBeNull();
    if (!acting) expect(r.duration, 'fixture check: long after').toBeGreaterThan(15);
    expect(r.event).toEqual({ kind: 'quake', strength: 'strong', acting });
  });

  it.each<[number, boolean]>([
    [1, true],
    [30, false],
  ])('AC-S3-05: a run that times out after %i s with nothing broken says whether the ground was still shaking', (timeLimit, acting) => {
    const { sim } = eventRun(SITE, starter(), plan('strong'), { vehicles: [], timeLimit });
    const r = sim.runUntilDone(timeLimit + 1);
    expect(r.reason, 'fixture check: timed out').toBe('timeout');
    expect(r.broken, 'fixture check: nothing broke').toEqual([]);
    expect(r.event).toEqual({ kind: 'quake', strength: 'strong', acting });
  });

  // Revised 2026-12-26 (`before`: the shaking hadn't begun; found in the PR A build; the user agreed)
  it('AC-S3-05: with events that have not started, a failure is not acting, and says the shaking had not begun', () => {
    const sim = snapped(2, NEVER);
    stepFrames(sim, 1);
    expect(sim.result().failure?.event).toEqual({ kind: 'quake', strength: 'severe', acting: false, before: true });
  });

  it('AC-S3-05: static analysis is never given events', () => {
    const dir = path.join(REPO_ROOT, 'src/physics/static');
    for (const file of fs.readdirSync(dir)) expect(fs.readFileSync(path.join(dir, file), 'utf8'), file).not.toMatch(/event-plan|SimEvents|events\/engine/);
  });
});

// Revised 2026-12-26 (S5: latest call determines cause; the user agreed)
it('AC-S3-05: a thump replaces the planned quake for 5.5 seconds', () => {
  const e = createEvents(plan('strong'));
  e.beginFrame(0);
  e.command({ type: 'thump', aim: 7, strength: 'severe' } as unknown as Parameters<typeof e.command>[0]);
  e.beginFrame(60);
  expect(e.cause(6.49)).toEqual({ kind: 'monster', strength: 'severe', acting: true });
  expect(e.cause(6.5)).toMatchObject({ kind: 'monster', acting: false });
});
