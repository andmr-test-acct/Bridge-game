import { describe, expect, it } from 'vitest';
import { snapPoint, snapToGrid } from '../../../src/core/snap';

describe('snapToGrid', () => {
  it('rounds to the nearest grid point without float noise', () => {
    expect(snapToGrid({ x: 0.27, y: 0.6 }, 0.25)).toEqual({ x: 0.25, y: 0.5 });
    expect(snapToGrid({ x: 0.3, y: -0.74 }, 0.1)).toEqual({ x: 0.3, y: -0.7 });
    expect(snapToGrid({ x: -0.2, y: 0.2 }, 1)).toEqual({ x: 0, y: 0 });
  });
});

describe('snapPoint', () => {
  const targets = [
    { id: 'A1', x: 0, y: 0, anchor: true },
    { id: 'J1', x: 2, y: 0, anchor: false },
  ];

  it('prefers the nearest joint within the radius over the grid', () => {
    expect(snapPoint({ x: 2.14, y: 0.13 }, 0.25, targets, 0.24)).toEqual({ point: { x: 2, y: 0 }, target: targets[1] });
  });

  it('falls back to the grid outside the radius', () => {
    expect(snapPoint({ x: 2.14, y: 0.13 }, 0.25, targets, 0.1)).toEqual({ point: { x: 2.25, y: 0.25 }, target: null });
  });

  it('chooses the closest of several targets', () => {
    const near = [...targets, { id: 'J2', x: 0.3, y: 0, anchor: false }];
    expect(snapPoint({ x: 0.2, y: 0 }, 1, near, 0.5).target?.id).toBe('J2');
  });

  it('reports a target when the grid point lands exactly on one', () => {
    expect(snapPoint({ x: 1.9, y: 0.4 }, 1, targets, 0.01).target?.id).toBe('J1');
  });
});
