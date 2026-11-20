import { describe, expect, it } from 'vitest';
import type { Vehicle } from '../../../src/core/vehicles';
import { deckExtent, vehicleNodeLoads } from '../../../src/physics/static/vehicle-loads';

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
