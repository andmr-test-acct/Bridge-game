// M21 acceptance: nothing unreadable is thrown away without a copy, and opening a level writes nothing (AC-M21-04). Node only.
//
// Contract: src/storage/progress.ts with an injected storage; src/game.ts's Game.openLevel/openSandbox for the two checks that
// need a level (a design that doesn't fit, and opening).
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { ALL_LEVELS, PACKS } from '../../../src/levels/packs';
import { Progress } from '../../../src/storage/progress';
import { COPY, GOOD, GOOD2, KEY, levelsIn, record, save, store, UNKNOWN_JOINT, type Store } from './support/saves';

const IDS = ALL_LEVELS.map((l) => l.id);
const [L1, L2] = PACKS[0].levels.map((l) => l.id);
const saveLastOf = (design: unknown, extra: Record<string, unknown> = {}) => save({ [L1]: record(1, design), ...extra });

const PARTS: readonly (readonly [string, string])[] = [
  ['a damaged `last`', saveLastOf({})],
  ['a damaged `best`', save({ [L1]: record(1, null, { stars: 3, cost: 500, design: {} }) })],
  ['a null level record', save({ [L1]: record(1, GOOD), [L2]: null })],
];
const WRITES: readonly (readonly [string, (p: Progress) => void])[] = [
  ['an edit', (p) => p.saveLast(L1, GOOD2)],
  ['a result', (p) => p.recordResult(L1, { stars: 2, cost: 100, design: GOOD })],
  ['a revealed hint', (p) => p.revealHint(L1)],
];

/** The copy was written, with exactly `text`, before the save's own key was written. */
function expectCopiedFirst(s: Store, text: string): void {
  expect(s.data.get(COPY), 'the copy holds the exact text').toBe(text);
  expect(s.ops.indexOf(`set ${COPY}`), 'the copy was tried').toBeGreaterThanOrEqual(0);
  expect(s.ops.indexOf(`set ${COPY}`), 'the copy comes first').toBeLessThan(s.ops.indexOf(`set ${KEY}`));
}

describe('AC-M21-04: the copy comes before the first write that would drop the part', () => {
  it.each(PARTS)('AC-M21-04: a save with %s stays in its own key until something is saved', (_name, text) => {
    const s = store(text);
    const p = new Progress(s, IDS);
    expect(p.stars(L1), 'the rest of the save was read').toBe(1);
    expect(s.data.get(KEY)).toBe(text);
  });

  it.each(PARTS)('AC-M21-04: with %s, the exact text is copied to .corrupt before the first write', (_name, text) => {
    const s = store(text);
    new Progress(s, IDS).saveLast(L1, GOOD2);
    expectCopiedFirst(s, text);
    expect(levelsIn(s)[L1].last).toEqual(GOOD2);
  });

  it.each(WRITES)('AC-M21-04: when the first write is %s, the copy still comes first', (_name, write) => {
    const text = saveLastOf({});
    const s = store(text);
    write(new Progress(s, IDS));
    expectCopiedFirst(s, text);
  });

  it('AC-M21-04: a damaged save is copied once, not at every edit', () => {
    const s = store(saveLastOf({}));
    const p = new Progress(s, IDS);
    for (const [, write] of WRITES) write(p);
    p.saveLast(L1, GOOD);
    expect(s.ops.filter((o) => o === `set ${COPY}`)).toHaveLength(1);
  });

  it('AC-M21-04: a later damaged save replaces the copy', () => {
    const s = store(saveLastOf({}));
    new Progress(s, IDS).saveLast(L1, GOOD);
    const later = saveLastOf(5);
    s.data.set(KEY, later);
    new Progress(s, IDS).saveLast(L1, GOOD2);
    expect(s.data.get(COPY)).toBe(later);
  });
});

const UNCOPYABLE: readonly (readonly [string, string])[] = [
  ['a damaged `last`', saveLastOf({})],
  ['a null level record', save({ [L1]: record(1, GOOD), [L2]: null })],
  ['a wholly unreadable save', '{"version": 1, "levels": [oops'],
];
const noCopy = (text: string) => {
  const s = store(text);
  s.failSet = (key) => key === COPY;
  return { s, p: new Progress(s, IDS) };
};

describe('AC-M21-04: if the copy cannot be written, nothing is overwritten', () => {
  it.each(UNCOPYABLE)('AC-M21-04: with %s and a copy that fails, the save is left as it was and play goes on', (_name, text) => {
    const { s, p } = noCopy(text);
    expect(() => {
      p.saveLast(L1, GOOD2);
      p.recordResult(L1, { stars: 2, cost: 100, design: GOOD });
    }).not.toThrow();
    expect(s.data.get(KEY)).toBe(text);
    expect(p.last(L1)).toEqual(GOOD2);
    expect(p.unlocked(L2)).toBe(true);
  });

  it.each(UNCOPYABLE)('AC-M21-04: with %s, the copy is tried again at the next change, and the save then works', (_name, text) => {
    const { s, p } = noCopy(text);
    p.saveLast(L1, GOOD);
    s.failSet = null;
    p.saveLast(L2, GOOD2);
    expect(s.data.get(COPY)).toBe(text);
    const levels = levelsIn(s);
    expect([levels[L1].last, levels[L2].last]).toEqual([GOOD, GOOD2]);
  });
});

/** A game whose saved progress is `text`, with the storage's history cleared once it has loaded. */
function game(text: string) {
  const s = store(text);
  const g = new Game(undefined, new Progress(s, IDS));
  s.ops.length = 0;
  return { s, g };
}
const progressWrites = (s: Store) => s.ops.filter((o) => o.endsWith(KEY) || o.endsWith(COPY));
const addRoad = (g: Game) => expect(g.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road').ok, 'fixture check: a piece can be laid').toBe(true);

describe('AC-M21-04: a readable design that does not fit its level', () => {
  it('AC-M21-04: the level opens empty', () => {
    const { g } = game(saveLastOf(UNKNOWN_JOINT));
    expect(() => g.openLevel(0)).not.toThrow();
    expect(g.editor.design.members).toEqual([]);
    expect(g.editor.design.joints).toEqual([]);
  });

  it('AC-M21-04: the exact text is copied before the first write after the level opened empty', () => {
    const text = saveLastOf(UNKNOWN_JOINT);
    const { s, g } = game(text);
    g.openLevel(0);
    addRoad(g);
    expectCopiedFirst(s, text);
    expect((levelsIn(s)[L1].last as { members: unknown[] }).members).toHaveLength(1);
  });
});

describe('AC-M21-04: opening a level writes nothing', () => {
  it.each([
    ['a good saved bridge', saveLastOf(GOOD)],
    ['a damaged saved bridge', saveLastOf({ ...GOOD, schemaVersion: 2 })],
    ['a saved bridge that does not fit', saveLastOf(UNKNOWN_JOINT)],
    ['no saved bridge', save({ [L1]: record(1) })],
  ])('AC-M21-04: opening a level with %s writes neither the progress nor its copy', (_name, text) => {
    const { s, g } = game(text);
    expect(() => g.openLevel(0)).not.toThrow();
    expect(progressWrites(s)).toEqual([]);
  });

  it('AC-M21-04: opening the sandbox with a good saved bridge writes neither', () => {
    const { s, g } = game(save({ sandbox: record(0, GOOD) }));
    g.openSandbox();
    expect(progressWrites(s)).toEqual([]);
  });

  it('AC-M21-04: the first change after opening is saved, as now', () => {
    const { s, g } = game(save({ [L1]: record(1) }));
    g.openLevel(0);
    addRoad(g);
    expect((levelsIn(s)[L1].last as { members: unknown[] }).members).toHaveLength(1);
    expect(s.data.has(COPY)).toBe(false);
  });
});
