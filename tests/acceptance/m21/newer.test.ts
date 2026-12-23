// M21 acceptance: a save from a newer version is kept, and never overwritten (AC-M21-05). Node only.
import { describe, expect, it } from 'vitest';
import { Progress } from '../../../src/storage/progress';
import { COPY, GOOD, KEY, record, save, store, type Store } from './support/saves';

const IDS = ['L1', 'L2', 'L3'];
const NEWER: readonly (readonly [string, string])[] = [
  ['version 2 with levels', save({ L1: record(3, GOOD), L2: record(2) }, 2)],
  ['version 2 without levels', JSON.stringify({ version: 2 })],
  ['version 3 with levels', save({ L1: record(3) }, 3)],
  ['version 3 without levels', JSON.stringify({ version: 3, shiny: true })],
];

/** A passed level, a revealed hint and an edit. */
function play(p: Progress): void {
  p.recordResult('L1', { stars: 2, cost: 100, design: GOOD });
  p.revealHint('L2');
  p.saveLast('L2', GOOD);
}
const untouched = (s: Store, text: string) => {
  expect(s.data.get(KEY)).toBe(text);
  expect(s.data.has(COPY), 'nothing is written to .corrupt').toBe(false);
  expect(s.ops.filter((o) => o.startsWith('remove') || o === `set ${KEY}` || o === `set ${COPY}`), 'nothing is written or removed').toEqual([]);
};

describe('AC-M21-05: a newer save', () => {
  it.each(NEWER)('AC-M21-05: %s: you start fresh, passes still unlock, and a reload starts fresh again', (_name, text) => {
    const s = store(text);
    const p = new Progress(s, IDS);
    expect(IDS.map((id) => [p.stars(id), p.unlocked(id)])).toEqual([[0, true], [0, false], [0, false]]);
    p.recordResult('L1', { stars: 1, cost: 100, design: GOOD });
    expect(p.unlocked('L2')).toBe(true);
    const again = new Progress(s, IDS);
    expect([again.stars('L1'), again.unlocked('L2')]).toEqual([0, false]);
  });

  it.each(NEWER)('AC-M21-05: %s: after a pass, a hint and an edit, the saved text is the same', (_name, text) => {
    const s = store(text);
    play(new Progress(s, IDS));
    untouched(s, text);
  });

  it.each([
    ['an edit', (p: Progress) => p.saveLast('L1', GOOD)],
    ['a result', (p: Progress) => p.recordResult('L1', { stars: 2, cost: 100, design: GOOD })],
    ['a revealed hint', (p: Progress) => p.revealHint('L1')],
  ])('AC-M21-05: another tab saves a newer version while you play: %s leaves it alone', (_name, write) => {
    const s = store(save({ L1: record(1) }));
    const p = new Progress(s, IDS);
    const newer = save({ L1: record(3) }, 2);
    s.data.set(KEY, newer);
    s.ops.length = 0;
    write(p);
    untouched(s, newer);
  });

  it('AC-M21-05: once a newer save has been seen, nothing more is saved until you reload', () => {
    const s = store(save({ L1: record(1) }));
    const p = new Progress(s, IDS);
    s.data.set(KEY, save({}, 2));
    p.saveLast('L1', GOOD);
    const older = save({ L1: record(2) });
    s.data.set(KEY, older);
    p.saveLast('L1', GOOD);
    p.revealHint('L1');
    expect(s.data.get(KEY)).toBe(older);
  });

  it("AC-M21-05: the guide's and the grid message's own keys still work", () => {
    const s = store(save({}, 2));
    const p = new Progress(s, IDS);
    p.guideDone = true;
    expect([p.seeGrid('L1'), p.seeGrid('L2'), p.seeGrid('L1')]).toEqual(['first', 'again', '']);
    const again = new Progress(s, IDS);
    expect(again.guideDone).toBe(true);
    expect(again.seeGrid('L1')).toBe('');
  });

  it.each([
    ['1.5', 1.5],
    ['-1', -1],
    ['the text "1"', '1'],
  ])('AC-M21-05: version %s is unreadable, not newer, and is put aside as today', (_name, version) => {
    const text = save({ L1: record(3) }, version);
    const s = store(text);
    const p = new Progress(s, IDS);
    expect(p.stars('L1')).toBe(0);
    expect(s.data.get(COPY)).toBe(text);
  });
});
