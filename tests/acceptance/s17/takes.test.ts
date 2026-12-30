// S17 PR A (AC-S17-03, picking up): which vehicles the tornado takes, when, and what happens to their weight and to the traffic.
// Times are the criteria's "Probed 2026-12-30" notes. Contract: fixtures.ts.
import { describe, expect, it } from 'vitest';
import { VEHICLES } from '../../../src/core/vehicles';
import { createSimulation, Simulation, type SimModel } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { call, CAR, level, newRun, play, press, quietEvents, seconds, starter, tornadoCall, tornadoModule, tornadoPlan, withVehicle, type TornadoRun } from './fixtures';

/** Every frame of one call: the vehicles' states and wheels. */
function recorded(run: TornadoRun) {
  const frames = [run.sim.vehicles];
  while (!run.ending && run.frame < 2000) {
    run.step();
    frames.push(run.sim.vehicles);
  }
  return frames;
}
const middle = (wheels: { x: number }[]) => (wheels[0].x + wheels.at(-1)!.x) / 2;

describe('AC-S17-03: picked up', () => {
  // Revised 2026-12-30 (the user): the built engine cuts the road at 4.12 s, not the throwaway's 4.08 s.
  it('AC-S17-03: on the starter at Severe the car is picked up at 3.18 s, before the road comes off its bank at 4.12 s', () => {
    const run = press(newRun(starter()), 'severe');
    expect(run.taken.map((t) => t.vehicle)).toEqual([0]);
    expect(Math.abs(seconds(run.taken[0].frame) - 3.18)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(seconds(run.cutAt!) - 4.12)).toBeLessThanOrEqual(0.03);
  }, 30000);

  it.each(['severe', 'extreme'] as const)('AC-S17-03: at %s it is within 2.2 m of the funnel, over the road, between 1.5 and 7 s', async (strength) => {
    const { funnelX } = await tornadoModule();
    const run = call(newRun(level('heavy-river'), withVehicle('truck')), strength);
    const frames = recorded(run);
    expect(run.taken).toHaveLength(1);
    const [{ frame, x, y }] = run.taken;
    const { start, end } = run.span;
    expect(frames[frame][0].state).toBe('taken');
    expect(frames[frame - 1][0].state).toBe('driving');
    expect(frames[frame][0]).toMatchObject({ finished: false, fallen: false });
    const at = middle(frames[frame][0].wheels);
    expect(at).toBeGreaterThan(start.x);
    expect(at).toBeLessThan(end.x);
    expect(Math.abs(funnelX(seconds(frame), start.x, end.x) - at)).toBeLessThanOrEqual(2.2 + 0.05);
    expect(Math.abs(funnelX(seconds(frame - 1), start.x, end.x) - middle(frames[frame - 1][0].wheels)), 'not before it was in reach').toBeGreaterThan(2.2 - 0.05);
    expect(seconds(frame)).toBeGreaterThanOrEqual(1.5);
    expect(seconds(frame)).toBeLessThanOrEqual(7);
    expect(Math.hypot(x - at, y - frames[frame][0].wheels[0].y), 'the pose it had then').toBeLessThan(2);
    // It never moves again.
    expect(frames.at(-1)![0]).toEqual(frames[frame][0]);
  }, 30000);

  it('AC-S17-03: its weight stays where it was picked up and fades to nothing over 0.5 s', () => {
    // A road pinned at every joint: it cannot move, so the car's weight is exactly what the supports gain over an empty run.
    const xs = [0, 4, 8, 12];
    const model: SimModel = {
      nodes: xs.map((x, i) => ({ id: `N${i}`, x, y: 0 })),
      members: xs.slice(1).map((_, i) => ({ id: `M${i}`, a: `N${i}`, b: `N${i + 1}`, material: 'road' })),
      supports: xs.map((_, i) => ({ node: `N${i}`, x: true, y: true, type: 'rock' })),
      loads: [],
    };
    const sim = (vehicles: boolean) => new Simulation(model, {
      events: createEvents(tornadoPlan('severe')), vehicles: vehicles ? [{ vehicle: VEHICLES.car }] : [], road: { start: { x: 0, y: 0 }, end: { x: 12, y: 0 } },
    });
    const full = sim(true);
    const empty = sim(false);
    const rows: number[][] = [];
    let taken = -1;
    for (let f = 1; f <= 420; f++) {
      full.step();
      empty.step();
      rows[f] = model.supports.map((s) => full.reaction(s.node).fy - empty.reaction(s.node).fy);
      if (taken < 0 && (full.vehicles[0].state as string) === 'taken') taken = f;
    }
    expect(taken, 'fixture check: the car is taken').toBeGreaterThan(90);
    const weight = (VEHICLES.car.mass * 9.81) / 1000;
    const total = (f: number) => rows[f].reduce((a, b) => a + b, 0);
    expect(total(taken - 1), 'fixture check: it was all on the road').toBeCloseTo(weight, 1);
    expect(total(taken + 15) / weight, 'half way').toBeGreaterThan(0.4);
    expect(total(taken + 15) / weight).toBeLessThan(0.6);
    // The same places, half as much.
    rows[taken + 15].forEach((v, i) => expect(Math.abs(v - rows[taken - 1][i] / 2), `support ${i}`).toBeLessThan(weight * 0.08));
    for (const f of [taken + 31, taken + 60, 420]) expect(Math.abs(total(f)), `frame ${f}`).toBeLessThan(1e-6);
  });

  it.each([['severe', 'heavy-truck'], ['severe', 'monster-truck'], ['extreme', 'train'], ['strong', 'car']] as const)(
    'AC-S17-03: %s leaves the %s, which drives on under the funnel', (strength, vehicle) => {
      const run = press(newRun(level('railway-truss'), withVehicle(vehicle)), strength);
      expect(run.taken).toEqual([]);
      expect(run.sim.vehicles.every((v) => v.finished || v.state === 'driving')).toBe(true);
      expect(run.sim.vehicles.some((v) => v.finished), 'fixture check: it crossed').toBe(true);
    }, 30000);

  it('AC-S17-03: each truck of a convoy is judged on its own, and the one behind drives on', () => {
    const run = call(newRun(level('heavy-river'), withVehicle('truck-convoy')), 'severe');
    const frames = recorded(run);
    expect(run.taken.map((t) => t.vehicle).sort()).toEqual([0, 1]);
    const [first, second] = [...run.taken].sort((a, b) => a.frame - b.frame);
    expect(second.frame).toBeGreaterThan(first.frame);
    for (let f = first.frame + 1; f < second.frame; f++) {
      const moved = frames[f][second.vehicle].wheels[0].x - frames[f - 1][second.vehicle].wheels[0].x;
      expect(moved, `frame ${f}`).toBeCloseTo(3 / 60, 6);
    }
  }, 30000);
});

describe('AC-S17-03: the traffic', () => {
  it('AC-S17-03: once one is taken no new vehicles set off, until the next call of any disaster', () => {
    const b = level('heavy-river');
    const events = quietEvents();
    events.traffic.repeat = true;
    // Revised 2026-12-30: Heavy river defaults to the heavy truck, which Severe cannot pick up; choose the car.
    const sim = createSimulation(b.level, b.design, { events, vehicles: [{ vehicle: VEHICLES.car }] });
    events.command(tornadoCall('severe'));
    for (let i = 0; i < 2400; i++) sim.step();
    expect(sim.vehicles.map((v) => v.state)).toEqual(['taken']);
    events.command({ type: 'shake', strength: 'strong' });
    for (let i = 0; i < 30; i++) sim.step();
    expect(sim.vehicles.map((v) => v.state)).toEqual(['driving']);
    expect(sim.vehicles[0].frontX, 'from the left again').toBeLessThan(1);
  }, 30000);

  it('AC-S17-03: a new call empties taken and puts the next car on the bridge as it stands', () => {
    const run = press(newRun(level('heavy-river'), CAR), 'severe');
    expect(run.taken).toHaveLength(1);
    call(run, 'severe');
    expect(run.taken).toEqual([]);
    play(run);
    expect(run.taken).toHaveLength(1);
  }, 30000);
});

// Probed 2026-12-30.
describe('AC-S17-03: Strong, Severe, Severe, Extreme, Extreme in a row', () => {
  const rows = [['car', [0, 1, 1, 1, 1]], ['truck-convoy', [0, 2, 2, 2, 2]], ['heavy-truck', [0, 0, 0, 1, 1]]] as const;
  for (const id of ['heavy-river', 'railway-truss', 'steel-arch']) {
    it.each(rows)(`AC-S17-03: ${id} holds them all with the %s`, (vehicle, takes) => {
      const run = newRun(level(id), withVehicle(vehicle));
      const got = (['strong', 'severe', 'severe', 'extreme', 'extreme'] as const).map((s) => press(run, s).taken.length);
      expect(run.tally).toMatchObject({ broken: 0, loose: 0 });
      expect(got).toEqual(takes);
    }, 60000);
  }
});
