// M18b2 acceptance: the train (AC-M18-22) and "the train" in what you read (AC-M18-23). Logic only.
//
// Contract (docs/acceptance/M18-real-bridges.md, "M18b2", Conventions):
//   src/core/vehicles.ts gains VEHICLES.locomotive and .wagon (VEHICLE_IDS appends them), ROAD_VEHICLE_IDS = car, truck, heavy-truck,
//   and the choice 'train' = locomotive, wagon, wagon. combinedVehicle of a locomotive followed by wagons is id 'train', name 'Train'.
//   Wherever the game names a locomotive or a wagon in running text, it says "the train". Axle labels keep the carriage.
//   The level is src/levels/world/railway-truss.json (the draft tests/fixtures/m18/railway-truss-draft.json with its words).
// Times are targets "(target)" in the criterion: the best of three runs. The browser half of the fingerprint is the world
// determinism spec (tests/determinism/determinism-world.spec.ts), which takes the Railway truss from the same files.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as vehicles from '../../../src/core/vehicles';
import { Game } from '../../../src/game';
import { diagnose } from '../../../src/learning/diagnosis';
import { LEVELS } from '../../../src/levels';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign, deckFromDesign, levelVehicle } from '../../../src/physics/static/analyse';
import { vehicleTravel, vehicleWheels } from '../../../src/physics/static/vehicle-loads';
import { checkReference } from '../../../src/validation/robustness';
import { playOut } from '../../support/diagnosis';
import { hashRunOn } from '../../support/m18-determinism';
import { REPO_ROOT } from '../../support/repo';
import { designIn } from './support/m18-stone';
import { costOf } from '../../support/validation';
import { railwayTruss, roadOnly, shortRoad, TRAIN, trussReference, trussWrong, twoMetreBox } from './support/m18b2';

type V = import('../../../src/core/vehicles').Vehicle;
const all = () => vehicles.VEHICLES as unknown as Record<string, V>;
const api = vehicles as unknown as {
  VEHICLE_IDS: readonly string[];
  ROAD_VEHICLE_IDS?: readonly string[];
  VEHICLE_CHOICES: readonly string[];
  choiceVehicles: (c: string) => string[];
  vehicleChoiceOf: (ids: string[]) => string | null;
  vehicleChoiceLabel: (c: string) => string;
};
const axles = [0, 1.5, 6.5, 8].map((offset) => ({ offset, share: 0.25 }));
const OFFSETS = [0, 1.5, 6.5, 8, 11, 12.5, 17.5, 19, 22, 23.5, 28.5, 30];
const LABELS = ['Locomotive', 'Wagon 1', 'Wagon 2'].flatMap((n) => ['front axle', 'axle 2', 'axle 3', 'rear axle'].map((a) => `${n}, ${a}`));
const entries = () => {
  expect(all().locomotive, 'there is a locomotive').toBeDefined();
  expect(all().wagon, 'there is a wagon').toBeDefined();
};

describe('AC-M18-22: the locomotive and the wagon', () => {
  // Revised 2026-12-26 (S8: append the monster truck after the wagon; the user agreed)
  it('AC-M18-22: the two entries are exactly as agreed (12 t and 8 t, four axles at 0, 1.5, 6.5 and 8 m, 25% each), appended to VEHICLE_IDS; ROAD_VEHICLE_IDS keeps the three road ones', () => {
    entries();
    expect(all().locomotive).toEqual({ id: 'locomotive', name: 'Locomotive', mass: 12000, axles });
    expect(all().wagon).toEqual({ id: 'wagon', name: 'Wagon', mass: 8000, axles });
    expect([...api.VEHICLE_IDS]).toEqual(['car', 'truck', 'heavy-truck', 'locomotive', 'wagon', 'monster-truck']);
    expect([...(api.ROAD_VEHICLE_IDS ?? [])]).toEqual(['car', 'truck', 'heavy-truck']);
    for (const v of [all().locomotive, all().wagon]) {
      expect(v.axles.reduce((s, a) => s + a.share, 0)).toBeCloseTo(1, 12);
      expect(vehicles.wheelbase(v)).toBe(8);
    }
  });

  it('AC-M18-22: the level’s train is one load "Train", 28,000 kg, 12 axles to 30 m, each named for its carriage', () => {
    entries();
    const v = levelVehicle(railwayTruss());
    expect([v.id, v.name, v.mass]).toEqual(['train', 'Train', 28000]);
    expect(v.axles.map((a) => a.offset)).toEqual(OFFSETS);
    expect(v.axles.map((_, i) => vehicles.axleLabel(v, i))).toEqual(LABELS);
    // Each axle's weight: 29.4 kN under the locomotive, 19.6 kN under a wagon.
    expect(v.axles.map((a) => Math.round((a.share * v.mass * 9.81) / 100) / 10)).toEqual([...Array(4).fill(29.4), ...Array(8).fill(19.6)]);
  });

  it('AC-M18-22: other lists are unchanged: a lone locomotive is itself, two trucks are "Two trucks" with "Truck 2, rear axle"', () => {
    entries();
    expect(vehicles.combinedVehicle([all().locomotive])).toBe(all().locomotive);
    const two = vehicles.combinedVehicle([all().truck, all().truck]);
    expect([two.id, two.name, vehicles.axleLabel(two, 3)]).toEqual(['truck-convoy', 'Two trucks', 'Truck 2, rear axle']);
  });

  it('AC-M18-22: static: the envelope sweeps all 12 axles across the 24 m road (the front axle travels 54 m)', () => {
    entries();
    const level = railwayTruss();
    const deck = deckFromDesign(level, trussReference(level));
    const v = levelVehicle(level);
    expect(vehicleTravel(deck, v)).toBeCloseTo(54, 6);
    expect(vehicleWheels(deck, v, 0.5)).toHaveLength(12);
  });

  it('AC-M18-22: simulation: three carriages, 3 m apart, and the run is won when all three are past the goal (about 18.7 s)', () => {
    entries();
    const level = railwayTruss();
    const sim = createSimulation(level, trussReference(level));
    expect(sim.vehicles.map((v) => v.id)).toEqual(TRAIN);
    const xs = sim.vehicles.map((v) => v.wheels.map((w) => w.x));
    for (const k of [0, 1]) expect(Math.min(...xs[k]) - Math.max(...xs[k + 1]), `the gap behind carriage ${k}`).toBeCloseTo(3, 1);
    const result = sim.runUntilDone(70);
    expect([result.outcome, result.reason]).toEqual(['win', 'reached_goal']);
    expect(sim.vehicles.map((v) => v.state)).toEqual(['finished', 'finished', 'finished']);
    expect(result.duration, 'probed 18.67 s').toBeGreaterThan(18.3);
    expect(result.duration).toBeLessThan(19.1);
  });

  it('AC-M18-22: determinism: two runs of the reference are identical bit for bit, and its fingerprint (and the wrong attempt’s) is in hashes-world.json', () => {
    entries();
    const level = railwayTruss();
    const run = () => JSON.stringify(createSimulation(level, trussReference(level)).runUntilDone(70));
    expect(run()).toBe(run());
    const stored = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/determinism/hashes-world.json'), 'utf8')) as { runs: Record<string, unknown> };
    expect(Object.keys(stored.runs)).toEqual(expect.arrayContaining(['railway-truss/reference', 'wrong/railway-truss']));
    expect(hashRunOn(level, trussReference(level))).toEqual(stored.runs['railway-truss/reference']);
    // Revised 2026-12-24 (carriages stop with the engine): only its last frame changed, the one on which the engine leaves the road.
    expect(hashRunOn(level, trussWrong(level))).toEqual(stored.runs['wrong/railway-truss']);
  });

  it('AC-M18-22: the carriages stop as soon as the engine does, at a gap or on a failing bridge, and stay 3 m apart (play-test, 2026-12-24)', () => {
    entries();
    const level = LEVELS.find((l) => l.id === 'stronger-stuff')!;
    const runs = { 'no road': { ...level.reference!, joints: [], members: [] }, 'its own bridge, too weak for a train': level.reference! };
    for (const [name, design] of Object.entries(runs)) {
      const sim = createSimulation({ ...level, vehicles: TRAIN }, design);
      while (!sim.outcome && sim.time < 20) sim.step();
      expect(sim.vehicles.map((v) => v.state), `fixture check, ${name}: the engine hangs off the edge`).toEqual(['hanging', 'driving', 'driving']);
      const fronts = () => sim.vehicles.slice(1).map((v) => v.wheels[0].x);
      const stopped = fronts();
      for (let i = 0; i < 120; i++) sim.step(); // the 2 s a lost run goes on for
      expect(fronts(), `${name}: the wagons haven't moved`).toEqual(stopped);
      const xs = sim.vehicles.map((v) => v.wheels.map((w) => w.x));
      for (const k of [0, 1]) expect(Math.min(...xs[k]) - Math.max(...xs[k + 1]), `${name}: the gap behind carriage ${k}`).toBeCloseTo(3, 0);
    }
  });

  it('AC-M18-22: time: on the reference the static envelope takes at most 150 ms and the simulation at most 1.5 s (best of three)', { timeout: 30_000 }, () => {
    entries();
    const level = railwayTruss();
    const design = trussReference(level);
    const env: number[] = [];
    const simMs: number[] = [];
    for (let i = 0; i < 3; i++) {
      let t0 = performance.now();
      expect(analyseDesign(level, design, { loadCase: 'envelope' }).stable).toBe(true);
      env.push(performance.now() - t0);
      t0 = performance.now();
      expect(createSimulation(level, design).runUntilDone(70).outcome).toBe('win');
      simMs.push(performance.now() - t0);
    }
    expect(Math.min(...env), `envelope ms: ${env.map(Math.round).join(', ')}`).toBeLessThanOrEqual(150);
    expect(Math.min(...simMs), `simulation ms: ${simMs.map(Math.round).join(', ')}`).toBeLessThanOrEqual(1500);
  });

  it('AC-M18-22: no main level uses the locomotive or a wagon', () => {
    entries();
    for (const l of LEVELS) for (const id of l.vehicles ?? ['car']) expect(['locomotive', 'wagon'], l.id).not.toContain(id);
  });
});

/** Run a design on the level as a player would, to the result panel's figures. */
function resultOf(json: unknown) {
  const level = railwayTruss();
  const game = new Game(level);
  game.editor.loadDesign(JSON.stringify(json));
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(1 / 60);
  game.finishTest();
  return game.result!;
}
const card = (json: unknown) => {
  const level = railwayTruss();
  const design = designIn(level, json);
  const played = playOut(level, design);
  return diagnose({ level, design, result: played.result, vehicles: played.vehicles });
};

describe('AC-M18-23: "the train" in the result, the banner, the margin message and the card', () => {
  it('AC-M18-23: a pass’s result names the vehicle "train"', () => {
    entries();
    const r = resultOf(trussReference());
    expect([r.outcome, r.vehicle, r.banner]).toEqual(['win', 'train', null]);
  });

  it('AC-M18-23: a road that stops 2 m short: "The train fell into the gap."; a road with nothing under it: "The train was left hanging off the edge."', () => {
    entries();
    const short = resultOf(shortRoad());
    expect([short.vehicle, short.banner]).toEqual(['train', 'The train fell into the gap.']);
    const loose = resultOf(roadOnly());
    // M23 revision (Clear and honest, AC-M23-53): nothing broke and it folded, so that comes first.
    expect(loose.banner).toBe('Your bridge folded. The train was left hanging off the edge.');
  });

  it('AC-M18-23: the margin message reads "the train fell into the gap (… when the train was at 67% of the span.)" for the 2 m box, and names the train for the wrong attempt', () => {
    entries();
    const level = railwayTruss();
    const box = designIn(level, twoMetreBox());
    expect(costOf(level, box), 'fixture check: the 2 m box').toBe(25182);
    const msg = checkReference(level, box).message ?? '';
    expect(msg).toMatch(/^reference-fails: the train fell into the gap \(Steel member M\d+ failed in tension at 100% of capacity when the train was at \d+% of the span\.\)$/);
    expect(checkReference(level, trussWrong(level)).message).toMatch(/^reference-fails: the train was left hanging off the edge \(Road member M6 failed in tension /);
  });

  it('AC-M18-23: the wrong attempt’s card says "the train’s front wheels" and "with the train in the same place"; the road-end card says "so the train fell into the gap"', () => {
    entries();
    const wrong = card(trussWrong()).card;
    expect(wrong.what).toContain("when the train's front wheels were 13% across");
    expect(wrong.what).toContain('with the train in the same place');
    const short = card(shortRoad()).card;
    expect(short.what).toContain('so the train fell into the gap.');
    for (const c of [wrong, short]) expect(`${c.title} ${c.what}`).not.toMatch(/locomotive|wagon|\bvehicle's\b/i);
  });

  // Revised 2026-12-26 (S8: add the monster truck and keep Train last; the user agreed)
  it('AC-M18-23: the sandbox’s choices end with "Train (28.0 t)": locomotive, wagon, wagon; a lone locomotive or wagon is no choice', () => {
    entries();
    expect([...api.VEHICLE_CHOICES]).toEqual(['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy', 'train']);
    expect(api.choiceVehicles('train')).toEqual(TRAIN);
    expect(api.vehicleChoiceLabel('train')).toBe('Train (28.0 t)');
    expect(api.vehicleChoiceOf(TRAIN)).toBe('train');
    expect(api.vehicleChoiceOf(['locomotive'])).toBeNull();
    expect(api.vehicleChoiceOf(['wagon'])).toBeNull();
    expect([api.vehicleChoiceOf(['car']), api.vehicleChoiceOf(['truck', 'truck'])]).toEqual(['car', 'truck-convoy']);
  });
});
