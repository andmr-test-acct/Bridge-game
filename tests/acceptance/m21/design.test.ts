// M21 acceptance: a damaged design is left out, and the rest of the level stays (AC-M21-01). Node only.
//
// Contract: src/storage/progress.ts (Progress) and src/ui/start-state.ts (startState), with an injected storage.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PACKS } from '../../../src/levels/packs';
import { Progress } from '../../../src/storage/progress';
import { startState } from '../../../src/ui/start-state';
import { REPO_ROOT } from '../../support/repo';
import { bestOf, DAMAGED, GOOD, record, save, store } from './support/saves';

const IDS = PACKS[0].levels.map((l) => l.id);
const [L1, L2] = IDS;
const open = (level1: unknown) => {
  const s = store(save({ [L1]: level1 }));
  return { s, p: new Progress(s, IDS) };
};

/** A level with 2 stars, a revealed hint, and the given saved bridge and best. */
const passed = (last: unknown, best: unknown) => open(record(2, last, best, 1));

describe('AC-M21-01: a damaged `last` is left out', () => {
  it.each(DAMAGED)('AC-M21-01: last is %s: it reads as no saved bridge, and the stars, hint, unlocks and best stay', (_name, damaged) => {
    const { p } = passed(damaged, bestOf(GOOD, 2, 900));
    let last: unknown = 'not read';
    expect(() => (last = p.last(L1))).not.toThrow();
    expect(last).toBeNull();
    expect([p.stars(L1), p.ownStars(L1), p.hintsRevealed(L1), p.unlocked(L2)]).toEqual([2, 2, 1, true]);
    expect(p.best(L1)).toEqual(bestOf(GOOD, 2, 900));
  });

  it.each(DAMAGED)('AC-M21-01: last is %s, with no star and nothing else saved: startState() says a new player', (_name, damaged) => {
    const { p } = open(record(0, damaged));
    let kind = 'threw';
    expect(() => (kind = startState(p).kind)).not.toThrow();
    expect(kind).toBe('new');
  });
});

const BAD_BESTS: readonly (readonly [string, unknown])[] = [
  ['{}', {}],
  ['the text "x"', 'x'],
  ['cost: null', bestOf(GOOD, 2, null)],
  ['cost: -1', bestOf(GOOD, 3, -1)],
  ['stars: 9', bestOf(GOOD, 9)],
  ['stars: 0', bestOf(GOOD, 0)],
  ...DAMAGED.map(([name, design]) => [`a design that is ${name}`, bestOf(design)] as const),
];

describe('AC-M21-01: a damaged `best` counts as none', () => {
  it.each(BAD_BESTS)('AC-M21-01: best is %s: best() is null, the stars stay, and startState() does not throw', (_name, damaged) => {
    const { p } = passed(null, damaged);
    expect(() => startState(p)).not.toThrow();
    expect(p.best(L1)).toBeNull();
    expect([p.stars(L1), p.ownStars(L1), p.hintsRevealed(L1)]).toEqual([2, 2, 1]);
  });

  it.each(BAD_BESTS)('AC-M21-01: best is %s: your next own pass becomes the best design', (_name, damaged) => {
    const { s, p } = passed(null, damaged);
    p.recordResult(L1, { stars: 1, cost: 900, design: GOOD });
    expect(p.best(L1)).toEqual({ stars: 1, cost: 900, design: GOOD });
    expect(new Progress(s, IDS).best(L1)).toEqual({ stars: 1, cost: 900, design: GOOD });
  });
});

// Read at run time, never copied here.
const bundled = ['src/levels', 'src/levels/world'].flatMap((dir) =>
  fs
    .readdirSync(path.join(REPO_ROOT, dir))
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, dir, f), 'utf8')) as { id: string; reference: unknown }),
);
const preM8 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/progress/m8-before-m8.json'), 'utf8')) as {
  levels: Record<string, { last: unknown; best: { design: unknown } | null }>;
};

describe('AC-M21-01: good designs come back exactly as now', () => {
  it('AC-M21-01: fixture check: all 19 bundled levels have a reference design', () => { // M18d2 revision
    expect(bundled).toHaveLength(19); // M18d2 revision
    expect(bundled.every((l) => !!l.reference)).toBe(true);
  });

  it.each(bundled.map((l) => [l.id, l.reference] as const))('AC-M21-01: the bundled reference of %s comes back, as last and as best', (_id, reference) => {
    const { p } = passed(reference, bestOf(reference));
    expect(p.last(L1)).toEqual(reference);
    expect(p.best(L1)).toEqual(bestOf(reference));
  });

  it.each(Object.entries(preM8.levels))('AC-M21-01: the saved designs of %s from before M8 come back', (id, rec) => {
    const p = new Progress(store(JSON.stringify(preM8)), IDS);
    expect(p.last(id)).toEqual(rec.last);
    expect(p.best(id)).toEqual(rec.best);
  });

  it('AC-M21-01: a readable design that breaks a building rule (a 100 m piece) still comes back', () => {
    const long = { schemaVersion: 1, joints: [{ id: 'J1', x: 100, y: 0 }], members: GOOD.members };
    const { p } = passed(long, bestOf(long));
    expect(p.last(L1)).toEqual(long);
    expect(p.best(L1)).toEqual(bestOf(long));
  });
});
