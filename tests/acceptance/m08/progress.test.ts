// M8 acceptance: hint counts belong to progress (AC-M8-03), when the badge is set and cleared (AC-M8-15), and saved
// data from before M8 (AC-M8-17).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions), src/storage/progress.ts (decision 10):
//   Each saved level record keeps `stars` (the most earned, with or without help: unlocking and older builds use it)
//   and gains optional `ownStars` (the most earned without help), `assistedStars` (the most earned with help) and
//   `hints` (0 to 4). PROGRESS_VERSION stays 1 (decision 9). Reading: a missing ownStars reads as stars, a missing
//   assistedStars as 0; malformed values the same (hints that aren't 0 to 4 read as 0); stars is then the largest of
//   the three. M8 writes both star fields whenever it records a result.
//   Progress gains ownStars(id), assistedStars(id), hintsRevealed(id) (0 to 4) and revealHint(id) (adds one, up to 4,
//   and saves straight away). stars(id) is unchanged.
//   recordResult(id, { stars, cost, design, assisted }) gains `assisted`: an assisted pass raises assistedStars, an
//   own pass raises ownStars, a 0-star run changes neither. Only own passes can become the best design (ranked as in
//   AC-M6-16); isBetter and BestDesign are unchanged.
//   src/scoring/stars.ts: starStates(own, withHelp): StarState[] — three states, star k 'solid' if k ≤ own,
//   'assisted' if own < k ≤ withHelp, else 'empty'.
// src/game.ts (see visit.test.ts): Game.revealHint(), answerConfirm(ok), toggleGuide(kind), hintsRevealed(), confirm.
//   ResultInfo gains `assisted` and `hintsUsed` (the level's count when the run is scored; all four tiers count).
// SimResult gains no fields in M8.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { emptyDesign, type Design } from '../../../src/core/design';
import { Game, type ResultInfo } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { starStates } from '../../../src/scoring/stars';
import { isBetter, Progress, PROGRESS_KEY, PROGRESS_VERSION, type BestDesign } from '../../../src/storage/progress';
import { REPO_ROOT } from '../../support/repo';
import { starterLevelsOf } from '../../support/level-ids';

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
  ownStars(id: string): Stars;
  assistedStars(id: string): Stars;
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
const STARTER_IDS = starterLevelsOf(LEVELS).map((l) => l.id); // the three starter levels, by ID (M11 decision 1)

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
    // Revised 2026-11-25: no help fields, rather than an exact key list, since M9 adds leftRoad (M9 decision 12).
    const keys = Object.keys(game.test!.sim.result());
    for (const help of ['hintsUsed', 'hints', 'assisted', 'origin', 'visit', 'visitAssisted']) expect(keys, `SimResult has no "${help}"`).not.toContain(help);
  });
});

describe('AC-M8-15: own stars, stars with help, and the best design', () => {
  type Pass = { stars: Stars; assisted: boolean; cost?: number };
  const record = (p: ProgressM8, passes: Pass[], start = 0) =>
    passes.forEach((r, i) => p.recordResult('L1', { stars: r.stars, cost: r.cost ?? 2000 - i, design: r.assisted ? solution(start + i) : own(start + i), assisted: r.assisted }));
  const counts = (p: ProgressM8) => [p.ownStars('L1'), p.assistedStars('L1')];

  it('AC-M8-15: starStates(own, withHelp): solid up to own, assisted up to withHelp, then empty', () => {
    expect(starStates(2, 3)).toEqual(['solid', 'solid', 'assisted']);
    expect(starStates(0, 0)).toEqual(['empty', 'empty', 'empty']);
    expect(starStates(0, 2)).toEqual(['assisted', 'assisted', 'empty']);
    expect(starStates(3, 2), 'help below your own stars shows nothing').toEqual(['solid', 'solid', 'solid']);
    expect(starStates(1, 1)).toEqual(['solid', 'empty', 'empty']);
  });

  // [row, passes before, the pass, (own, with help) afterwards]
  const table: [string, Pass[], Pass, [Stars, Stars]][] = [
    ['0, 0 (never passed) → assisted ★★', [], { stars: 2, assisted: true }, [0, 2]],
    ['0, 2 → own ★', [{ stars: 2, assisted: true }], { stars: 1, assisted: false }, [1, 2]],
    ['0, 3 → own ★★', [{ stars: 3, assisted: true }], { stars: 2, assisted: false }, [2, 3]],
    ['3, 0 → assisted ★★', [{ stars: 3, assisted: false }], { stars: 2, assisted: true }, [3, 2]],
    ['2, 3 → own ★★★', [{ stars: 2, assisted: false }, { stars: 3, assisted: true }], { stars: 3, assisted: false }, [3, 3]],
    ['1, 2 → a failed run', [{ stars: 1, assisted: false }, { stars: 2, assisted: true }], { stars: 0, assisted: false }, [1, 2]],
    ['1, 2 → a failed assisted run', [{ stars: 1, assisted: false }, { stars: 2, assisted: true }], { stars: 0, assisted: true }, [1, 2]],
  ];
  const TILES: Record<string, string[]> = {
    '0,2': ['assisted', 'assisted', 'empty'],
    '1,2': ['solid', 'assisted', 'empty'],
    '2,3': ['solid', 'solid', 'assisted'],
    '3,2': ['solid', 'solid', 'solid'],
    '3,3': ['solid', 'solid', 'solid'],
  };
  for (const [row, before, pass, after] of table) {
    it(`AC-M8-15: ${row}: afterwards ${after.join(', ')}; the tile shows ${TILES[after.join()].join(', ')}`, () => {
      const store = memoryStorage();
      const p = progressOn(store);
      record(p, [...before, pass]);
      for (const q of [p, progressOn(store)]) {
        expect(counts(q), '(own, with help)').toEqual(after);
        expect(q.stars('L1'), 'the most ever earned, with or without help').toBe(Math.max(...after));
        expect(starStates(q.ownStars('L1'), q.stars('L1')), 'the tile').toEqual(TILES[after.join()]);
      }
    });
  }

  it('AC-M8-15: an assisted pass unlocks the next level', () => {
    const p = progressOn(memoryStorage());
    p.recordResult('L1', { design: solution(1), stars: 1, cost: 1500, assisted: true });
    expect(p.stars('L1')).toBe(1);
    expect(p.unlocked('L2')).toBe(true);
    expect([p.ownStars('L2'), p.assistedStars('L2')]).toEqual([0, 0]);
  });

  it('AC-M8-15: the best design is the best of your own passes; an assisted pass never becomes it', () => {
    const p = progressOn(memoryStorage());
    p.recordResult('L1', { design: solution(1), stars: 3, cost: 1500, assisted: true });
    expect(p.best('L1'), 'passed only with help: no best design').toBeNull();
    p.recordResult('L1', { design: own(2), stars: 2, cost: 2000, assisted: false });
    expect(p.best('L1')).toMatchObject({ stars: 2, cost: 2000 });
    p.recordResult('L1', { design: solution(3), stars: 3, cost: 1400, assisted: true });
    expect(p.best('L1')!.design.joints, 'an assisted ★★★ doesn’t replace it').toEqual(own(2).joints);
    p.recordResult('L1', { design: own(4), stars: 2, cost: 2100, assisted: false });
    expect(p.best('L1')!.cost, 'ranked as in AC-M6-16: a dearer own ★★ isn’t better').toBe(2000);
    p.recordResult('L1', { design: own(5), stars: 2, cost: 1950, assisted: false });
    expect(p.best('L1')).toMatchObject({ stars: 2, cost: 1950 });
    p.recordResult('L1', { design: own(6), stars: 3, cost: 2050, assisted: false });
    expect(p.best('L1')).toMatchObject({ stars: 3, cost: 2050 });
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

  it('AC-M8-17: (fixture check) the profile is the M6 shape at version 1, with no hints, ownStars, assistedStars or origin', () => {
    expect(OLD.version).toBe(1);
    expect(OLD_TEXT).not.toMatch(/hints|ownStars|assistedStars|origin/);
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

  it('AC-M8-17: every star is your own (ownStars = stars, assistedStars = 0), with 0 hints, and every design is your own', () => {
    const p = progressOn(memoryStorage({ [PROGRESS_KEY]: OLD_TEXT }), ids);
    for (const id of ids) {
      expect(p.ownStars(id), id).toBe(p.stars(id));
      expect(p.assistedStars(id), id).toBe(0);
      expect(starStates(p.ownStars(id), p.stars(id)).includes('assisted'), `${id}: every earned star is solid`).toBe(false);
      expect(p.hintsRevealed(id), id).toBe(0);
      expect(originOf(p.best(id)?.design), id).toBeUndefined();
      expect(originOf(p.last(id)), id).toBeUndefined();
    }
    expect(p.ownStars('first-crossing')).toBe(3);
  });

  const withFields = (fields: Record<string, unknown>) => {
    const data = structuredClone(OLD) as { levels: Record<string, Record<string, unknown>> };
    Object.assign(data.levels['first-crossing'], fields);
    Object.assign(data.levels['soft-ground'], { hints: 2, ownStars: 1, assistedStars: 2, stars: 2 });
    return memoryStorage({ [PROGRESS_KEY]: JSON.stringify(data) });
  };
  const expectRestKept = (p: ProgressM8, store: Store, what: string) => {
    expect(p.hintsRevealed('soft-ground'), `${what}: other levels keep their count`).toBe(2);
    expect([p.ownStars('soft-ground'), p.assistedStars('soft-ground'), p.stars('soft-ground')], `${what}: and their stars`).toEqual([1, 2, 2]);
    expect(p.best('first-crossing')?.cost, what).toBe(1821);
    expect(p.last('first-crossing'), what).toEqual(OLD.levels['first-crossing'].last);
    expect(store.getItem(`${PROGRESS_KEY}.corrupt`), `${what}: not put aside`).toBeNull();
  };
  const BAD = [-1, 1.5, 4, 7, '2', null, true, {}, [1], 'lots'];

  it('AC-M8-17: a hints value that isn’t a whole number from 0 to 4 reads as 0; the rest of the profile is kept', () => {
    for (const bad of [...BAD.filter((b) => b !== 4), 5]) {
      const store = withFields({ hints: bad });
      const p = progressOn(store, ids);
      expect(p.hintsRevealed('first-crossing'), JSON.stringify(bad)).toBe(0);
      expect(p.stars('first-crossing')).toBe(3);
      expectRestKept(p, store, JSON.stringify(bad));
    }
    for (const good of [0, 1, 4]) expect(progressOn(withFields({ hints: good }), ids).hintsRevealed('first-crossing')).toBe(good);
  });

  it('AC-M8-17: an ownStars value that isn’t 0 to 3 reads as stars; an assistedStars value that isn’t 0 to 3 reads as 0', () => {
    for (const bad of BAD) {
      const what = JSON.stringify(bad);
      let store = withFields({ ownStars: bad });
      let p = progressOn(store, ids);
      expect(p.ownStars('first-crossing'), `ownStars ${what}`).toBe(3);
      expectRestKept(p, store, `ownStars ${what}`);
      store = withFields({ ownStars: 1, assistedStars: bad });
      p = progressOn(store, ids);
      expect(p.assistedStars('first-crossing'), `assistedStars ${what}`).toBe(0);
      expect(p.ownStars('first-crossing')).toBe(1);
      expectRestKept(p, store, `assistedStars ${what}`);
    }
  });

  it('AC-M8-17: stars is then the largest of the three', () => {
    let p = progressOn(withFields({ stars: 1, ownStars: 1, assistedStars: 3 }), ids);
    expect([p.ownStars('first-crossing'), p.assistedStars('first-crossing'), p.stars('first-crossing')]).toEqual([1, 3, 3]);
    p = progressOn(withFields({ stars: 1, ownStars: 2, assistedStars: 0 }), ids);
    expect(p.stars('first-crossing')).toBe(2);
    p = progressOn(withFields({ stars: 3, ownStars: 1, assistedStars: 2 }), ids);
    expect([p.ownStars('first-crossing'), p.assistedStars('first-crossing'), p.stars('first-crossing')]).toEqual([1, 2, 3]);
  });

  it('AC-M8-17: data written by M8 reads back unchanged, still at version 1, with stars and the own best design for an M6 build', () => {
    const store = memoryStorage();
    const p = progressOn(store, ids);
    p.revealHint('first-crossing');
    p.revealHint('first-crossing');
    p.recordResult('first-crossing', { design: own(1), stars: 2, cost: 2000, assisted: false });
    p.recordResult('first-crossing', { design: solution(2), stars: 3, cost: 1800, assisted: true });
    p.saveLast('first-crossing', solution(2));
    p.recordResult('soft-ground', { design: solution(3), stars: 1, cost: 2600, assisted: true });
    const text = store.getItem(PROGRESS_KEY)!;
    const data = JSON.parse(text);
    expect(data.version, 'decision 9: PROGRESS_VERSION stays 1').toBe(1);
    expect(PROGRESS_VERSION).toBe(1);
    expect(data.levels['first-crossing'], 'both star fields are written').toMatchObject({ hints: 2, stars: 3, ownStars: 2, assistedStars: 3 });
    expect(data.levels['first-crossing'].best, 'what an M6 build sees: your own best design').toMatchObject({ stars: 2, cost: 2000 });
    expect(data.levels['first-crossing'].best.design.origin).toBeUndefined();
    expect(data.levels['soft-ground']).toMatchObject({ stars: 1, ownStars: 0, assistedStars: 1, best: null });

    const q = progressOn(memoryStorage({ [PROGRESS_KEY]: text }), ids);
    expect(q.hintsRevealed('first-crossing')).toBe(2);
    expect([q.ownStars('first-crossing'), q.assistedStars('first-crossing'), q.stars('first-crossing')]).toEqual([2, 3, 3]);
    expect(q.best('first-crossing')).toEqual(p.best('first-crossing'));
    expect(q.last('first-crossing')).toEqual(solution(2));
    expect(originOf(q.last('first-crossing'))).toBe('solution');
    expect([q.ownStars('soft-ground'), q.assistedStars('soft-ground'), q.stars('soft-ground')]).toEqual([0, 1, 1]);
    expect(q.best('soft-ground')).toBeNull();
  });

  it('AC-M8-17: the M6 upgrade from version 0 still works, with every star your own and no hints', () => {
    const store = memoryStorage({ [PROGRESS_KEY]: JSON.stringify({ stars: { L1: 3, L2: 1 } }) });
    const p = progressOn(store);
    expect([p.stars('L1'), p.stars('L2'), p.stars('L3')]).toEqual([3, 1, 0]);
    expect(IDS.map((id) => p.ownStars(id))).toEqual([3, 1, 0]);
    expect(IDS.map((id) => p.assistedStars(id))).toEqual([0, 0, 0]);
    expect(IDS.map((id) => p.hintsRevealed(id))).toEqual([0, 0, 0]);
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
