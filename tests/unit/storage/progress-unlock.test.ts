import { describe, expect, it } from 'vitest';
import { PROGRESS_KEY, Progress, type StorageLike } from '../../../src/storage/progress';

// The unlock rule (M6, extended by M11, AC-M11-15): the first level, the level after one with a star, or a level with
// saved stars of its own, so that a level stays open when the order of the levels changes.
const memory = (levels: Record<string, unknown>): StorageLike => {
  const data = new Map([[PROGRESS_KEY, JSON.stringify({ version: 1, levels })]]);
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
};
const rec = (stars: number, own = stars, assisted = 0) => ({ stars, ownStars: own, assistedStars: assisted, hints: 0, best: null, last: null });

describe('Progress.unlocked', () => {
  const ids = ['a', 'b', 'c', 'd'];

  it('opens only the first level on a fresh profile, and the next level after a star', () => {
    expect(ids.map((id) => new Progress(memory({}), ids).unlocked(id))).toEqual([true, false, false, false]);
    const p = new Progress(memory({ a: rec(1) }), ids);
    expect(ids.map((id) => p.unlocked(id))).toEqual([true, true, false, false]);
  });

  it('opens a level that has stars of its own (or with help) even when the level before it has none', () => {
    expect(ids.map((id) => new Progress(memory({ c: rec(2) }), ids).unlocked(id))).toEqual([true, false, true, true]);
    expect(ids.map((id) => new Progress(memory({ c: rec(1, 0, 1) }), ids).unlocked(id))).toEqual([true, false, true, true]);
  });

  it('a level with no stars of its own stays locked, whatever follows it', () => {
    expect(ids.map((id) => new Progress(memory({ d: rec(3) }), ids).unlocked(id))).toEqual([true, false, false, true]);
  });

  it('knows nothing of a level that isn’t in the list, and treats an empty list as open', () => {
    const p = new Progress(memory({}), ids);
    expect(p.unlocked('nope')).toBe(false);
    expect(new Progress(memory({}), []).unlocked('x')).toBe(true);
  });
});
