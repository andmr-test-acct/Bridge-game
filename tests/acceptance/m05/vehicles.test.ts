// M5 acceptance: vehicles, outcomes and the SimResult.
//
// Contract (in addition to core.test.ts):
//   Vehicles: each starts with its front axle 1 m before the deck (deck = road members; start = min x,
//   end = max x), drives right at `speed` (default 3 m/s), and finishes when its rearmost wheel is 1 m past
//   the deck end. Approach roads continue level from each deck end. A vehicle has fallen when it leaves the road
//   (see leaving-the-road.test.ts, AC-M5-23). It cannot climb road steeper than 25% (it stops). Convoy vehicles
//   start 3 m apart. Wheels only touch road members.
//   Outcome: win when every vehicle has finished; lose on the first fall ('vehicle_fell'), when a vehicle's
//   front axle has not advanced 0.1 m in `stallSeconds` ('stalled'), or at `timeLimit` ('timeout').
//   SimResult = {
//     outcome: 'win' | 'lose'; reason: 'reached_goal' | 'vehicle_fell' | 'stalled' | 'timeout';
//     duration: number;                                      simulated seconds until the outcome
//     peakUtilisation: Record<memberId, number>;             every member
//     maxDeflection: number;                                 largest downward displacement of a deck joint (m)
//     broken: { member?: string; anchor?: string; time: number; mode: FailureMode }[];   in time order
//     failure: null | {                                      the first entry of `broken`, in detail (REQUIREMENTS §9.1)
//       memberId: string | null; anchorId: string | null; material: MaterialId | null;
//       mode: 'tension' | 'compression' | 'buckling' | 'anchor_pullout' | 'mechanism';
//       force: number; capacity: number; utilisation: number;
//       vehicleXRatio: number | null;                        front axle position across the deck, 0..1
//       neighbourForces: { memberId: string; force: number }[];   members sharing a joint with the failed one
//       loadCase: 'self-weight' | 'vehicle'; time: number;
//     };
//   }
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { VEHICLES } from '../../../src/core/vehicles';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import type { TrussModel } from '../../../src/physics/static/solver';
import { REPO_ROOT } from '../../support/repo';
import { loadTruss } from '../../support/trusses';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const flatDeck = (): TrussModel => loadTruss('flat-deck').model;

describe('AC-M5-09: driving across', () => {
  it('AC-M5-09: on a fully supported flat deck the car crosses at its set speed (±5%) and wins', () => {
    const speed = 4;
    const sim = new Simulation(flatDeck(), { vehicles: [{ vehicle: VEHICLES.car, speed }] });
    let tStart: number | null = null;
    let tEnd: number | null = null;
    while (!sim.outcome && sim.time < 30) {
      sim.step();
      const x = sim.vehicles[0].frontX;
      if (tStart === null && x >= 0) tStart = sim.time;
      if (tEnd === null && x >= 8) tEnd = sim.time;
    }
    expect(tStart).not.toBeNull();
    expect(tEnd).not.toBeNull();
    const measured = 8 / (tEnd! - tStart!);
    expect(Math.abs(measured - speed) / speed, `measured ${measured.toFixed(2)} m/s`).toBeLessThanOrEqual(0.05);
    expect(sim.outcome).toEqual({ outcome: 'win', reason: 'reached_goal' });
  });
});

describe('AC-M5-10: wheels only touch road', () => {
  it('AC-M5-10: a car on a stretch of wood "deck" falls through and loses', () => {
    // Road at both ends (so the deck spans x = 0..8), wood in the middle (x = 2..6).
    const model = flatDeck();
    const mixed = { ...model, members: model.members.map((m) => (m.id === 'd2' || m.id === 'd3' ? { ...m, material: 'wood' as const } : m)) };
    const sim = new Simulation(mixed, { vehicles: [{ vehicle: VEHICLES.car }] });
    const result = sim.runUntilDone(30);
    expect(result).toMatchObject({ outcome: 'lose', reason: 'vehicle_fell' });
    expect(sim.vehicles[0].fallen).toBe(true);
    // It fell where the wood is, not before.
    expect(sim.vehicles[0].frontX).toBeGreaterThan(2);
  });
});

describe('AC-M5-11: stalling and timing out', () => {
  it('AC-M5-11: a vehicle that cannot climb stalls after N seconds', () => {
    // A 45° road ramp: far steeper than 25%.
    const ramp: TrussModel = {
      nodes: [
        { id: 'R0', x: 0, y: 0 },
        { id: 'R1', x: 1, y: 1 },
        { id: 'R2', x: 2, y: 2 },
      ],
      members: [
        { id: 'a', a: 'R0', b: 'R1', material: 'road' },
        { id: 'b', a: 'R1', b: 'R2', material: 'road' },
      ],
      supports: ['R0', 'R1', 'R2'].map((node) => ({ node, x: true, y: true })),
      loads: [],
    };
    const result = new Simulation(ramp, { vehicles: [{ vehicle: VEHICLES.car }], stallSeconds: 2 }).runUntilDone(30);
    expect(result).toMatchObject({ outcome: 'lose', reason: 'stalled' });
    expect(result.duration).toBeGreaterThanOrEqual(2);
    expect(result.duration).toBeLessThan(10);
  });

  it('AC-M5-11: going past the time limit is a timeout', () => {
    const result = new Simulation(flatDeck(), { vehicles: [{ vehicle: VEHICLES.car, speed: 1 }], timeLimit: 2 }).runUntilDone(30);
    expect(result).toMatchObject({ outcome: 'lose', reason: 'timeout' });
    expect(result.duration).toBeCloseTo(2, 1);
  });
});

describe('AC-M5-12: convoys', () => {
  it('AC-M5-12: a convoy wins only once both vehicles reach the goal', () => {
    const sim = new Simulation(flatDeck(), { vehicles: [{ vehicle: VEHICLES.car }, { vehicle: VEHICLES.car }] });
    let firstFinishedAt: number | null = null;
    while (!sim.outcome && sim.time < 60) {
      sim.step();
      if (firstFinishedAt === null && sim.vehicles[0].finished) {
        firstFinishedAt = sim.time;
        expect(sim.vehicles[1].finished).toBe(false);
        expect(sim.outcome).toBeNull();
      }
    }
    expect(firstFinishedAt).not.toBeNull();
    expect(sim.outcome).toEqual({ outcome: 'win', reason: 'reached_goal' });
    expect(sim.time).toBeGreaterThan(firstFinishedAt!);
  });

  it('AC-M5-12: if either vehicle falls, the convoy loses', () => {
    const gappy = { ...flatDeck(), members: flatDeck().members.filter((m) => m.id !== 'd3') }; // gap between x = 4 and 6
    const result = new Simulation(gappy, { vehicles: [{ vehicle: VEHICLES.car }, { vehicle: VEHICLES.car }] }).runUntilDone(60);
    expect(result).toMatchObject({ outcome: 'lose', reason: 'vehicle_fell' });
  });

  it('AC-M5-12: when the first truck is left hanging off the edge, the second stops behind it, not inside it (play-test, 2026-12-24)', () => {
    const noDeck = { ...flatDeck(), members: [] };
    const sim = new Simulation(noDeck, { vehicles: [{ vehicle: VEHICLES.truck }, { vehicle: VEHICLES.truck }] });
    while (!sim.outcome && sim.time < 20) sim.step();
    for (let i = 0; i < 120; i++) sim.step(); // the 2 s a lost run goes on for
    const [first, second] = sim.vehicles;
    expect(first.state, 'fixture check: the first truck hangs off the edge').toBe('hanging');
    const gap = Math.min(...first.wheels.map((w) => w.x)) - Math.max(...second.wheels.map((w) => w.x));
    expect(gap, 'the convoy gap').toBeGreaterThan(2.9);
  });
});

describe('AC-M5-13: the SimResult', () => {
  const level = parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles: ['truck'] });
  const wood: Design = parseDesign(read('designs/balance-warren.json'), { anchorIds: ['A1', 'A2'] });

  it('AC-M5-13: a failing run (wood truss, truck) reports outcome, timing, peaks, deflection, breaks and the first failure in detail', () => {
    const result = createSimulation(level, wood).runUntilDone(60);
    expect(result.outcome).toBe('lose');
    expect(['vehicle_fell', 'stalled']).toContain(result.reason);
    expect(result.duration).toBeGreaterThan(0);
    expect(Object.keys(result.peakUtilisation).sort()).toEqual(wood.members.map((m) => m.id).sort());
    for (const u of Object.values(result.peakUtilisation)) expect(u).toBeGreaterThanOrEqual(0);
    expect(result.maxDeflection).toBeGreaterThan(0);

    expect(result.broken.length).toBeGreaterThan(0);
    for (let i = 1; i < result.broken.length; i++) expect(result.broken[i].time).toBeGreaterThanOrEqual(result.broken[i - 1].time);

    const f = result.failure!;
    const first = result.broken[0];
    expect(f.memberId).toBe(first.member);
    expect(f.mode).toBe(first.mode);
    expect(f.time).toBe(first.time);
    expect(['tension', 'compression', 'buckling']).toContain(f.mode);
    expect(f.material).toBe(wood.members.find((m) => m.id === f.memberId)!.material);
    expect(f.anchorId).toBeNull();
    expect(f.capacity).toBeGreaterThan(0);
    expect(f.utilisation).toBeGreaterThan(1);
    expect(Math.abs(f.force)).toBeCloseTo(f.utilisation * f.capacity, 6);
    expect(f.vehicleXRatio).toBeGreaterThanOrEqual(0);
    expect(f.vehicleXRatio).toBeLessThanOrEqual(1);
    expect(f.loadCase).toBe('vehicle');
    const failed = wood.members.find((m) => m.id === f.memberId)!;
    const neighbours = wood.members.filter((m) => m.id !== failed.id && [m.a, m.b].some((j) => j === failed.a || j === failed.b)).map((m) => m.id).sort();
    expect(f.neighbourForces.map((n) => n.memberId).sort()).toEqual(neighbours);
    expect(result.peakUtilisation[f.memberId!]).toBeGreaterThanOrEqual(f.utilisation - 1e-9);
  });

  it('AC-M5-13: a successful run has no failure', () => {
    const steel = { ...wood, members: wood.members.map((m) => (m.material === 'wood' ? { ...m, material: 'steel' as const } : m)) };
    const result = createSimulation({ ...level, vehicles: ['car'] }, steel).runUntilDone(60);
    expect(result).toMatchObject({ outcome: 'win', reason: 'reached_goal', broken: [], failure: null });
    expect(Math.max(...Object.values(result.peakUtilisation))).toBeGreaterThan(0);
  });
});
