import { describe, expect, it } from 'vitest';
import { gridLines } from '../../../src/render/grid';

const bounds = { minX: -2.5, maxX: 3.2, minY: -1.1, maxY: 1.9 };

describe('gridLines', () => {
  it('draws a line at every grid spacing inside the bounds when zoomed in enough', () => {
    const g = gridLines(bounds, 1, 50);
    expect(g.step).toBe(1);
    expect(g.vertical.map((l) => l.x)).toEqual([-2, -1, 0, 1, 2, 3]);
    expect(g.horizontal.map((l) => l.y)).toEqual([-1, 0, 1]);
  });

  it('marks every fifth line as major', () => {
    const g = gridLines({ minX: -6, maxX: 6, minY: 0, maxY: 0 }, 1, 50);
    expect(g.vertical.filter((l) => l.major).map((l) => l.x)).toEqual([-5, 0, 5]);
  });

  it('thins lines when zoomed out so they stay at least minPx apart', () => {
    const g = gridLines({ minX: 0, maxX: 100, minY: 0, maxY: 10 }, 1, 3, { minPx: 8 });
    expect(g.step * 3).toBeGreaterThanOrEqual(8);
    expect([2, 5, 10]).toContain(g.step);
    for (const l of g.vertical) expect(Math.abs(l.x / g.step - Math.round(l.x / g.step))).toBeLessThan(1e-9);
  });

  it('works with fractional spacing', () => {
    const g = gridLines({ minX: 0, maxX: 1, minY: 0, maxY: 0 }, 0.25, 200);
    expect(g.vertical.map((l) => l.x)).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });

  it('rejects a non-positive spacing', () => {
    expect(() => gridLines(bounds, 0, 50)).toThrow(/spacing/);
  });
});
