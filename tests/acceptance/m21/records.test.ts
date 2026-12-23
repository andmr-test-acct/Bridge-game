// M21 acceptance: one damaged level record doesn't lose the others (AC-M21-03). Node only.
import { describe, expect, it } from 'vitest';
import { Progress } from '../../../src/storage/progress';
import { bestOf, COPY, GOOD, GOOD2, KEY, levelsIn, store, type Json } from './support/saves';

const IDS = ['L1', 'L2', 'L3', 'L4'];
const RECORDS: readonly (readonly [string, unknown])[] = [
  ['null', null],
  ['the number 5', 5],
  ['the text "x"', 'x'],
  ['a list', []],
];

/** Three levels passed with a hint and designs, as the game saves them, then L2's record replaced. */
function damaged(record: unknown, passedLevels: readonly string[] = ['L1', 'L2', 'L3']) {
  const s = store();
  const p = new Progress(s, IDS);
  for (const [i, id] of passedLevels.entries()) {
    p.revealHint(id);
    p.saveLast(id, GOOD2);
    p.recordResult(id, { stars: (i === 0 ? 3 : 2) as 2 | 3, cost: 1000 + i, design: GOOD });
  }
  const levels = levelsIn(s) as Record<string, unknown>;
  levels.L2 = record;
  const text = JSON.stringify({ version: 1, levels });
  s.data.set(KEY, text);
  s.ops.length = 0;
  return { s, text, p: new Progress(s, IDS) };
}

describe('AC-M21-03: the other levels keep what they had', () => {
  it.each(RECORDS)("AC-M21-03: a level record that is %s keeps the other two levels' stars, hints and designs", (_name, record) => {
    const { p } = damaged(record);
    for (const [id, stars, cost] of [['L1', 3, 1000], ['L3', 2, 1002]] as const) {
      expect([p.stars(id), p.ownStars(id), p.hintsRevealed(id)], id).toEqual([stars, stars, 1]);
      expect(p.last(id), id).toEqual(GOOD2);
      expect(p.best(id), id).toEqual(bestOf(GOOD, stars, cost));
    }
  });

  it.each(RECORDS)('AC-M21-03: a level record that is %s reads as never played', (_name, record) => {
    const { p } = damaged(record);
    expect([p.stars('L1'), p.stars('L3')], 'the levels around it are still there').toEqual([3, 2]);
    expect([p.stars('L2'), p.ownStars('L2'), p.assistedStars('L2'), p.hintsRevealed('L2')]).toEqual([0, 0, 0, 0]);
    expect(p.last('L2')).toBeNull();
    expect(p.best('L2')).toBeNull();
  });

  it.each(RECORDS)('AC-M21-03: after a record that is %s, the damaged level and the passed level after it are open', (_name, record) => {
    const { p } = damaged(record);
    expect([p.unlocked('L2'), p.unlocked('L3')]).toEqual([true, true]);
  });

  it.each(RECORDS)('AC-M21-03: after a record that is %s, a level with no star straight after it is locked until you pass the damaged one again', (_name, record) => {
    const { p } = damaged(record, ['L1', 'L2']);
    expect([p.stars('L1'), p.unlocked('L2'), p.unlocked('L3')]).toEqual([3, true, false]);
    p.recordResult('L2', { stars: 1, cost: 10, design: GOOD });
    expect(p.unlocked('L3')).toBe(true);
  });

  it.each(RECORDS)('AC-M21-03: a record that is %s does not make the save unreadable: it stays in its own key', (_name, record) => {
    const { s, text } = damaged(record);
    expect(s.data.get(KEY)).toBe(text);
  });

  it.each([
    ['null', null],
    ['the number 5', 5],
    ['a list', [] as Json[]],
  ])('AC-M21-03: a save whose `levels` is %s is still unreadable, and is put aside', (_name, levels) => {
    const text = JSON.stringify({ version: 1, levels });
    const s = store(text);
    const p = new Progress(s, IDS);
    expect(p.stars('L1')).toBe(0);
    expect(s.data.get(COPY)).toBe(text);
  });
});
