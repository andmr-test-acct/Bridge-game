// The monster's surprise spot (S5); AC-S5-04's own tests sweep the range.
import { describe, expect, it } from 'vitest';
import { monsterSpot, nextSpot } from '../../../src/sandbox/monster-spot';

const road = { start: { x: 0 }, end: { x: 12 } };

describe('monsterSpot', () => {
  it('is the same for the same seed, and nextSpot never repeats the half metre', () => {
    expect([1, 2, 3].map((seed) => monsterSpot(road, seed))).toEqual([7, 8, 7.5]);
    for (let seed = 1; seed < 40; seed++) {
      const next = nextSpot(road, seed);
      expect(next.seed).toBeGreaterThan(seed);
      expect(next.at).toBe(monsterSpot(road, next.seed));
      expect(next.at).not.toBe(monsterSpot(road, seed));
    }
  });

  it('stops looking on a road with room for one spot only', () => {
    expect(nextSpot({ start: { x: 0 }, end: { x: 1 } }, 1)).toEqual({ seed: 51, at: 0.5 });
  });
});
