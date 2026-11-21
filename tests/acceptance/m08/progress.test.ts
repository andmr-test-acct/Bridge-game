// M8 acceptance: hint counts belong to progress (AC-M8-03), when the badge is set and cleared (AC-M8-15), and saved
// data from before M8 (AC-M8-17).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions), src/storage/progress.ts:
//   Progress gains
//     hintsRevealed(id): number      the level's saved count, 0 to 4 (a saved value that isn't a whole number from 0
//                                    to 4 reads as 0)
//     revealHint(id): void           adds one, up to 4, and saves straight away
//     assisted(id): boolean          the level's badge (a saved value that isn't true or false reads as false)
//   recordResult(id, { stars, cost, design, assisted }) gains `assisted` (passed in: the visit rule can't be read from
//   the design). An assisted pass (★ or more) sets the badge; an own pass with ★★ or ★★★ clears it; an own ★ pass
//   leaves it; a run with 0 stars changes nothing. Open question 1 (assumed): an assisted pass doesn't set the badge
//   on a level you have already passed on your own at ★★ or more.
//   isBetter and BestDesign are unchanged (AC-M6-16). Each saved level record gains optional `hints` and `assisted`.
//   PROGRESS_VERSION stays 1 (decision 9).
// src/game.ts (see visit.test.ts): Game.revealHint(), answerConfirm(ok), toggleGuide(kind), hintsRevealed(), confirm.
//   ResultInfo gains `assisted` and `hintsUsed` (the level's count when the run is scored; all four tiers count).
// SimResult gains no fields in M8.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { emptyDesign, type Design } from '../../../src/core/design';
import { Game, type ResultInfo } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { isBetter, Progress, PROGRESS_KEY, PROGRESS_VERSION, type BestDesign } from '../../../src/storage/progress';
import { REPO_ROOT } from '../../support/repo';

type Stars = 0 | 1 | 2 | 3;
type ProgressM8 = {
  readonly available: boolean;
  stars(id: string): Stars;
  unlocked(id: string): boolean;
  best(id: string): BestDesign | null;
  last(id: string): Design | null;
  saveLast(id: string, design: Design): void;
  recordResult(id: string, r: { stars: Stars; cost: number; design: Design; assisted: boolean }): void;
  hintsRevealed(id: string): number;
  revealHint(id: string): void;
  assisted(id: string): boolean;
};
type GameM8 = Game & {
  readonly confirm: null | 'partial' | 'full';
  readonly guide: 'off' | 'partial' | 'full';
  revealHint(): void;
  answerConfirm(ok: boolean): void;
  toggleGuide(kind: 'partial' | 'full'): void;
  hintsRevealed(): number;
};
type ResultM8 = ResultInfo & { assisted: boolean; hintsUsed: number };
const originOf = (d: Design | null | undefined): unknown => (d as (Design & { origin?: unknown }) | null | undefined)?.origin;

const IDS = ['L1', 'L2', 'L3'];
const STARTER_IDS = LEVELS.map((l) => l.id);

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}
type Store = ReturnType<typeof memoryStorage>;
const saved = (store: Store) => JSON.parse(store.getItem(PROGRESS_KEY)!);
const progressOn = (store: Store | null, ids = IDS) => new Progress(store, ids) as unknown as ProgressM8;
const gameOn = (p: ProgressM8) => new Game(undefined, p as unknown as Progress) as GameM8;

/** A distinguishable own design, and the same marked as a loaded solution. */
const own = (n: number): Design => ({ ...emptyDesign(), joints: [{ id: `J${n}`, x: n, y: 0 }] });
const solution = (n: number): Design => ({ ...own(n), origin: 'solution' }) as Design;

/** Press Hint once, accepting the confirmation if it asks. */
function reveal(game: GameM8) {
  game.revealHint();
  if (game.confirm) game.answerConfirm(true);
}

/** Run the current test to its end, as the app's frame loop does, and return the result panel's content. */
function runToEnd(game: Game): ResultM8 {
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result as ResultM8;
}

describe('AC-M8-03: hint counts belong to progress', () => {
  it('AC-M8-03: revealHint adds one, up to 4, and saves it straight away; hintsRevealed returns it', () => {
    const store = memoryStorage();
    const p = progressOn(store);
    expect(p.hintsRevealed('L1')).toBe(0);
    p.revealHint('L1');
    expect(p.hintsRevealed('L1')).toBe(1);
    expect(saved(store).levels.L1.hints, 'saved at once, in the level record').toBe(1);
    for (let i = 0; i < 5; i++) p.revealHint('L1');
    expect(p.hintsRevealed('L1'), 'never above 4').toBe(4);
    expect(saved(store).levels.L1.hints).toBe(4);
    expect(p.hintsRevealed('L2'), 'counted per level').toBe(0);
    expect(progressOn(store).hintsRevealed('L1'), 'a new Progress on the same storage reads it').toBe(4);
    expect(saved(store).version).toBe(PROGRESS_VERSION);
  });

  it('AC-M8-03: the game reveals one hint per press, never past 4; guides, tests and leaving never change the count', () => {
    const store = memoryStorage();
    const game = gameOn(progressOn(store, STARTER_IDS));
    const p = game.progress as unknown as ProgressM8;
    const id = LEVELS[0].id;
    game.openLevel(0);
    const counts: number[] = [];
    for (let i = 0; i < 6; i++) {
      reveal(game);
      counts.push(p.hintsRevealed(id));
    }
    expect(counts).toEqual([1, 2, 3, 4, 4, 4]);
    expect(game.hintsRevealed()).toBe(4);

    // Showing and hiding the guides.
    game.toggleGuide('partial');
    game.toggleGuide('full');
    game.toggleGuide('full');
    expect(p.hintsRevealed(id)).toBe(4);

    // Testing, leaving and coming back.
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    runToEnd(game);
    game.leaveResult('levels');
    game.openLevel(0);
    game.navigate('menu');
    game.openLevel(0);
    expect(p.hintsRevealed(id)).toBe(4);
    expect(game.hintsRevealed()).toBe(4);
    expect(progressOn(store, STARTER_IDS).hintsRevealed(id)).toBe(4);
  });

  it('AC-M8-03: a cancelled confirmation reveals nothing', () => {
    const game = gameOn(progressOn(memoryStorage(), STARTER_IDS));
    game.openLevel(0);
    game.revealHint();
    game.revealHint();
    game.revealHint();
    expect(game.confirm, 'hint 3 asks first').toBe('partial');
    expect(game.hintsRevealed()).toBe(2);
    game.answerConfirm(false);
    expect(game.confirm).toBeNull();
    expect(game.hintsRevealed()).toBe(2);
  });

  it('AC-M8-03: when a run is scored, ResultInfo.hintsUsed is the level’s count at that moment; all four tiers count', () => {
    const game = gameOn(progressOn(memoryStorage(), STARTER_IDS));
    game.openLevel(0);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 0 });
    game.leaveResult('back');
    reveal(game);
    reveal(game);
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 2 });
    game.leaveResult('back');
    reveal(game);
    reveal(game);
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 4 });
  });

  it('AC-M8-03: SimResult gains no fields in M8', () => {
    const game = gameOn(progressOn(memoryStorage(), STARTER_IDS));
    game.openLevel(0);
    for (let i = 0; i < 4; i++) reveal(game);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    runToEnd(game);
    expect(Object.keys(game.test!.sim.result()).sort()).toEqual(['broken', 'duration', 'failure', 'maxDeflection', 'outcome', 'peakUtilisation', 'reason']);
  });
});

describe('AC-M8-15: when the badge is set and cleared', () => {
  type Pass = { stars: Stars; assisted: boolean; cost?: number };
  const record = (p: ProgressM8, passes: Pass[]) =>
    passes.forEach((r, i) => p.recordResult('L1', { stars: r.stars, cost: r.cost ?? 2000 - i, design: r.assisted ? solution(i) : own(i), assisted: r.assisted }));

  // [row, passes before, the pass, badge afterwards, stars shown]
  const table: [string, Pass[], Pass, boolean, Stars][] = [
    ['no badge, never passed → assisted ★', [], { stars: 1, assisted: true }, true, 1],
    ['badge → own ★', [{ stars: 2, assisted: true }], { stars: 1, assisted: false }, true, 2],
    // Assumes open question 2: an own ★★ pass clears a badge from an assisted ★★★, and the tile keeps ★★★.
    ['badge (from an assisted ★★★) → own ★★', [{ stars: 3, assisted: true }], { stars: 2, assisted: false }, false, 3],
    ['badge → own ★★★', [{ stars: 2, assisted: true }], { stars: 3, assisted: false }, false, 3],
    ['badge → assisted ★★', [{ stars: 3, assisted: true }], { stars: 2, assisted: true }, true, 3],
    ['badge → failed run', [{ stars: 2, assisted: true }], { stars: 0, assisted: false }, true, 2],
    ['badge → failed assisted run', [{ stars: 2, assisted: true }], { stars: 0, assisted: true }, true, 2],
    ['no badge (own ★ earlier) → assisted ★★', [{ stars: 1, assisted: false }], { stars: 2, assisted: true }, true, 2],
    // Assumes open question 1: help on a level already passed on your own at ★★ or more doesn't set the badge.
    // (The criteria's table row "no badge (own ★★★ earlier) → assisted ★★" says yes; this is the open question.)
    ['no badge (own ★★★ earlier) → assisted ★★', [{ stars: 3, assisted: false }], { stars: 2, assisted: true }, false, 3],
    ['no badge, never passed → failed assisted run', [], { stars: 0, assisted: true }, false, 0],
  ];
  for (const [row, before, pass, badge, stars] of table) {
    it(`AC-M8-15: ${row}: badge ${badge ? 'yes' : 'no'}, ${stars} stars shown`, () => {
      const store = memoryStorage();
      const p = progressOn(store);
      record(p, [...before, pass]);
      for (const q of [p, progressOn(store)]) {
        expect(q.assisted('L1'), 'the badge').toBe(badge);
        expect(q.stars('L1'), 'the most stars ever earned').toBe(stars);
      }
    });
  }

  // Assumes open question 1, as above.
  it('AC-M8-15: once your own ★★ pass has cleared the badge, later help on the level doesn’t set it again', () => {
    const p = progressOn(memoryStorage());
    record(p, [{ stars: 3, assisted: true }]);
    expect(p.assisted('L1')).toBe(true);
    record(p, [{ stars: 2, assisted: false }]);
    expect(p.assisted('L1')).toBe(false);
    record(p, [{ stars: 3, assisted: true }]);
    expect(p.assisted('L1')).toBe(false);
  });

  it('AC-M8-15: assisted stars unlock levels; other levels keep no badge', () => {
    const p = progressOn(memoryStorage());
    p.recordResult('L1', { design: solution(1), stars: 1, cost: 1500, assisted: true });
    expect(p.unlocked('L2')).toBe(true);
    expect(p.assisted('L1')).toBe(true);
    expect(p.assisted('L2')).toBe(false);
  });

  it('AC-M8-15: the best design is chosen as in AC-M6-16, by stars and then cost, with or without help', () => {
    const p = progressOn(memoryStorage());
    p.recordResult('L1', { design: own(1), stars: 2, cost: 2000, assisted: false });
    p.recordResult('L1', { design: solution(2), stars: 3, cost: 1800, assisted: true });
    expect(p.best('L1')).toMatchObject({ stars: 3, cost: 1800 });
    expect(p.best('L1')!.design.joints).toEqual(solution(2).joints);
    p.recordResult('L1', { design: own(3), stars: 3, cost: 1900, assisted: false });
    expect(p.best('L1')!.cost, 'a dearer own pass at the same stars isn’t better').toBe(1800);
    p.recordResult('L1', { design: own(4), stars: 3, cost: 1700, assisted: false });
    expect(p.best('L1')).toMatchObject({ stars: 3, cost: 1700 });
  });

  it('AC-M8-15: isBetter is unchanged from M6', () => {
    expect(isBetter({ stars: 1, cost: 5000 }, null)).toBe(true);
    expect(isBetter({ stars: 2, cost: 5000 }, { stars: 1, cost: 1000 })).toBe(true);
    expect(isBetter({ stars: 1, cost: 1000 }, { stars: 2, cost: 5000 })).toBe(false);
    expect(isBetter({ stars: 2, cost: 3500 }, { stars: 2, cost: 3900 })).toBe(true);
    expect(isBetter({ stars: 2, cost: 3900 }, { stars: 2, cost: 3900 })).toBe(false);
    expect(isBetter({ stars: 0, cost: 10 }, null)).toBe(false);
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
      expect(originOf(p.best(id)?.design), id).toBeUndefined();
      expect(originOf(p.last(id)), id).toBeUndefined();
    }
  });

  const withField = (field: 'hints' | 'assisted', bad: unknown) => {
    const data = structuredClone(OLD) as { levels: Record<string, Record<string, unknown>> };
    data.levels['first-crossing'][field] = bad;
    data.levels['soft-ground'].hints = 2;
    data.levels['soft-ground'].assisted = true;
    return memoryStorage({ [PROGRESS_KEY]: JSON.stringify(data) });
  };
  const expectRestKept = (p: ProgressM8, store: Store, what: string) => {
    expect(p.hintsRevealed('soft-ground'), `${what}: other levels keep their count`).toBe(2);
    expect(p.assisted('soft-ground'), `${what}: other levels keep their badge`).toBe(true);
    expect(p.stars('first-crossing'), what).toBe(3);
    expect(p.best('first-crossing')?.cost, what).toBe(1821);
    expect(p.last('first-crossing'), what).toEqual(OLD.levels['first-crossing'].last);
    expect(store.getItem(`${PROGRESS_KEY}.corrupt`), `${what}: not put aside`).toBeNull();
  };

  it('AC-M8-17: a hints value that isn’t a whole number from 0 to 4 reads as 0; the rest of the profile is kept', () => {
    for (const bad of [-1, 1.5, 5, 7, '2', null, true, {}, [1], 'lots']) {
      const store = withField('hints', bad);
      const p = progressOn(store, ids);
      expect(p.hintsRevealed('first-crossing'), JSON.stringify(bad)).toBe(0);
      expectRestKept(p, store, JSON.stringify(bad));
    }
    for (const good of [0, 1, 4]) expect(progressOn(withField('hints', good), ids).hintsRevealed('first-crossing')).toBe(good);
  });

  it('AC-M8-17: an assisted value that isn’t true or false reads as false; the rest of the profile is kept', () => {
    for (const bad of ['true', 1, null, {}, [true]]) {
      const store = withField('assisted', bad);
      const p = progressOn(store, ids);
      expect(p.assisted('first-crossing'), JSON.stringify(bad)).toBe(false);
      expectRestKept(p, store, JSON.stringify(bad));
    }
    expect(progressOn(withField('assisted', true), ids).assisted('first-crossing')).toBe(true);
  });

  it('AC-M8-17: data written by M8 reads back unchanged, still at version 1', () => {
    const store = memoryStorage();
    const p = progressOn(store, ids);
    p.revealHint('first-crossing');
    p.revealHint('first-crossing');
    p.recordResult('first-crossing', { design: solution(1), stars: 2, cost: 2000, assisted: true });
    p.saveLast('first-crossing', solution(1));
    p.recordResult('soft-ground', { design: own(2), stars: 1, cost: 2600, assisted: false });
    const text = store.getItem(PROGRESS_KEY)!;
    const data = JSON.parse(text);
    expect(data.version, 'decision 9: PROGRESS_VERSION stays 1').toBe(1);
    expect(PROGRESS_VERSION).toBe(1);
    expect(data.levels['first-crossing']).toMatchObject({ hints: 2, assisted: true });

    const q = progressOn(memoryStorage({ [PROGRESS_KEY]: text }), ids);
    expect(q.hintsRevealed('first-crossing')).toBe(2);
    expect(q.assisted('first-crossing')).toBe(true);
    expect(q.best('first-crossing')).toEqual(p.best('first-crossing'));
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
    const game = new Game(undefined, new Progress(memoryStorage({ [PROGRESS_KEY]: OLD_TEXT }), ids));
    game.openLevel(0);
    expect(game.editor.design.members, 'fixture check: the saved last design is restored').toEqual(OLD.levels['first-crossing'].last!.members);
    expect(originOf(game.editor.design)).toBeUndefined();
  });
});
