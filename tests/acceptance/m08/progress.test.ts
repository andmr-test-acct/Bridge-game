// M8 acceptance: hint counts belong to progress (AC-M8-03), which design is best and when the badge shows (AC-M8-15),
// and saved data from before M8 (AC-M8-17).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions), src/storage/progress.ts:
//   Progress gains
//     hintsRevealed(id): number      the level's saved count (0 when none, or when the saved value isn't a whole
//                                    number ≥ 0)
//     revealHint(id): void           adds one and saves straight away
//     assisted(id): boolean          true exactly when the level's best design is assisted
//   recordResult(id, { stars, cost, design }) reads whether the pass was assisted from design.origin === 'solution'.
//   BestDesign gains `assisted?: boolean`. Each saved level record gains an optional `hints` (a whole number).
//   PROGRESS_VERSION stays 1 (decision 9).
//   isBetter(candidate, current) accepts an optional `assisted` on both sides (missing = false): more stars first,
//   then own before assisted, then lower cost; ties keep the current best (decision 2).
// src/game.ts: Game gains
//     revealHint(): void             reveals the current level's next hint; never more than the level has
//     revealedHints(): string[]      the current level's revealed hints, in order (a saved count above the level's
//                                    number of hints reads as all of them)
//   ResultInfo gains `assisted: boolean` and `hintsUsed: number` (the level's count when the run is scored).
// SimResult gains no fields in M8.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { emptyDesign, type Design } from '../../../src/core/design';
import { Game, type ResultInfo } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { isBetter, Progress, PROGRESS_KEY, PROGRESS_VERSION, type BestDesign } from '../../../src/storage/progress';
import { REPO_ROOT } from '../../support/repo';

type ProgressM8 = Progress & { hintsRevealed(id: string): number; revealHint(id: string): void; assisted(id: string): boolean };
type GameM8 = Game & { revealHint(): void; revealedHints(): string[] };
type ResultM8 = ResultInfo & { assisted: boolean; hintsUsed: number };
type Ranked = { stars: number; cost: number; assisted?: boolean };
const isBetterM8 = isBetter as (candidate: Ranked, current: Ranked | null) => boolean;
const bestAssisted = (b: BestDesign | null) => (b as (BestDesign & { assisted?: boolean }) | null)?.assisted ?? false;
const originOf = (d: Design | null | undefined): unknown => (d as (Design & { origin?: unknown }) | null | undefined)?.origin;

const IDS = ['L1', 'L2', 'L3'];
const STARTER_IDS = LEVELS.map((l) => l.id);
const hintsOfLevel = (i: number) => (LEVELS[i] as { hints?: string[] }).hints ?? [];

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}
const saved = (store: ReturnType<typeof memoryStorage>) => JSON.parse(store.getItem(PROGRESS_KEY)!);
const progressOn = (store: ReturnType<typeof memoryStorage> | null, ids = IDS) => new Progress(store, ids) as ProgressM8;

/** A distinguishable own design, and the same marked as a loaded solution. */
const own = (n: number): Design => ({ ...emptyDesign(), joints: [{ id: `J${n}`, x: n, y: 0 }] });
const solution = (n: number): Design => ({ ...own(n), origin: 'solution' }) as Design;

/** Run the current test to its end, as the app's frame loop does, and return the result panel's content. */
function runToEnd(game: Game): ResultM8 {
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result as ResultM8;
}

describe('AC-M8-03: hint counts belong to progress', () => {
  it('AC-M8-03: revealHint adds one to the level’s count and saves it straight away; hintsRevealed returns it', () => {
    const store = memoryStorage();
    const p = progressOn(store);
    expect(p.hintsRevealed('L1')).toBe(0);
    p.revealHint('L1');
    expect(p.hintsRevealed('L1')).toBe(1);
    expect(saved(store).levels.L1.hints, 'saved at once, in the level record').toBe(1);
    p.revealHint('L1');
    expect(saved(store).levels.L1.hints).toBe(2);
    expect([p.hintsRevealed('L1'), p.hintsRevealed('L2')], 'counted per level').toEqual([2, 0]);
    expect(progressOn(store).hintsRevealed('L1'), 'a new Progress on the same storage reads it').toBe(2);
    expect(saved(store).version).toBe(PROGRESS_VERSION);
  });

  it('AC-M8-03: the game never reveals more than the level has, and nothing lowers the count', () => {
    const store = memoryStorage();
    const game = new Game(undefined, progressOn(store, STARTER_IDS)) as GameM8;
    const p = game.progress as ProgressM8;
    game.openLevel(0);
    const texts = hintsOfLevel(0);
    expect(texts, 'fixture check: First crossing has 3 hints (AC-M8-11)').toHaveLength(3);
    game.revealHint();
    expect(game.revealedHints()).toEqual(texts.slice(0, 1));
    for (let i = 0; i < 5; i++) game.revealHint();
    expect(p.hintsRevealed(LEVELS[0].id)).toBe(3);
    expect(game.revealedHints()).toEqual(texts);

    // Testing, leaving and coming back, and playing again never lower it.
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    runToEnd(game);
    game.leaveResult('levels');
    game.openLevel(0);
    game.navigate('menu');
    game.openLevel(0);
    expect(p.hintsRevealed(LEVELS[0].id)).toBe(3);
    expect(game.revealedHints()).toEqual(texts);
    expect(progressOn(store, STARTER_IDS).hintsRevealed(LEVELS[0].id)).toBe(3);
  });

  it('AC-M8-03: when a run is scored, ResultInfo.hintsUsed is the level’s count at that moment', () => {
    const game = new Game(undefined, progressOn(memoryStorage(), STARTER_IDS)) as GameM8;
    game.openLevel(0);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 0, assisted: false });
    game.leaveResult('back');
    game.revealHint();
    game.revealHint();
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 2, assisted: false });
    game.leaveResult('back');
    game.revealHint();
    expect(runToEnd(game).hintsUsed).toBe(3);
  });

  it('AC-M8-03: SimResult gains no fields in M8', () => {
    const game = new Game(undefined, progressOn(memoryStorage(), STARTER_IDS)) as GameM8;
    game.openLevel(0);
    game.revealHint();
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    runToEnd(game);
    expect(Object.keys(game.test!.sim.result()).sort()).toEqual(['broken', 'duration', 'failure', 'maxDeflection', 'outcome', 'peakUtilisation', 'reason']);
  });
});

describe('AC-M8-15: which design is best, and when the badge shows', () => {
  // Assumes decision 2: the badge clears only with an own pass at least as good in stars.
  it('AC-M8-15: isBetter ranks more stars first, then own before assisted, then lower cost; ties keep the current', () => {
    const mine = (stars: number, cost: number): Ranked => ({ stars, cost });
    const assisted = (stars: number, cost: number): Ranked => ({ stars, cost, assisted: true });
    // The table's rows: (saved best, new pass) → is the new pass better?
    expect(isBetterM8(assisted(2, 1800), null), 'none → assisted ★★').toBe(true);
    expect(isBetterM8(mine(1, 1000), assisted(2, 1800)), 'assisted ★★ → own ★').toBe(false);
    expect(isBetterM8(mine(2, 2500), assisted(2, 1800)), 'assisted ★★ → own ★★ at a higher cost').toBe(true);
    expect(isBetterM8(mine(2, 1800), assisted(2, 1800)), 'assisted ★★ → own ★★ at the same cost').toBe(true);
    expect(isBetterM8(assisted(3, 1500), mine(2, 2000)), 'own ★★ → assisted ★★★').toBe(true);
    expect(isBetterM8(assisted(2, 1800), mine(2, 2000)), 'own ★★ $2,000 → assisted ★★ $1,800').toBe(false);
    expect(isBetterM8(mine(2, 1900), mine(2, 2000)), 'own ★★ $2,000 → own ★★ $1,900').toBe(true);
    // Among assisted designs, the usual rules.
    expect(isBetterM8(assisted(2, 1700), assisted(2, 1800))).toBe(true);
    expect(isBetterM8(assisted(2, 1800), assisted(2, 1800)), 'a tie keeps the current').toBe(false);
    expect(isBetterM8({ stars: 2, cost: 1800, assisted: false }, assisted(2, 1800)), 'assisted: false is own').toBe(true);
    expect(isBetterM8(assisted(0, 10), null), 'a failed attempt is never best').toBe(false);
  });

  it('AC-M8-15: the M6 cases, without assisted, give the same answers as before', () => {
    expect(isBetter({ stars: 1, cost: 5000 }, null)).toBe(true);
    expect(isBetter({ stars: 2, cost: 5000 }, { stars: 1, cost: 1000 })).toBe(true);
    expect(isBetter({ stars: 1, cost: 1000 }, { stars: 2, cost: 5000 })).toBe(false);
    expect(isBetter({ stars: 2, cost: 3500 }, { stars: 2, cost: 3900 })).toBe(true);
    expect(isBetter({ stars: 2, cost: 3900 }, { stars: 2, cost: 3900 })).toBe(false);
    expect(isBetter({ stars: 0, cost: 10 }, null)).toBe(false);
  });

  // Assumes decision 2 (the badge clears with an own pass at ≥ the stars) and decision 1 (assisted = origin 'solution').
  const table: [string, null | [Design, 1 | 2 | 3, number], [Design, 1 | 2 | 3, number], { stars: number; cost: number; assisted: boolean; design: Design }][] = [
    ['none → assisted ★★', null, [solution(1), 2, 1800], { stars: 2, cost: 1800, assisted: true, design: solution(1) }],
    ['assisted ★★ → own ★', [solution(1), 2, 1800], [own(2), 1, 1000], { stars: 2, cost: 1800, assisted: true, design: solution(1) }],
    ['assisted ★★ → own ★★ at any cost', [solution(1), 2, 1800], [own(2), 2, 2400], { stars: 2, cost: 2400, assisted: false, design: own(2) }],
    ['own ★★ → assisted ★★★', [own(1), 2, 2000], [solution(2), 3, 1500], { stars: 3, cost: 1500, assisted: true, design: solution(2) }],
    ['own ★★ $2,000 → assisted ★★ $1,800', [own(1), 2, 2000], [solution(2), 2, 1800], { stars: 2, cost: 2000, assisted: false, design: own(1) }],
    ['own ★★ $2,000 → own ★★ $1,900', [own(1), 2, 2000], [own(2), 2, 1900], { stars: 2, cost: 1900, assisted: false, design: own(2) }],
  ];
  for (const [row, first, next, after] of table) {
    it(`AC-M8-15: ${row}: best afterwards ${after.assisted ? 'assisted' : 'own'} ★×${after.stars} at $${after.cost}, badge ${after.assisted ? 'yes' : 'no'}`, () => {
      const store = memoryStorage();
      const p = progressOn(store);
      if (first) p.recordResult('L1', { design: first[0], stars: first[1], cost: first[2] });
      p.recordResult('L1', { design: next[0], stars: next[1], cost: next[2] });
      for (const q of [p, progressOn(store)]) {
        const best = q.best('L1');
        expect(best).toMatchObject({ stars: after.stars, cost: after.cost });
        expect(best!.design.joints).toEqual(after.design.joints);
        expect(bestAssisted(best)).toBe(after.assisted);
        expect(q.assisted('L1'), 'the badge').toBe(after.assisted);
      }
    });
  }

  it('AC-M8-15: stars are still the most ever earned, so assisted stars unlock levels', () => {
    const p = progressOn(memoryStorage());
    p.recordResult('L1', { design: solution(1), stars: 3, cost: 1500 });
    expect(p.stars('L1')).toBe(3);
    expect(p.unlocked('L2'), 'an assisted pass unlocks the next level').toBe(true);
    p.recordResult('L1', { design: own(2), stars: 2, cost: 1600 });
    expect(p.stars('L1')).toBe(3);
    expect(p.assisted('L1'), 'own ★★ doesn’t clear an assisted ★★★').toBe(true);
    p.recordResult('L1', { design: own(3), stars: 3, cost: 1900 });
    expect(p.assisted('L1'), 'own ★★★ clears it').toBe(false);
    expect(p.stars('L1')).toBe(3);
    expect(p.assisted('L2'), 'a level never passed has no badge').toBe(false);
  });

  it('AC-M8-15: a failed run never sets or clears the badge', () => {
    const p = progressOn(memoryStorage());
    p.recordResult('L1', { design: solution(1), stars: 0, cost: 100 });
    expect(p.assisted('L1')).toBe(false);
    p.recordResult('L1', { design: solution(1), stars: 2, cost: 1800 });
    p.recordResult('L1', { design: own(2), stars: 0, cost: 100 });
    expect(p.assisted('L1')).toBe(true);
  });
});

describe('AC-M8-17: saved data from before M8', () => {
  const OLD_TEXT = fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/progress/m8-before-m8.json'), 'utf8');
  const OLD = JSON.parse(OLD_TEXT) as { version: number; levels: Record<string, { stars: number; best: { stars: number; cost: number; design: Design } | null; last: Design | null }> };
  const ids = [...STARTER_IDS, 'sandbox'];

  it('AC-M8-17: (fixture check) the profile is the M6 shape at version 1, with no hints, no assisted and no origin', () => {
    expect(OLD.version).toBe(1);
    expect(OLD_TEXT).not.toMatch(/hints|assisted|origin/);
    expect(Object.keys(OLD.levels)).toEqual(['first-crossing', 'soft-ground', 'sandbox']);
  });

  it('AC-M8-17: it loads with stars, unlocks, last designs and best designs unchanged', () => {
    const store = memoryStorage({ [PROGRESS_KEY]: OLD_TEXT });
    const p = progressOn(store, ids);
    expect(p.available).toBe(true);
    expect(store.getItem(`${PROGRESS_KEY}.corrupt`), 'nothing is put aside').toBeNull();
    expect(STARTER_IDS.map((id) => p.stars(id))).toEqual([3, 1, 0]);
    expect(STARTER_IDS.map((id) => p.unlocked(id))).toEqual([true, true, true]);
    for (const [id, rec] of Object.entries(OLD.levels)) {
      expect(p.last(id), `${id} last`).toEqual(rec.last);
      if (rec.best) {
        expect(p.best(id), `${id} best`).toMatchObject({ stars: rec.best.stars, cost: rec.best.cost });
        expect(p.best(id)!.design, `${id} best design`).toEqual(rec.best.design);
      } else expect(p.best(id)).toBeNull();
    }
  });

  it('AC-M8-17: every level has 0 hints and no badge, and every design is your own', () => {
    const p = progressOn(memoryStorage({ [PROGRESS_KEY]: OLD_TEXT }), ids);
    for (const id of ids) {
      expect(p.hintsRevealed(id), id).toBe(0);
      expect(p.assisted(id), id).toBe(false);
      expect(bestAssisted(p.best(id)), id).toBe(false);
      expect(originOf(p.best(id)?.design), id).toBeUndefined();
      expect(originOf(p.last(id)), id).toBeUndefined();
    }
  });

  it('AC-M8-17: a hints value that isn’t a whole number ≥ 0 reads as 0; the rest of the profile is kept', () => {
    for (const bad of [-1, 1.5, '2', null, true, {}, [1], 'lots']) {
      const data = structuredClone(OLD) as { levels: Record<string, Record<string, unknown>> };
      data.levels['first-crossing'].hints = bad;
      data.levels['soft-ground'].hints = 2;
      const store = memoryStorage({ [PROGRESS_KEY]: JSON.stringify(data) });
      const p = progressOn(store, ids);
      const what = JSON.stringify(bad);
      expect(p.hintsRevealed('first-crossing'), what).toBe(0);
      expect(p.hintsRevealed('soft-ground'), `${what}: other levels keep their count`).toBe(2);
      expect(p.stars('first-crossing'), what).toBe(3);
      expect(p.best('first-crossing')?.cost, what).toBe(1821);
      expect(p.last('first-crossing'), what).toEqual(OLD.levels['first-crossing'].last);
      expect(store.getItem(`${PROGRESS_KEY}.corrupt`), `${what}: not put aside`).toBeNull();
    }
  });

  it('AC-M8-17: a count above the level’s number of hints reads as all revealed', () => {
    const data = structuredClone(OLD) as { levels: Record<string, Record<string, unknown>> };
    data.levels['first-crossing'].hints = 7;
    const game = new Game(undefined, progressOn(memoryStorage({ [PROGRESS_KEY]: JSON.stringify(data) }), STARTER_IDS)) as GameM8;
    game.openLevel(0);
    expect(hintsOfLevel(0), 'fixture check: First crossing has 3 hints').toHaveLength(3);
    expect(game.revealedHints()).toEqual(hintsOfLevel(0));
    game.revealHint();
    expect(game.revealedHints()).toEqual(hintsOfLevel(0));
  });

  it('AC-M8-17: data written by M8 reads back unchanged, still at version 1', () => {
    const store = memoryStorage();
    const p = progressOn(store, ids);
    p.revealHint('first-crossing');
    p.revealHint('first-crossing');
    p.recordResult('first-crossing', { design: solution(1), stars: 2, cost: 2000 });
    p.saveLast('first-crossing', solution(1));
    p.recordResult('soft-ground', { design: own(2), stars: 1, cost: 2600 });
    const text = store.getItem(PROGRESS_KEY)!;
    expect(JSON.parse(text).version, 'decision 9: PROGRESS_VERSION stays 1').toBe(1);
    expect(PROGRESS_VERSION).toBe(1);

    const q = progressOn(memoryStorage({ [PROGRESS_KEY]: text }), ids);
    expect(q.hintsRevealed('first-crossing')).toBe(2);
    expect(q.assisted('first-crossing')).toBe(true);
    expect(q.best('first-crossing')).toEqual(p.best('first-crossing'));
    expect(originOf(q.best('first-crossing')!.design)).toBe('solution');
    expect(q.last('first-crossing')).toEqual(solution(1));
    expect(originOf(q.last('first-crossing'))).toBe('solution');
    expect(q.assisted('soft-ground')).toBe(false);
    expect(q.best('soft-ground')).toEqual(p.best('soft-ground'));
    expect([q.stars('first-crossing'), q.stars('soft-ground')]).toEqual([2, 1]);
  });

  it('AC-M8-17: the M6 upgrade from version 0 still works, with no hints and no badges', () => {
    const store = memoryStorage({ [PROGRESS_KEY]: JSON.stringify({ stars: { L1: 3, L2: 1 } }) });
    const p = progressOn(store);
    expect([p.stars('L1'), p.stars('L2'), p.stars('L3')]).toEqual([3, 1, 0]);
    expect(IDS.map((id) => p.hintsRevealed(id))).toEqual([0, 0, 0]);
    expect(IDS.map((id) => p.assisted(id))).toEqual([false, false, false]);
    p.revealHint('L3');
    expect(saved(store).version).toBe(PROGRESS_VERSION);
  });

  it('AC-M8-17: last and best designs saved without origin read as your own', () => {
    const p = progressOn(memoryStorage({ [PROGRESS_KEY]: OLD_TEXT }), ids);
    const game = new Game(undefined, p);
    game.openLevel(0);
    expect(game.editor.design.members, 'fixture check: the saved last design is restored').toEqual(OLD.levels['first-crossing'].last!.members);
    expect(originOf(game.editor.design)).toBeUndefined();
  });
});
