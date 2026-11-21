// M6 acceptance: corrupt and older saved progress (AC-M6-18), with the unlocking rule (AC-M6-07) and best designs
// (AC-M6-16) at the storage level.
//
// Contract: src/storage/progress.ts
//   PROGRESS_KEY = 'bridge-game.progress'; PROGRESS_VERSION = 1
//   class Progress {
//     constructor(storage: { getItem, setItem, removeItem } | null, levelIds: readonly string[])
//     readonly available: boolean                     false when there is no storage or it throws
//     stars(id): 0 | 1 | 2 | 3; unlocked(id): boolean  the first level, and any level after one with ≥ 1 star
//     best(id): { stars, cost, design } | null; last(id): Design | null
//     recordResult(id, { stars, cost, design }): void   updates stars (never lowers them) and the best design; saves
//     saveLast(id, design): void
//   }
//   Corrupt or unreadable saved data is copied to PROGRESS_KEY + '.corrupt' and the profile starts fresh.
//   Older formats are upgraded: version 0 was { "stars": { "<levelId>": n } }.
import { describe, expect, it } from 'vitest';
import { emptyDesign } from '../../../src/core/design';
import { Progress, PROGRESS_KEY, PROGRESS_VERSION } from '../../../src/storage/progress';

const IDS = ['L1', 'L2', 'L3'];

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

describe('AC-M6-07 / AC-M6-16: progress rules', () => {
  it('AC-M6-07: a fresh profile unlocks only level 1; a pass with ≥ 1 star unlocks the next', () => {
    const p = new Progress(memoryStorage(), IDS);
    expect(IDS.map((id) => p.unlocked(id))).toEqual([true, false, false]);
    p.recordResult('L1', { stars: 0, cost: 100, design: emptyDesign() });
    expect(p.unlocked('L2')).toBe(false);
    p.recordResult('L1', { stars: 2, cost: 3000, design: emptyDesign() });
    expect(IDS.map((id) => p.unlocked(id))).toEqual([true, true, false]);
  });

  it('AC-M6-16: stars never go down, and the best design changes only for a better result', () => {
    const store = memoryStorage();
    const p = new Progress(store, IDS);
    const d = (n: number) => ({ ...emptyDesign(), joints: [{ id: `J${n}`, x: n, y: 0 }] });
    p.recordResult('L1', { stars: 2, cost: 3900, design: d(1) });
    p.recordResult('L1', { stars: 1, cost: 1000, design: d(2) });
    expect(p.stars('L1')).toBe(2);
    expect(p.best('L1')?.design).toEqual(d(1));
    p.recordResult('L1', { stars: 2, cost: 3500, design: d(3) });
    expect(p.best('L1')).toMatchObject({ stars: 2, cost: 3500, design: d(3) });
    const reloaded = new Progress(store, IDS);
    expect(reloaded.best('L1')).toMatchObject({ stars: 2, cost: 3500 });
    expect(JSON.parse(store.getItem(PROGRESS_KEY)!).version).toBe(PROGRESS_VERSION);
  });
});

describe('AC-M6-18: corrupt and older saved data', () => {
  it('AC-M6-18: corrupt data is put aside, and the game starts with a fresh profile', () => {
    const store = memoryStorage({ [PROGRESS_KEY]: '{"version": 1, "levels": [oops' });
    const p = new Progress(store, IDS);
    expect(p.available).toBe(true);
    expect(IDS.map((id) => p.unlocked(id))).toEqual([true, false, false]);
    expect(store.getItem(`${PROGRESS_KEY}.corrupt`)).toBe('{"version": 1, "levels": [oops');
  });

  it('AC-M6-18: data in an unexpected shape counts as corrupt too', () => {
    const store = memoryStorage({ [PROGRESS_KEY]: '[1, 2, 3]' });
    const p = new Progress(store, IDS);
    expect(p.stars('L1')).toBe(0);
    expect(store.getItem(`${PROGRESS_KEY}.corrupt`)).toBe('[1, 2, 3]');
  });

  it('AC-M6-18: data from an older version is upgraded', () => {
    const store = memoryStorage({ [PROGRESS_KEY]: JSON.stringify({ stars: { L1: 3, L2: 1 } }) });
    const p = new Progress(store, IDS);
    expect([p.stars('L1'), p.stars('L2'), p.stars('L3')]).toEqual([3, 1, 0]);
    expect(IDS.map((id) => p.unlocked(id))).toEqual([true, true, true]);
    p.saveLast('L3', emptyDesign());
    expect(JSON.parse(store.getItem(PROGRESS_KEY)!).version).toBe(PROGRESS_VERSION);
  });

  it('AC-M6-18: storage that throws, or none at all, leaves an unavailable but working profile', () => {
    const throwing = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {},
    };
    for (const storage of [throwing, null]) {
      const p = new Progress(storage, IDS);
      expect(p.available).toBe(false);
      p.recordResult('L1', { stars: 1, cost: 10, design: emptyDesign() });
      expect(p.unlocked('L2'), 'progress still works for this session').toBe(true);
    }
  });
});
