// M22 acceptance: a sandbox save plays by the sandbox's rules (AC-M22-06). Its look (no Hint button, the title) is
// AC-M22-09's. There's no "New best!" line anywhere in the game today, so there is nothing to check for it here.
import { describe, expect, it } from 'vitest';
import { Camera } from '../../../src/render/camera';
import { frameEffects, type FxContext } from '../../../src/render/effects-frame';
import { sceneryOf } from '../../../src/render/scenery';
import { Memory } from '../s01/fixtures';
import { newGame, openSave, run } from './support/game';
import { createSave, FIRST, reference, STONE } from './support/saves';

/** A copy whose copied budget is $1, with the level's reference loaded: it holds and is far over budget. */
function overBudget(levelId: string) {
  const memory = new Memory();
  const id = createSave(memory, { levelId, budget: 1, design: reference(levelId) });
  const game = newGame(memory);
  openSave(game, id);
  return game;
}

for (const [label, levelId] of [['First crossing', FIRST], ['the Stone arch', STONE]] as const) {
  describe(`AC-M22-06: a copy of ${label}, over its copied budget`, () => {
    it(`AC-M22-06: a run that holds on a copy of ${label} passes, with no stars and no "over budget"`, () => {
      const game = overBudget(levelId);
      const r = run(game);
      expect(game.level.budget, 'fixture check').toBe(1);
      expect([r.outcome, r.passed, r.stars, r.overBudgetBy, r.thresholds]).toEqual(['win', true, 0, null, null]);
    });

    it(`AC-M22-06: a pass on a copy of ${label} offers no Next, no bridge card, and no first-pass or pack news`, () => {
      const game = overBudget(levelId);
      const r = run(game);
      expect(r.passed).toBe(true);
      expect([r.canGoNext, r.card, r.firstPass, r.packOpened, r.assisted, r.hintsUsed]).toEqual([false, null, false, null, false, 0]);
      expect(game.cardView).toBeNull();
      expect(game.bookAtEnd).toBe(false);
    });
  });
}

it('AC-M22-06: the win is celebrated as in the default sandbox: confetti, over budget too', () => {
  const game = overBudget(FIRST);
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.sim.outcome; i++) game.test!.advance(0.05);
  expect(game.test!.sim.outcome?.outcome, 'fixture check').toBe('win');
  game.test!.advance(0.1);
  const viewport = { width: 1280, height: 800 };
  const camera = new Camera({ center: { x: 4, y: -1 }, zoom: 60, viewport });
  const scenery = sceneryOf(game.level, camera, { look: 'test', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false });
  const fx: FxContext = { scenery, freeRect: { x: 0, y: 60, ...{ width: 1280, height: 700 } }, reducedMotion: false, clock: 0, snaps: [] };
  expect(frameEffects(game, camera, fx).map((e) => e.kind)).toContain('confetti');
});

describe('AC-M22-06: help is never offered in a sandbox save', () => {
  it('AC-M22-06: there are no hints, and asking for one does nothing', () => {
    const game = overBudget(FIRST);
    expect([game.hintsAvailable, game.hintsRevealed()]).toEqual([false, 0]);
    game.revealHint();
    expect([game.hintsRevealed(), game.confirm, game.hintPanelShown]).toEqual([0, null, false]);
  });

  it('AC-M22-06: neither solution guide, nor Load into editor, can be turned on', () => {
    const game = overBudget(FIRST);
    const before = structuredClone(game.editor.design);
    for (const kind of ['partial', 'full'] as const) {
      game.toggleGuide(kind);
      expect([game.confirm, game.guide], kind).toEqual([null, 'off']);
    }
    game.loadSolution();
    expect(game.editor.design).toEqual(before);
  });

  it('AC-M22-06: the guided First crossing never shows on a copy of it', () => {
    const memory = new Memory();
    const game = newGame(memory);
    openSave(game, createSave(memory));
    expect([game.tourLevel, game.tourShown, game.tourGreeting]).toEqual([false, false, false]);
  });

  it('AC-M22-06: "Why this works" is never offered', () => {
    const game = overBudget(FIRST);
    expect(game.whyAvailable).toBe(false);
    game.toggleWhy();
    expect(game.whyOpen).toBe(false);
  });

  it('AC-M22-06: the grid message never shows on a copy of the Stone arch, which opens on 0.25 m', () => {
    const memory = new Memory();
    const game = newGame(memory);
    openSave(game, createSave(memory, { levelId: STONE }));
    expect(game.level.gridSpacing, 'fixture check').toBe(0.25);
    expect(game.gridNote).toBe('');
    expect(memory.data.has('bridge-game.grid')).toBe(false);
  });
});
