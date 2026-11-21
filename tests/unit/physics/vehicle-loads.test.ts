import { describe, expect, it } from 'vitest';
import type { Vehicle } from '../../../src/core/vehicles';
import { deckExtent, vehicleNodeLoads, vehicleWheels } from '../../../src/physics/static/vehicle-loads';

const oneAxle: Vehicle = { id: 'v', name: 'v', mass: 1000, axles: [{ offset: 0, share: 1 }] };

describe('vehicleNodeLoads details', () => {
  it('handles segments drawn right-to-left', () => {
    const deck = [{ a: { id: 'R', x: 2, y: 0 }, b: { id: 'L', x: 0, y: 0 } }];
    const r = vehicleNodeLoads(deck, oneAxle, 0.25); // travel 2, front x = 0.5
    const byNode = Object.fromEntries(r.loads.map((l) => [l.node, -l.fy]));
    expect(byNode.L).toBeCloseTo(0.75 * 9.81, 9);
    expect(byNode.R).toBeCloseTo(0.25 * 9.81, 9);
  });

  it('a wheel exactly on a shared joint loads only that joint', () => {
    const deck = [
      { a: { id: 'A', x: 0, y: 0 }, b: { id: 'B', x: 2, y: 0 } },
      { a: { id: 'B', x: 2, y: 0 }, b: { id: 'C', x: 4, y: 0 } },
    ];
    const r = vehicleNodeLoads(deck, oneAxle, 0.5);
    const nonZero = r.loads.filter((l) => Math.abs(l.fy) > 1e-12);
    expect(nonZero.map((l) => l.node)).toEqual(['B']);
  });

  it('an empty deck carries nothing', () => {
    const r = vehicleNodeLoads([], oneAxle, 0.5);
    expect(r.loads).toEqual([]);
    expect(r.offDeck).toBeCloseTo(9.81, 9);
  });

  it('deckExtent spans the segments', () => {
    expect(deckExtent([{ a: { id: 'a', x: 3, y: 0 }, b: { id: 'b', x: -1, y: 0 } }])).toEqual({ start: -1, end: 3 });
    expect(deckExtent([])).toBeNull();
  });
});

describe('vehicleWheels', () => {
  const sloped = [{ a: { id: 'A', x: 0, y: 0 }, b: { id: 'B', x: 4, y: 2 } }];
  const twoAxle: Vehicle = { id: 'v', name: 'v', mass: 1000, axles: [{ offset: 0, share: 0.5 }, { offset: 1, share: 0.5 }] };

  it('puts wheels on the road surface, and at the deck-end height on the approaches', () => {
    // travel = 4 + 1 = 5; s = 0.5 → front x = 2.5 (on deck, y = 1.25), rear x = 1.5 (y = 0.75)
    expect(vehicleWheels(sloped, twoAxle, 0.5)).toEqual([
      { x: 2.5, y: 1.25 },
      { x: 1.5, y: 0.75 },
    ]);
    expect(vehicleWheels(sloped, twoAxle, 0).map((w) => w.y)).toEqual([0, 0]);
    expect(vehicleWheels(sloped, twoAxle, 1).map((w) => w.y)).toEqual([2, 2]);
    expect(vehicleWheels([], twoAxle, 0.5)).toEqual([]);
  });
});

describe('wheelNodeLoads (AC-M5-26)', () => {
  it('gives each axle’s share on each joint; together they are the node loads', async () => {
    const { vehicleNodeLoads, wheelNodeLoads } = await import('../../../src/physics/static/vehicle-loads');
    const { VEHICLES } = await import('../../../src/core/vehicles');
    const pts = [0, 2, 4, 6].map((x, i) => ({ id: `N${i}`, x, y: 0 }));
    const deck = pts.slice(1).map((b, i) => ({ a: pts[i], b }));
    for (const s of [0.1, 0.33, 0.5, 0.9]) {
      const wheels = wheelNodeLoads(deck, VEHICLES['heavy-truck'], s);
      const sum = new Map<string, number>();
      for (const w of wheels) sum.set(w.node, (sum.get(w.node) ?? 0) + w.fy);
      for (const l of vehicleNodeLoads(deck, VEHICLES['heavy-truck'], s).loads) expect(sum.get(l.node)).toBeCloseTo(l.fy, 12);
      for (const w of wheels) expect(w.fy).toBeLessThan(0);
    }
  });
});
