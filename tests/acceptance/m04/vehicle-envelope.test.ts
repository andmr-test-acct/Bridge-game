// M4 acceptance: vehicle loads on the deck and the worst-case envelope.
//
// Contract:
//   src/core/vehicles.ts: Vehicle = { id, name, mass (kg), axles: { offset (m behind the front axle), share (fraction of weight) }[] }
//                         VEHICLES: Record<'car' | 'truck' | 'heavy-truck', Vehicle>
//   src/physics/static/vehicle-loads.ts:
//     DeckSegment = { a: { id, x, y }, b: { id, x, y } }
//     vehicleNodeLoads(deck: DeckSegment[], vehicle: Vehicle, s: number):
//       { loads: { node, fx, fy }[]; onDeck: number; offDeck: number; unsupported: number[] }   (kN; fy negative = down)
//     Position: the deck runs from start = min x to end = max x of the segments. The vehicle drives left to right;
//     travel = (end − start) + wheelbase (largest axle offset); front axle x = start + s × travel; each wheel is at
//     front x − offset. A wheel with x ≤ start or x ≥ end is on the approach road (offDeck). A wheel on the deck splits
//     its load between the two ends of the segment it is on, by linear interpolation in x.
//   src/physics/static/envelope.ts:
//     envelope(model: TrussModel, deck: DeckSegment[], vehicle: Vehicle, opts?: { step?: number (m, default 0.1); selfWeight?: boolean (default true) }):
//       { positions: { s, frontX }[]; members: Record<id, { maxTension: number; maxCompression: number }> }   (both ≥ 0, kN)
//     Each position's loads are the model's loads + self-weight + the vehicle at that position.
import { describe, expect, it } from 'vitest';
import { VEHICLES, type Vehicle } from '../../../src/core/vehicles';
import { GRAVITY } from '../../../src/physics/constants';
import { envelope } from '../../../src/physics/static/envelope';
import { solveTruss } from '../../../src/physics/static/solver';
import { vehicleNodeLoads } from '../../../src/physics/static/vehicle-loads';
import { warren, warrenDeck } from '../../support/trusses';

const deck = [0, 2, 4, 6].map((x, i) => ({ a: { id: `N${i}`, x, y: 0 }, b: { id: `N${i + 1}`, x: x + 2, y: 0 } }));
const testVehicle: Vehicle = { id: 'test', name: 'Test', mass: 2000, axles: [{ offset: 0, share: 0.4 }, { offset: 3, share: 0.6 }] };
const weight = (2000 * GRAVITY) / 1000; // 19.62 kN
const byNode = (loads: { node: string; fy: number }[]) => Object.fromEntries(loads.map((l) => [l.node, -l.fy]));

describe('AC-M4-08: vehicle loads on deck joints', () => {
  it('AC-M4-08: each wheel load is shared between its segment ends in proportion to proximity', () => {
    // travel = 8 + 3 = 11; s = 6.5/11 puts the front wheel at x = 6.5 and the rear at x = 3.5.
    const r = vehicleNodeLoads(deck, testVehicle, 6.5 / 11);
    const loads = byNode(r.loads);
    const front = 0.4 * weight;
    const rear = 0.6 * weight;
    expect(loads.N3).toBeCloseTo(0.75 * front, 9);
    expect(loads.N4).toBeCloseTo(0.25 * front, 9);
    expect(loads.N1).toBeCloseTo(0.25 * rear, 9);
    expect(loads.N2).toBeCloseTo(0.75 * rear, 9);
    expect(r.loads.every((l) => l.fx === 0)).toBe(true);
  });

  it('AC-M4-08: joint loads add up to the vehicle weight when it is fully on the deck', () => {
    for (const s of [4 / 11, 0.5, 7.9 / 11]) {
      const r = vehicleNodeLoads(deck, testVehicle, s);
      const sum = r.loads.reduce((t, l) => t - l.fy, 0);
      expect(sum).toBeCloseTo(weight, 9);
      expect(r.onDeck).toBeCloseTo(weight, 9);
      expect(r.offDeck).toBeCloseTo(0, 9);
    }
  });

  it('AC-M4-08: at s = 0 and s = 1 the whole vehicle is on the approach roads', () => {
    for (const s of [0, 1]) {
      const r = vehicleNodeLoads(deck, testVehicle, s);
      expect(r.loads.reduce((t, l) => t - l.fy, 0)).toBeCloseTo(0, 12);
      expect(r.onDeck).toBeCloseTo(0, 12);
      expect(r.offDeck).toBeCloseTo(weight, 9);
    }
  });

  it('AC-M4-08: a wheel over a gap in the deck is reported as unsupported', () => {
    const gappy = [deck[0], deck[1], deck[3]]; // nothing between x = 4 and 6
    const r = vehicleNodeLoads(gappy, testVehicle, 8 / 11); // front x = 8 (off), rear x = 5 (gap)
    expect(r.unsupported).toEqual([1]);
  });

  it('AC-M4-08: the built-in vehicles get heavier and their axle shares sum to 1', () => {
    expect(VEHICLES.car.mass).toBeLessThan(VEHICLES.truck.mass);
    expect(VEHICLES.truck.mass).toBeLessThan(VEHICLES['heavy-truck'].mass);
    for (const v of Object.values(VEHICLES)) expect(v.axles.reduce((s, a) => s + a.share, 0)).toBeCloseTo(1, 12);
  });
});

describe('AC-M4-09: worst-case envelope', () => {
  const model = warren(4); // 8 m span
  const truckDeck = warrenDeck(model);
  const env = envelope(model, truckDeck, VEHICLES.car);

  it('AC-M4-09: the sweep moves the vehicle at most 0.1 m at a time and covers s = 0 to 1', () => {
    const xs = env.positions.map((p) => p.frontX);
    expect(env.positions[0].s).toBe(0);
    expect(env.positions.at(-1)!.s).toBe(1);
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeLessThanOrEqual(0.1 + 1e-9);
  });

  it('AC-M4-09: envelope values equal the extremes over the sweep and bound every single position', () => {
    const maxT: Record<string, number> = {};
    const maxC: Record<string, number> = {};
    for (const p of env.positions) {
      const v = vehicleNodeLoads(truckDeck, VEHICLES.car, p.s);
      const r = solveTruss({ ...model, loads: [...model.loads, ...v.loads] }, { selfWeight: true });
      if (!r.stable) throw new Error('unexpected mechanism');
      for (const [id, m] of Object.entries(r.members)) {
        maxT[id] = Math.max(maxT[id] ?? 0, m.force);
        maxC[id] = Math.max(maxC[id] ?? 0, -m.force);
      }
    }
    for (const id of Object.keys(maxT)) {
      expect(env.members[id].maxTension).toBeCloseTo(maxT[id], 6);
      expect(env.members[id].maxCompression).toBeCloseTo(maxC[id], 6);
      expect(env.members[id].maxTension).toBeGreaterThanOrEqual(0);
      expect(env.members[id].maxCompression).toBeGreaterThanOrEqual(0);
    }
  });
});
