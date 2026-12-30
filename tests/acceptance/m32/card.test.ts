// M32: the suggestion comes with you into Build after Open Force Analysis (AC-M32-11). Logic only: the card on the page, and See which in
// Force Analysis (which the result's own code does), are card.spec.ts.
//
// CONTRACT for the build: Game.fixNote (M23) is { title, text } of Try this once Force Analysis, opened from Where, is closed again, on a
// first fall too; closeFixNote() ("Got it") and Test take it away.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import type { FixGame } from '../m23/support/fix-game';
import { openOn, run } from '../m23/support/game';
import { triangles } from '../m23/support/fix';

const ID = 'stronger-stuff';
const level = ALL_LEVELS.find((l) => l.id === ID)! as LevelSpec;
const wood = triangles(level, 1, 'wood');
const steel = triangles(level, 1, 'steel');

/** A test of this design, Help me fix it's Try this, then Where and Open Force Analysis. */
function toForces(design = wood, falls = 1) {
  const game = openOn(ID, { stored: { 'bridge-game.seen': `demo,${ID}` } }).game as FixGame;
  for (let i = 0; i < falls; i++) {
    if (i) game.leaveResult('back');
    expect(run(game, design).passed, 'fixture check: not passed').toBe(false);
  }
  const { title, text } = game.fix!.steps.try;
  const hints = game.hintsRevealed();
  game.showFix('where');
  game.fixMore();
  expect([game.test, game.analysis.open, game.fixNote], 'fixture check: Force Analysis, with no card over it').toEqual([null, true, null]);
  return { game, tip: { title, text }, hints };
}

describe('AC-M32-11: the suggestion comes with you', () => {
  for (const [name, design, falls] of [['a first fall', wood, 1], ['a second fall', wood, 2], ['over budget', steel, 1]] as const)
    it(`AC-M32-11: ${name}: closing Force Analysis shows Try this's title and text, with nothing marked and no hint used`, () => {
      const { game, tip, hints } = toForces(design, falls);
      game.analysis.toggle();
      expect(game.fixNote).toEqual(tip);
      // (The piece that broke stays selected, as it does today, so that a material changes it.)
      expect([game.focus, game.fixMarks]).toEqual([null, null]);
      expect(game.hintsRevealed()).toBe(hints);
    });

  it('AC-M32-11: it stays while you build and look again, until "Got it"', () => {
    const { game, tip } = toForces();
    game.analysis.toggle();
    game.editor.undo();
    game.analysis.toggle();
    expect(game.fixNote, 'not over Force Analysis').toBeNull();
    game.analysis.toggle();
    expect(game.fixNote).toEqual(tip);
    game.closeFixNote();
    game.analysis.toggle();
    game.analysis.toggle();
    expect(game.fixNote, 'gone for good').toBeNull();
  });

  it('AC-M32-11: Test takes it away', () => {
    const { game } = toForces();
    game.analysis.toggle();
    expect(game.fixNote, 'fixture check').not.toBeNull();
    run(game, wood);
    game.leaveResult('back');
    expect(game.fixNote, 'the result’s own Back to build brings none').toBeNull();
  });
});
