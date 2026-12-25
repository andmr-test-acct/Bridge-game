// Integration (M19b2): the guided First crossing as the game holds it: when it's on, what ends it, and Help me fix it beside it. M23 revision
// Real Game, editor, progress and simulation; only storage is a stand-in. The steps themselves are guide-step.test.ts's.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../src/core/design';
import { Game } from '../../src/game';
import { LEVELS } from '../../src/levels';
import { GUIDE_KEY, PROGRESS_KEY, Progress } from '../../src/storage/progress';
import { loadFixture } from '../support/game';
import { byId } from '../support/level-ids';

const ids = LEVELS.map((l) => l.id);
const first = byId(LEVELS, 'first-crossing');
function memory() {
  const data = new Map<string, string>();
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
}
const newGame = (store = memory()) => ({ store, game: new Game(undefined, new Progress(store, ids)) });
const starred = (stars: number) => {
  const store = memory();
  store.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, levels: { 'first-crossing': { stars, best: null, last: null } } }));
  return newGame(store);
};
const load = (g: Game, name: string) => g.editor.loadDesign(JSON.stringify(loadFixture(`m19/${name}.json`)));
const runToEnd = (g: Game) => {
  g.startTest();
  for (let i = 0; i < 6000 && !g.test!.ended; i++) g.test!.advance(0.25);
  g.finishTest();
  return g.result!;
};

describe('the guided First crossing', () => {
  it('is on for First crossing with no star: not on another level, the sandbox or a level opened outside the list', () => {
    const { game } = newGame();
    game.openLevel(0);
    expect(game.tourShown).toBe(true);
    game.openSandbox();
    expect(game.tourShown).toBe(false);
    game.openCustom(first);
    expect(game.tourShown).toBe(false);
    const won = starred(1).game;
    won.openLevel(0);
    expect(won.tourShown).toBe(false);
    won.openLevel(1);
    expect(won.tourShown).toBe(false);
  });

  it('hides during a test run and returns with the result', () => {
    const { game } = newGame();
    game.openLevel(0);
    load(game, 'road-only');
    game.startTest();
    expect(game.tourShown).toBe(false);
    game.resetTest();
    expect(game.tourShown).toBe(true);
    runToEnd(game);
    expect(game.tourShown).toBe(true);
    expect(game.tourStep().id).toBe('fell');
  });

  // M23 revision: was "closes Explain on the way back to Build": the strip always closes, and the guide's card shows instead of the tip's (AC-M23-48).
  it('goes on in Build after Help me fix it, with no other card; once skipped, a second fall’s tip shows', () => {
    const { game } = newGame();
    game.openLevel(0);
    load(game, 'road-only');
    const fallTwice = () => {
      for (let i = 0; i < 2; i++) {
        runToEnd(game);
        if (!i) game.leaveResult('back');
      }
      game.showFix();
      game.fixBack();
    };
    fallTwice();
    expect([game.fixStep, game.tourShown, game.fixNote]).toEqual([null, true, null]);
    game.askTour(false);
    fallTwice();
    expect(game.tourShown).toBe(false);
    expect(game.fixNote).not.toBeNull();
  });

  it('a pass finishes it: "done" beside the result, then gone; its own key, and the progress keeps version 1', () => {
    const { game, store } = newGame();
    game.openLevel(0);
    load(game, 'joined-1.5m');
    expect(runToEnd(game).passed).toBe(true);
    expect(store.getItem(GUIDE_KEY)).toBe('done');
    expect(game.tourShown).toBe(true);
    expect(game.tourStep().id).toBe('done');
    game.leaveResult('back');
    expect(game.tourShown).toBe(false);
    expect(JSON.parse(store.getItem(PROGRESS_KEY)!).version).toBe(1);
    // Asked for again, it shows the bridge's step, not the old pass.
    game.askTour(true);
    expect(game.tourShown).toBe(true);
    expect(game.tourStep().id).toBe('forces');
  });

  it('"Show me the guide" brings it back with a star too, and after Skip it survives a new page', () => {
    const won = starred(2).game;
    won.openLevel(0);
    won.askTour(true);
    expect(won.tourShown).toBe(true);
    won.navigate('levels');
    won.openLevel(0);
    expect(won.tourShown).toBe(false);

    const { game, store } = newGame();
    game.openLevel(0);
    game.askTour(false);
    expect(game.tourShown).toBe(false);
    game.askTour(true);
    expect(store.getItem(GUIDE_KEY)).toBe('');
    const reloaded = newGame(store).game;
    reloaded.openLevel(0);
    expect(reloaded.tourShown).toBe(true);
  });

  it('remembers Skip in memory when storage refuses', () => {
    const refuse = () => {
      throw new Error('denied');
    };
    const progress = new Progress({ getItem: refuse, setItem: refuse, removeItem: refuse }, ids);
    expect(progress.guideDone).toBe(false);
    progress.guideDone = true;
    expect(progress.guideDone).toBe(true);
    progress.guideDone = false;
    expect(progress.guideDone).toBe(false);
  });

  // Guide fixes revision: "Skip on done hides it" is gone, since there's no Skip beside a pass.

  it('a win over budget says so, not "Close!"', () => {
    const { game } = newGame();
    game.openLevel(0);
    // The reference's bridge with spare wood across it: still stands, but costs more than the budget.
    const d = structuredClone(first.reference) as Design;
    const spare = [['A3', 'J1'], ['A3', 'T1'], ['A4', 'J3'], ['A4', 'T4'], ['A1', 'T2'], ['A2', 'T3'], ['T1', 'T3'], ['T2', 'T4']];
    for (const [i, [a, b]] of spare.entries()) d.members.push({ id: `X${i}`, a, b, material: 'wood' });
    game.editor.loadDesign(JSON.stringify(d));
    expect(game.editor.cost(), 'fixture check: over budget').toBeGreaterThan(first.budget);
    const r = runToEnd(game);
    expect([r.outcome, r.passed], 'fixture check: it crosses but does not pass').toEqual(['win', false]);
    expect(game.tourStep().id).toBe('over-budget');
    game.leaveResult('back');
    expect(game.tourStep().text).toBe('Take some pieces out, then press Test.');
  });
});
