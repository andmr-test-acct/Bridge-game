import { describe, expect, it } from 'vitest';
import { wheelZoomFactor } from '../../../src/ui/input';

describe('wheelZoomFactor', () => {
  it('zooms in for negative deltaY and out for positive', () => {
    expect(wheelZoomFactor(-100, 0)).toBeGreaterThan(1);
    expect(wheelZoomFactor(100, 0)).toBeLessThan(1);
    expect(wheelZoomFactor(0, 0)).toBe(1);
  });

  it('is symmetric: in then out by the same delta returns to the start', () => {
    expect(wheelZoomFactor(-120, 0) * wheelZoomFactor(120, 0)).toBeCloseTo(1, 12);
  });

  it('treats line and page delta modes as larger pixel deltas', () => {
    expect(wheelZoomFactor(-3, 1)).toBeCloseTo(wheelZoomFactor(-48, 0), 12);
    expect(wheelZoomFactor(-1, 2)).toBeLessThanOrEqual(2);
  });

  it('limits a single event to at most 2× in or out', () => {
    expect(wheelZoomFactor(-100000, 0)).toBe(2);
    expect(wheelZoomFactor(100000, 0)).toBe(0.5);
  });
});
