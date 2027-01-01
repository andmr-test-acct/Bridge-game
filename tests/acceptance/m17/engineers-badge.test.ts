// M17a acceptance: the badge and the line in a real game, with saves and real runs (AC-M17-34, 35, 36).
//
// Contract (docs/acceptance/M17a-engineers-badge.md): `Game.engineerLine` is the win panel's line about the engineer's cost, or '', beside
// M20b's `Game.bestLine`. It isn't in `ResultInfo` (AC-M8-21). The words on their own are in engineer-text.test.ts.
// Revised 2026-12-25 (the user's play-test: AC-M23-23): the gap's new words.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { PROGRESS_KEY, Progress } from '../../../src/storage/progress';
import { startState } from '../../../src/ui/start-state';
import { helped, inSteel, kept, RIVER, RIVER_BRIDGES, roadOnly, savedRecord, type DesignJson, type Raw } from './support/engineer';

type WithLine = Game & { engineerLine: string };
const ids = ALL_LEVELS.map((l) => l.id);
const EARNED = 'Engineer\'s badge earned!';
const HAVE = 'Engineer\'s badge';
const GAP = '$180 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.';
// M23 revision (Clear and honest): a pass that isn't your best says so (AC-M23-59).
const BEST_GAP = `Your best is ${GAP}`;

/** A game on a save from before M17a: one star on the first four levels, and these records. */
function gameWith(records: Readonly<Record<string, Raw>> = {}) {
  const levels = { ...Object.fromEntries(ids.slice(0, 4).map((id) => [id, savedRecord(1, null)])), ...records };
  const data = new Map([[PROGRESS_KEY, JSON.stringify({ version: 1, levels })]]);
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  const progress = new Progress(storage, ids);
  const saved = () => JSON.parse(data.get(PROGRESS_KEY)!) as { version: number; levels: Record<string, Raw & { best: { cost: number } | null }> };
  return { game: new Game(undefined, progress) as WithLine, progress, saved };
}
/** Test a bridge to its result, and give the line. */
function lineFor(game: WithLine, design: DesignJson, id = RIVER): string {
  if (game.result) game.leaveResult('back');
  if (game.level.id !== id) game.openLevel(ids.indexOf(id));
  expect(game.level.id, 'fixture check: the level is open').toBe(id);
  game.editor.restore(structuredClone(design) as never);
  game.startTest();
  for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.engineerLine;
}
const river = (best: number | null, stars: 0 | 1 | 2 | 3 = 3) => ({ [RIVER]: savedRecord(stars, best, kept(RIVER)) });

describe('AC-M17-36: the criterion’s table, on River crossing', () => {
  it('AC-M17-36: the gap, a dearer pass, the badge earned, then kept', () => {
    const { game } = gameWith();
    for (const [cost, line] of [[6392, GAP], [6500, BEST_GAP], [6212, EARNED], [6500, HAVE], [6212, HAVE]] as const) {
      expect(lineFor(game, RIVER_BRIDGES[cost]), `$${cost}`).toBe(line);
      expect(game.result, 'fixture check').toMatchObject({ passed: true, stars: 3, cost, assisted: false });
    }
  });

  it('AC-M17-36: a two-star pass has no line, whatever your best has; nor has one with help, a loss or a bridge over budget', () => {
    for (const best of [6392, 6212]) {
      const { game, progress } = gameWith(river(best));
      expect(lineFor(game, RIVER_BRIDGES[6612]), `two stars, best $${best}`).toBe('');
      expect(game.result, 'fixture check').toMatchObject({ passed: true, stars: 2, cost: 6612 });
      expect(lineFor(game, helped(RIVER_BRIDGES[6212])), `with help, best $${best}`).toBe('');
      expect(game.result, 'fixture check').toMatchObject({ passed: true, stars: 3, assisted: true });
      expect(lineFor(game, inSteel(kept(RIVER), 99)), 'over budget').toBe('');
      expect(game.result, 'fixture check').toMatchObject({ outcome: 'win', passed: false });
      expect(lineFor(game, roadOnly(kept(RIVER))), 'a loss').toBe('');
      expect(game.result, 'fixture check').toMatchObject({ outcome: 'lose' });
      expect(progress.best(RIVER)!.cost, 'your best stays').toBe(best);
      expect(lineFor(game, RIVER_BRIDGES[6500]), 'a three-star pass has one').toBe(best === 6212 ? HAVE : BEST_GAP);
    }
  });

  it('AC-M17-36: the line isn’t in the result itself, which is the same with help and without (AC-M8-21)', () => {
    const { game } = gameWith();
    expect(lineFor(game, RIVER_BRIDGES[6392])).toBe(GAP);
    expect(JSON.stringify(game.result)).not.toMatch(/engineer/i);
  });
});

describe('AC-M17-35: who has the badge', () => {
  it('AC-M17-35: a save from before M17a already has it, so the next pass doesn’t earn it again', () => {
    expect(lineFor(gameWith(river(6212)).game, RIVER_BRIDGES[6212])).toBe(HAVE);
    expect(lineFor(gameWith(river(6392)).game, RIVER_BRIDGES[6212]), 'and one just above hasn’t').toBe(EARNED);
    expect(lineFor(gameWith(river(null, 1)).game, RIVER_BRIDGES[6212]), 'nor has a star with no best cost').toBe(EARNED);
  });

  it('AC-M17-35: a pass with help never earns it; you can still earn it on your own', () => {
    const { game, progress } = gameWith();
    expect(lineFor(game, helped(RIVER_BRIDGES[6212]))).toBe('');
    expect(game.result, 'fixture check: with help').toMatchObject({ assisted: true, stars: 3 });
    expect(progress.best(RIVER), 'no best, so no badge').toBeNull();
    expect(lineFor(game, RIVER_BRIDGES[6212])).toBe(EARNED);
  });

  it('AC-M17-35: a later pass, dearer or with help, never takes it away', () => {
    const { game, saved } = gameWith(river(6212));
    for (const later of [RIVER_BRIDGES[6500], RIVER_BRIDGES[6612], helped(RIVER_BRIDGES[6500])]) {
      lineFor(game, later);
      expect(game.result!.passed, 'fixture check').toBe(true);
      expect(saved().levels[RIVER].best!.cost).toBe(6212);
    }
    expect(lineFor(game, RIVER_BRIDGES[6392])).toBe(HAVE);
  });

  // Revised 2027-01-01 (M37; the user agreed): M37 also saves the bridge of your latest pass.
  it('AC-M17-35: earning it saves nothing new, and the save’s version stays 1', () => {
    const { game, saved } = gameWith(river(6392));
    const before = saved();
    expect(lineFor(game, RIVER_BRIDGES[6212])).toBe(EARNED);
    const after = saved();
    expect(after.version).toBe(1);
    expect(Object.keys(after)).toEqual(Object.keys(before));
    expect(Object.keys(after.levels[RIVER]).sort()).toEqual([...Object.keys(before.levels[RIVER]), 'lastPass'].sort());
    expect(Object.keys(after.levels[RIVER].best!).sort()).toEqual(['cost', 'design', 'stars']);
  });

  it('AC-M17-35: it changes no star, no star count, no open level, and not what Continue opens', () => {
    const [badge, none] = [6212, 6213].map((best) => gameWith(river(best)));
    const levels = (g: typeof badge) => g.game.levelList().map(({ id, stars, ownStars, assistedStars, unlocked }) => ({ id, stars, ownStars, assistedStars, unlocked }));
    expect(levels(badge)).toEqual(levels(none));
    expect(startState(badge.progress)).toEqual(startState(none.progress));
    expect(startState(badge.progress).next!.id, 'fixture check: there is a next level').toBe('cable-stays');
    // The two saves do differ in the badge.
    expect([badge, none].map((g) => lineFor(g.game, RIVER_BRIDGES[6500]))).toEqual([HAVE, 'Your best is $1 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.']);
  });

  for (const id of ['first-crossing', 'marsh', 'stone-arch'])
    it(`AC-M17-35: ${id}: a pass at the engineer’s cost earns the badge`, () => {
      const { game } = gameWith(Object.fromEntries(ids.slice(0, 10).map((x) => [x, savedRecord(1, null)])));
      expect(lineFor(game, kept(id), id)).toBe(EARNED);
    });
});
