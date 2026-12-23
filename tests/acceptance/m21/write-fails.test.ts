// M21 acceptance: a write that fails (AC-M21-06). Node only. What you see is in AC-M21-07 (notice.spec.ts): Progress has no
// named way to say that a save "counts as failed", so these tests check what is stored, kept and thrown.
import { describe, expect, it } from 'vitest';
import { Progress } from '../../../src/storage/progress';
import { GOOD, GOOD2, KEY, levelsIn, quota, record, save, security, store } from './support/saves';

const IDS = ['L1', 'L2', 'L3'];
const SAVED = save({ L1: record(1, GOOD) });
const ERRORS = [
  ['a quota error', quota],
  ['a security error', security],
] as const;
const WRITES: readonly (readonly [string, (p: Progress) => void, (p: Progress) => void])[] = [
  ['an edit', (p) => p.saveLast('L1', GOOD2), (p) => expect(p.last('L1')).toEqual(GOOD2)],
  ['a result', (p) => p.recordResult('L1', { stars: 3, cost: 100, design: GOOD2 }), (p) => expect([p.stars('L1'), p.best('L1')?.cost]).toEqual([3, 100])],
  ['a revealed hint', (p) => p.revealHint('L1'), (p) => expect(p.hintsRevealed('L1')).toBe(1)],
];
const full = () => true;

describe('AC-M21-06: mid-session', () => {
  for (const [errorName, error] of ERRORS) {
    it.each(WRITES)(`AC-M21-06: ${errorName} on %s: the stored text is unchanged, nothing throws, and you keep your progress`, (_name, write, kept) => {
      const s = store(SAVED, error);
      const p = new Progress(s, IDS);
      s.failSet = full;
      expect(() => write(p)).not.toThrow();
      expect(s.data.get(KEY)).toBe(SAVED);
      kept(p);
      expect(p.unlocked('L2')).toBe(true);
    });
  }

  it('AC-M21-06: once writing works, the next change saves everything since the failure', () => {
    const s = store(SAVED);
    const p = new Progress(s, IDS);
    s.failSet = full;
    p.recordResult('L2', { stars: 2, cost: 200, design: GOOD });
    p.revealHint('L3');
    p.saveLast('L1', GOOD2);
    s.failSet = null;
    p.saveLast('L2', GOOD2);
    const levels = levelsIn(s);
    expect([levels.L1.last, levels.L2.stars, levels.L2.last, levels.L3.hints]).toEqual([GOOD2, 2, GOOD2, 1]);
  });

  it('AC-M21-06: full at start-up: your stars, unlocks and bridges are there as usual', () => {
    const s = store(save({ L1: record(3, GOOD, { stars: 3, cost: 100, design: GOOD }, 2) }));
    s.failSet = full;
    const p = new Progress(s, IDS);
    expect([p.stars('L1'), p.hintsRevealed('L1'), p.unlocked('L2')]).toEqual([3, 2, true]);
    expect(p.last('L1')).toEqual(GOOD);
    expect(p.best('L1')?.cost).toBe(100);
  });

  it("AC-M21-06: a read that starts to fail for the guide's key throws nothing and counts as not set", () => {
    const s = store(SAVED);
    s.data.set('bridge-game.guide', 'done');
    const p = new Progress(s, IDS);
    s.failGet = (key) => key === 'bridge-game.guide';
    let done: boolean | 'threw' = 'threw';
    expect(() => (done = p.guideDone)).not.toThrow();
    expect(done).toBe(false);
  });

  it("AC-M21-06: a read that starts to fail for the grid message's key throws nothing and counts as not set", () => {
    const s = store(SAVED);
    s.data.set('bridge-game.grid', 'L1');
    const p = new Progress(s, IDS);
    s.failGet = (key) => key === 'bridge-game.grid';
    let kind = 'threw';
    expect(() => (kind = p.seeGrid('L2'))).not.toThrow();
    expect(kind).toBe('first');
  });
});
