// M14d acceptance, AC-M14-26 (the measure's own definition, logic part): src/render/frame-stats.ts exports
// frameStatsOf(samples: number[]): { count, meanMs, p95Ms, maxMs }. The 95th percentile is the nearest rank: the sorted samples'
// value at index ceil(0.95 n) - 1. With no samples, each number is 0.
import { describe, expect, it } from 'vitest';
import { frameStatsOf } from '../../../src/render/frame-stats';

describe('AC-M14-26: frameStatsOf', () => {
  it('AC-M14-26: no samples gives zeros', () => {
    expect(frameStatsOf([])).toEqual({ count: 0, meanMs: 0, p95Ms: 0, maxMs: 0 });
  });
  it('AC-M14-26: count, mean and max; the p95 is the nearest rank, whatever order the samples come in', () => {
    const s = Array.from({ length: 100 }, (_, i) => i + 1); // 1 .. 100
    const shuffled = [...s].sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101));
    for (const input of [s, shuffled]) {
      expect(frameStatsOf(input)).toEqual({ count: 100, meanMs: 50.5, p95Ms: 95, maxMs: 100 });
    }
    // n = 20: ceil(19) - 1 = index 18 (the 19th smallest); n = 21: ceil(19.95) - 1 = index 19.
    expect(frameStatsOf(Array.from({ length: 20 }, (_, i) => i + 1)).p95Ms).toBe(19);
    expect(frameStatsOf(Array.from({ length: 21 }, (_, i) => i + 1)).p95Ms).toBe(20);
    expect(frameStatsOf([7]).p95Ms, 'one sample').toBe(7);
    expect(frameStatsOf([3, 1])).toEqual({ count: 2, meanMs: 2, p95Ms: 3, maxMs: 3 });
  });
  it('AC-M14-26: it does not reorder the samples it is given', () => {
    const input = [5, 1, 4];
    frameStatsOf(input);
    expect(input).toEqual([5, 1, 4]);
  });
});
