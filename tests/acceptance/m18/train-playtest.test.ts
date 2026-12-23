// M18b2 play-test changes (AC-M18-58 to 60, 2026-12-23, the user's play-test), logic half. The drawn half is train-playtest.spec.ts.
//   58: the opening view frames only the locomotive's start, not all 30 m of train.
//   59: src/render/scene-of-interest.ts `drawnBanks(level)` gives the banks as drawn: for a train they go on past both ends.
//   60: the engine is lower than it was (2.6 m) and the carriages' ends are the same distance apart, so one coupling fits both gaps.
import { describe, expect, it } from 'vitest';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../src/core/level';
import { CONVOY_GAP, VEHICLES, combinedVehicle, wheelbase } from '../../../src/core/vehicles';
import { LEVELS } from '../../../src/levels';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { drawnBanks, sceneOfInterest } from '../../../src/render/scene-of-interest';
import { VEHICLE_LOOKS } from '../../../src/render/vehicle-looks';
import { railwayTruss, TRAIN, trussReference } from './support/m18b2';

const xs = (banks: { polygon: { x: number }[] }[]) => banks.flatMap((b) => b.polygon.map((p) => p.x));
const sandboxTrain = () => ({ ...DEFAULT_LEVEL, vehicles: TRAIN }) as LevelSpec;

describe('AC-M18-58: the opening view', () => {
  it('AC-M18-58: the Railway truss frames the locomotive’s start (front axle 1 m before the road, 8 m long), not the wagons’', () => {
    const b = sceneOfInterest(railwayTruss());
    expect([b.minX, b.maxX]).toEqual([-10, 26]);
  });

  it('AC-M18-58: (guard) every main level still frames all its vehicles’ start', () => {
    for (const l of LEVELS) {
      const all = combinedVehicle((l.vehicles ?? ['car']).map((id) => VEHICLES[id]));
      expect(sceneOfInterest(l).minX, l.id).toBeLessThanOrEqual(l.road!.start.x - 1 - wheelbase(all) - 1);
    }
  });
});

describe('AC-M18-59: the land under a train', () => {
  it('AC-M18-59: on the Railway truss the banks as drawn reach past where the train starts and where it stops, by at least 10 m', () => {
    const level = railwayTruss();
    const sim = createSimulation(level, trussReference(level));
    const wheels = () => sim.vehicles.flatMap((v) => v.wheels.map((w) => w.x));
    const start = Math.min(...wheels());
    sim.runUntilDone(70);
    const end = Math.max(...wheels());
    const drawn = xs(drawnBanks(level));
    expect(Math.min(...drawn)).toBeLessThanOrEqual(start - 10);
    expect(Math.max(...drawn)).toBeGreaterThanOrEqual(end + 10);
  });

  it('AC-M18-59: the sandbox with the train too; the faces at the gap don’t move', () => {
    const drawn = xs(drawnBanks(sandboxTrain()));
    expect(Math.min(...drawn)).toBeLessThanOrEqual(-42);
    expect(Math.max(...drawn)).toBeGreaterThanOrEqual(54);
    expect(drawn).toEqual(expect.arrayContaining([0, 12]));
  });

  it('AC-M18-59: (guard) without a train the banks are the level’s own, and the level file’s are unchanged', () => {
    for (const l of [...LEVELS, DEFAULT_LEVEL]) expect(drawnBanks(l), l.id).toBe(l.terrain.banks);
    expect([Math.min(...xs(railwayTruss().terrain.banks)), Math.max(...xs(railwayTruss().terrain.banks))]).toEqual([-6, 30]);
  });
});

describe('AC-M18-60: the engine and the couplings', () => {
  /** The bare gap between one carriage's body and the next one's (m). */
  const gap = (ahead: 'locomotive' | 'wagon') => {
    const a = VEHICLE_LOOKS[ahead];
    return CONVOY_GAP - (a.lengthM - a.frontOverhangM - wheelbase(VEHICLES[ahead])) - VEHICLE_LOOKS.wagon.frontOverhangM;
  };
  it('AC-M18-60: the locomotive is at most 2.4 m tall (was 2.6), and both gaps are the same, at most 1.6 m', () => {
    expect(VEHICLE_LOOKS.locomotive.heightM).toBeLessThanOrEqual(2.4);
    expect(gap('locomotive')).toBeCloseTo(gap('wagon'), 9);
    expect(gap('wagon')).toBeLessThanOrEqual(1.6 + 1e-9);
  });
});
