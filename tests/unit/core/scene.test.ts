import { describe, expect, it } from 'vitest';
import { boundsOf } from '../../../src/core/geometry';
import { DEMO_SCENE, sceneBounds } from '../../../src/core/scene';

describe('demo scene', () => {
  it('has two terrain banks with a gap between them and a 1 m grid', () => {
    expect(DEMO_SCENE.gridSpacing).toBe(1);
    expect(DEMO_SCENE.banks).toHaveLength(2);
    const [left, right] = DEMO_SCENE.banks.map((b) => boundsOf(b.polygon));
    expect(right.minX - left.maxX).toBeGreaterThan(0);
  });

  it('banks are closed polygons with at least 3 vertices', () => {
    for (const bank of DEMO_SCENE.banks) expect(bank.polygon.length).toBeGreaterThanOrEqual(3);
  });

  it('sceneBounds covers every bank vertex', () => {
    const b = sceneBounds(DEMO_SCENE);
    for (const v of DEMO_SCENE.banks.flatMap((bank) => bank.polygon)) {
      expect(v.x).toBeGreaterThanOrEqual(b.minX);
      expect(v.x).toBeLessThanOrEqual(b.maxX);
      expect(v.y).toBeGreaterThanOrEqual(b.minY);
      expect(v.y).toBeLessThanOrEqual(b.maxY);
    }
  });
});

describe('boundsOf', () => {
  it('returns the min/max of the points', () => {
    expect(boundsOf([{ x: 1, y: 5 }, { x: -2, y: 3 }, { x: 4, y: -1 }])).toEqual({ minX: -2, maxX: 4, minY: -1, maxY: 5 });
  });

  it('rejects an empty list', () => {
    expect(() => boundsOf([])).toThrow();
  });
});
