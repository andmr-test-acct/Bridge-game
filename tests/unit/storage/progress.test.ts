import { describe, expect, it } from 'vitest';
import { emptyDesign } from '../../../src/core/design';
import { MAX_HINTS, PROGRESS_KEY, Progress } from '../../../src/storage/progress';

function memory(initial?: unknown) {
  const data = new Map<string, string>(initial === undefined ? [] : [[PROGRESS_KEY, JSON.stringify(initial)]]);
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
}
const IDS = ['L1', 'L2'];
const design = emptyDesign();

describe('Progress: own stars, stars with help, hints', () => {
  it('records own and assisted stars separately, and unlocks on either', () => {
    const p = new Progress(memory(), IDS);
    p.recordResult('L1', { stars: 2, cost: 100, design, assisted: true });
    expect([p.ownStars('L1'), p.assistedStars('L1'), p.stars('L1'), p.unlocked('L2')]).toEqual([0, 2, 2, true]);
    expect(p.best('L1'), 'an assisted pass never becomes the best design').toBeNull();
    p.recordResult('L1', { stars: 1, cost: 300, design });
    expect([p.ownStars('L1'), p.assistedStars('L1'), p.stars('L1')]).toEqual([1, 2, 2]);
    expect(p.best('L1')).toMatchObject({ stars: 1, cost: 300 });
  });

  it('treats a result with no assisted flag as a pass of your own (M6 callers)', () => {
    const p = new Progress(memory(), IDS);
    p.recordResult('L1', { stars: 3, cost: 100, design });
    expect([p.ownStars('L1'), p.assistedStars('L1')]).toEqual([3, 0]);
  });

  it('ignores a failed run', () => {
    const p = new Progress(memory(), IDS);
    p.recordResult('L1', { stars: 0, cost: 100, design, assisted: true });
    expect([p.ownStars('L1'), p.assistedStars('L1'), p.stars('L1')]).toEqual([0, 0, 0]);
  });

  it('reveals hints one at a time, up to the maximum, saving each', () => {
    const store = memory();
    const p = new Progress(store, IDS);
    for (let i = 0; i < MAX_HINTS + 2; i++) p.revealHint('L2');
    expect(p.hintsRevealed('L2')).toBe(MAX_HINTS);
    expect(p.hintsRevealed('L1')).toBe(0);
    expect(new Progress(store, IDS).hintsRevealed('L2')).toBe(MAX_HINTS);
  });

  it('works without storage', () => {
    const p = new Progress(null, IDS);
    p.revealHint('L1');
    p.recordResult('L1', { stars: 1, cost: 1, design, assisted: true });
    expect([p.available, p.hintsRevealed('L1'), p.assistedStars('L1')]).toEqual([false, 1, 1]);
  });

  it('reads saved data from before M8 as all your own, with no hints', () => {
    const p = new Progress(memory({ version: 1, levels: { L1: { stars: 3, best: null, last: null } } }), IDS);
    expect([p.stars('L1'), p.ownStars('L1'), p.assistedStars('L1'), p.hintsRevealed('L1')]).toEqual([3, 3, 0, 0]);
  });

  it('replaces malformed M8 fields and takes stars as the largest of the three', () => {
    const p = new Progress(memory({ version: 1, levels: { L1: { stars: 1, ownStars: 'x', assistedStars: 3, hints: 9, best: null, last: null } } }), IDS);
    expect([p.ownStars('L1'), p.assistedStars('L1'), p.stars('L1'), p.hintsRevealed('L1')]).toEqual([1, 3, 3, 0]);
  });

  it('upgrades version 0 data, every star your own', () => {
    const p = new Progress(memory({ stars: { L1: 2, L2: 'bad' } }), IDS);
    expect([p.ownStars('L1'), p.stars('L2')]).toEqual([2, 0]);
  });

  it('puts corrupt data aside', () => {
    const store = memory();
    store.data.set(PROGRESS_KEY, '{not json');
    const p = new Progress(store, IDS);
    expect(p.available).toBe(true);
    expect(store.getItem(`${PROGRESS_KEY}.corrupt`)).toBe('{not json');
    store.data.set(PROGRESS_KEY, JSON.stringify({ version: 1, levels: { L1: null } }));
    expect(new Progress(store, IDS).stars('L1')).toBe(0);
  });
});
