// M22 acceptance: nothing in a sandbox save writes your campaign (AC-M22-03). Uses S1's GuardedStorage, unchanged, for
// both Progress and the store.
import { describe, expect, it } from 'vitest';
import { Progress } from '../../../src/storage/progress';
import { GuardedStorage, SANDBOX_PREFIX } from '../s01/support/guarded-storage';
import { addRoad, levelIds, newGame, openSave, run, type M22Game } from './support/game';
import { createSave, FIRST, reference, roadOnly, STONE } from './support/saves';

function seeded(levelId: string) {
  const storage = new GuardedStorage();
  const id = createSave(storage, { levelId });
  storage.calls.length = 0;
  return { storage, id };
}

/** Everything Progress says about every place a record could be kept under. */
function records(progress: Progress, saveId: string) {
  return [...levelIds, 'sandbox', `sandbox:${saveId}`].map((id) => ({
    id, stars: progress.stars(id), ownStars: progress.ownStars(id), assisted: progress.assistedStars(id),
    hints: progress.hintsRevealed(id), unlocked: progress.unlocked(id), best: progress.best(id), last: progress.last(id),
  }));
}

/** Open, edit, fail, replay, pass within budget, replay, ask for help, change vehicle, leave. */
function session(game: M22Game, levelId: string, saveId: string) {
  openSave(game, saveId);
  game.editor.loadDesign(JSON.stringify(roadOnly(levelId)));
  expect(run(game).passed, 'fixture check: the road alone fails').toBe(false);
  game.openReplay();
  expect(game.replay, 'fixture check').not.toBeNull();
  game.closeReplay();
  game.resetTest();
  game.editor.loadDesign(JSON.stringify(reference(levelId)));
  const pass = run(game);
  expect(pass.passed, 'fixture check: the reference passes').toBe(true);
  expect(pass.cost, 'fixture check: within the budget').toBeLessThanOrEqual(game.level.budget);
  game.openReplay();
  game.closeReplay();
  game.resetTest();
  game.revealHint();
  game.answerConfirm(true);
  game.toggleGuide('full');
  game.answerConfirm(true);
  game.loadSolution();
  game.setVehicleChoice('truck');
  game.back();
  expect(game.screen).toBe('menu');
}

for (const [label, levelId] of [['First crossing', FIRST], ['the Stone arch', STONE]] as const) {
  describe(`AC-M22-03: a copy of ${label}`, () => {
    it(`AC-M22-03: a whole visit to a copy of ${label} writes nothing outside the sandbox’s keys`, () => {
      const { storage, id } = seeded(levelId);
      session(newGame(storage), levelId, id);
      expect(storage.calls.some((c) => c.op === 'setItem' && c.key!.startsWith(SANDBOX_PREFIX)), 'fixture check: it saved').toBe(true);
      // Revised 2027-01-01 (M35; the user agreed): opening Create may write the one note that removes its New mark, by name.
      expect(storage.foreignCalls().filter((c) => c !== 'setItem("bridge-game.whats-new")')).toEqual([]);
      expect(storage.changedProtectedKeys()).toEqual([]);
    });

    it(`AC-M22-03: after a visit to a copy of ${label}, Progress reads the same and has no sandbox:… record`, () => {
      const { storage, id } = seeded(levelId);
      const game = newGame(storage);
      const before = records(game.progress, id);
      session(game, levelId, id);
      expect(records(game.progress, id)).toEqual(before);
      expect(records(new Progress(storage, levelIds), id)).toEqual(before);
      const levels = Object.keys(JSON.parse(storage.getItem('bridge-game.progress')!).levels);
      expect(levels.filter((k) => k.startsWith('sandbox:'))).toEqual([]);
    });
  });
}

it('AC-M22-03: the other way round: level 1, edited and passed after a save, is saved to the campaign and changes no sandbox key', () => {
  const { storage, id } = seeded(FIRST);
  const game = newGame(storage);
  openSave(game, id);
  storage.calls.length = 0;
  game.openLevel(0);
  expect(game.level.id).toBe(FIRST);
  addRoad(game);
  expect(game.progress.last(FIRST)).toEqual(game.editor.design);
  game.editor.loadDesign(JSON.stringify(reference(FIRST)));
  expect(run(game).passed, 'fixture check').toBe(true);
  expect(game.progress.best(FIRST)?.design).toEqual(reference(FIRST));
  expect(new Progress(storage, levelIds).last(FIRST)).toEqual(reference(FIRST));
  expect(storage.calls.filter((c) => (c.op === 'setItem' || c.op === 'removeItem') && c.key!.startsWith(SANDBOX_PREFIX))).toEqual([]);
});
