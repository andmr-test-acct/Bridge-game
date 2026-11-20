// M5 acceptance: a vehicle that leaves the road keeps its shape and either hangs off the edge or falls (AC-M5-23).
//
// Contract (in addition to vehicles.test.ts):
//   A vehicle leaves the road when a wheel has no road under it, or when the road under it tilts more than
//   0.3 (rise over run) between its front and rear wheels. It then stops driving and no longer loads the bridge.
//   If its centre of mass (axle shares × axle positions) is over an approach road at that moment it hangs:
//   it tips about its wheel on the approach until its underside rests on the edge, and stays there. Otherwise it
//   falls into the gap in one piece. Either way the vehicle has fallen (outcome: lose, 'vehicle_fell').
//   Simulation.vehicles[i].state: 'driving' | 'finished' | 'hanging' | 'falling'; `fallen` is true for the last two.
//   SimOptions.road = { start, end } sets where the approach roads meet the bridge (createSimulation uses the
//   level's outermost anchors).
import { describe, expect, it } from 'vitest';
import { MATERIALS, type MaterialTable } from '../../../src/core/materials';
import { VEHICLES, wheelbase } from '../../../src/core/vehicles';
import { Simulation } from '../../../src/physics/dynamic/simulation';
import type { TrussModel } from '../../../src/physics/static/solver';
import { loadTruss } from '../../support/trusses';

const ROAD = { start: { x: 0, y: 0 }, end: { x: 8, y: 0 } };
const without = (id: string): TrussModel => {
  const m = loadTruss('flat-deck').model;
  return { ...m, members: m.members.filter((x) => x.id !== id) };
};

/** Step to `seconds`, checking every frame that the vehicle keeps its shape. */
function runRigid(sim: Simulation, seconds: number, wb: number) {
  while (sim.time < seconds) {
    sim.step();
    for (const v of sim.vehicles) {
      const w = v.wheels;
      const d = Math.hypot(w[0].x - w[w.length - 1].x, w[0].y - w[w.length - 1].y);
      if (Math.abs(d - wb) > 0.05 * wb) throw new Error(`t = ${sim.time.toFixed(3)}: wheels ${d.toFixed(3)} m apart (wheelbase ${wb} m)`);
    }
  }
}

describe('AC-M5-23: a vehicle that leaves the road hangs off the edge or falls, in one piece', () => {
  const car = VEHICLES.car;
  const wb = wheelbase(car);

  it('AC-M5-23: no road just past the bank: the car hangs off the edge, rear wheel on the approach, nose down', () => {
    const sim = new Simulation(without('d1'), { vehicles: [{ vehicle: car }], road: ROAD });
    runRigid(sim, 6, wb);
    const v = sim.vehicles[0];
    expect(v.state).toBe('hanging');
    expect(v.fallen).toBe(true);
    expect(sim.result()).toMatchObject({ outcome: 'lose', reason: 'vehicle_fell' });
    expect(sim.result().duration, 'decided as it left the road').toBeLessThan(1 / 3 + 0.2);
    const front = v.wheels[0];
    const rear = v.wheels[1];
    expect(rear.x, 'rear wheel on the approach').toBeLessThanOrEqual(0);
    expect(rear.y).toBeCloseTo(0, 6);
    expect(front.y, 'nose down').toBeLessThan(-0.05);
    expect(front.y, 'resting on the edge, not dangling').toBeGreaterThan(-1.5);
    // It stays there.
    const before = JSON.stringify(sim.vehicles[0].wheels);
    sim.run(2);
    expect(JSON.stringify(sim.vehicles[0].wheels)).toBe(before);
  });

  it('AC-M5-23: a gap in the middle of the bridge: the car falls into it in one piece', () => {
    const sim = new Simulation(without('d3'), { vehicles: [{ vehicle: car }], road: ROAD }); // gap from x = 4 to 6
    runRigid(sim, 5, wb);
    const v = sim.vehicles[0];
    expect(v.state).toBe('falling');
    expect(v.fallen).toBe(true);
    expect(sim.result()).toMatchObject({ outcome: 'lose', reason: 'vehicle_fell' });
    for (const w of v.wheels) expect(w.y).toBeLessThan(-5);
    // It left the road where the gap starts, and stopped driving.
    expect(v.frontX).toBeGreaterThan(4);
    expect(v.frontX).toBeLessThan(4.2);
  });

  it('AC-M5-23: a deck collapsing under the front wheels tips the car off the road; it hangs from the bank, unstretched', () => {
    // Road A–J, held up at J by a weak cable from T above. The car's front wheels snap the cable and the deck swings down.
    // The car creeps on at 1 m/s, so it is still mostly over the bank when the deck tips it off the road. (At 3 m/s it
    // drives on while the deck swings, and is over the gap by then, so it falls instead.)
    const weak: MaterialTable = { ...MATERIALS, cable: { ...MATERIALS.cable, tensionCapacity: 3 } };
    const model: TrussModel = {
      nodes: [
        { id: 'A', x: 0, y: 0 },
        { id: 'J', x: 2, y: 0 },
        { id: 'T', x: 2, y: 3 },
      ],
      members: [
        { id: 'deck', a: 'A', b: 'J', material: 'road' },
        { id: 'tie', a: 'T', b: 'J', material: 'cable' },
      ],
      supports: [
        { node: 'A', x: true, y: true },
        { node: 'T', x: true, y: true },
      ],
      loads: [],
    };
    const sim = new Simulation(model, { vehicles: [{ vehicle: car, speed: 1 }], road: { start: { x: 0, y: 0 }, end: { x: 2, y: 0 } }, materials: weak, damping: 3 });
    runRigid(sim, 6, wb);
    expect(sim.result().broken[0]).toMatchObject({ member: 'tie', mode: 'tension' });
    const v = sim.vehicles[0];
    expect(v.state).toBe('hanging');
    expect(v.wheels[1].x).toBeLessThanOrEqual(0);
    expect(v.wheels[1].y).toBeCloseTo(0, 6);
    expect(sim.result()).toMatchObject({ outcome: 'lose', reason: 'vehicle_fell' });
    // Once off the road it no longer loads the bridge: the loose deck ends up hanging straight down from A.
    expect(Math.abs(sim.position('J').x)).toBeLessThan(0.1);
    expect(sim.position('J').y).toBeLessThan(-1.9);
  });

  it('AC-M5-23: a vehicle still on the road is "driving", and one past the goal is "finished"', () => {
    const sim = new Simulation(loadTruss('flat-deck').model, { vehicles: [{ vehicle: car }] });
    sim.run(1);
    expect(sim.vehicles[0]).toMatchObject({ state: 'driving', fallen: false });
    sim.runUntilDone(30);
    expect(sim.vehicles[0]).toMatchObject({ state: 'finished', finished: true, fallen: false });
  });
});
