// M20a acceptance: setting the grid, and which message introduces the finer one (AC-M20-22 and 24, the logic halves).
//
// Contract (docs/acceptance/M20a-toolbar.md, "Conventions (M20a)"):
//   `Builder.setGrid(size)` sets the grid and tells its listeners; `cycleGrid()` steps 0.5, 0.25, 1, 0.5 m as before.
//   `Game.gridNote` is the message for this visit: 'first' (the full message), 'again' (the reminder) or '' (none). It's worked out when a
//   level opens, and what has been shown is remembered outside the saved progress ("bridge-game.progress" doesn't change).
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { Game } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { PROGRESS_KEY, Progress } from '../../../src/storage/progress';
import { Builder } from '../../../src/ui/builder';

type WithSetGrid = Builder & { setGrid(size: number): void };
type WithNote = Game & { gridNote: '' | 'first' | 'again' };

const ids = ALL_LEVELS.map((l) => l.id);
const indexOf = (id: string) => {
  const i = ids.indexOf(id);
  if (i < 0) throw new Error(`no level "${id}"`);
  return i;
};
/** Storage with every level passed, so that each one opens. */
function storage() {
  const levels = Object.fromEntries(ids.map((id) => [id, { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null }]));
  const data = new Map([[PROGRESS_KEY, JSON.stringify({ version: 1, levels })]]);
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}
type Store = ReturnType<typeof storage>;
const newGame = (store: Store) => new Game(undefined, new Progress(store as unknown as Storage, ids)) as WithNote;
const visit = (game: WithNote, id: string) => {
  game.navigate('levels');
  game.openLevel(indexOf(id));
  expect(game.level.id, 'fixture check: the level opened').toBe(id);
  return game.gridNote;
};

describe('AC-M20-22: the grid size', () => {
  it('AC-M20-22: setGrid sets it and tells the screen; G’s cycleGrid still steps 0.5, 0.25, 1, 0.5 m', () => {
    const b = new Builder(new Editor(ALL_LEVELS[0])) as WithSetGrid;
    let told = 0;
    b.subscribe(() => told++);
    b.setGrid(1);
    expect(b.gridSize).toBe(1);
    expect(told).toBe(1);
    b.setGrid(0.5);
    const seen = [b.gridSize];
    for (let i = 0; i < 3; i++) {
      b.cycleGrid();
      seen.push(b.gridSize);
    }
    expect(seen).toEqual([0.5, 0.25, 1, 0.5]);
  });

  it('AC-M20-22: choosing a size is not an undo step', () => {
    const b = new Builder(new Editor(ALL_LEVELS[0])) as WithSetGrid;
    b.setGrid(0.25);
    expect(b.info().gridSize).toBe(0.25);
    expect(b.info().canUndo).toBe(false);
  });
});

// Revised 2026-12-29 (M27: the Stone arch's walkthrough replaces its note, so the Tied arch stands in for it here; the user agreed)
describe('AC-M20-24: the message about the finer grid', () => {
  it('AC-M20-24: the full message at the Tied arch, then the reminder at the Stone viaduct, each on the first visit only', () => {
    const game = newGame(storage());
    expect(visit(game, 'tied-arch')).toBe('first');
    expect(visit(game, 'stone-viaduct')).toBe('again');
    expect(visit(game, 'tied-arch')).toBe('');
    expect(visit(game, 'stone-viaduct')).toBe('');
  });

  it('AC-M20-24: the full message comes first whichever of the two you open first', () => {
    const game = newGame(storage());
    expect(visit(game, 'stone-viaduct')).toBe('first');
    expect(visit(game, 'tied-arch')).toBe('again');
  });

  it('AC-M20-24: nothing on a level that opens on 0.5 m, or in the sandbox, and none of them uses the message up', () => {
    const game = newGame(storage());
    const coarse = ALL_LEVELS.filter((l) => l.gridSpacing >= 0.5).map((l) => l.id);
    expect(coarse, 'fixture check').toEqual(expect.arrayContaining(['first-crossing', 'last-crossing', 'railway-truss']));
    for (const id of coarse) expect(visit(game, id), id).toBe('');
    game.navigate('menu');
    game.openSandbox();
    expect(game.gridNote, 'the sandbox').toBe('');
    expect(visit(game, 'tied-arch'), 'the Tied arch after all of them').toBe('first');
  });

  it('AC-M20-24: it’s remembered after a reload, and the saved progress isn’t touched', () => {
    const store = storage();
    const before = store.data.get(PROGRESS_KEY);
    expect(visit(newGame(store), 'tied-arch')).toBe('first');
    expect(store.data.get(PROGRESS_KEY)).toBe(before);
    const reloaded = newGame(store);
    expect(visit(reloaded, 'tied-arch')).toBe('');
    expect(visit(reloaded, 'stone-viaduct')).toBe('again');
  });

  it('AC-M20-24: when the browser refuses to save, this page still remembers and nothing breaks', () => {
    const store = storage();
    store.setItem = () => {
      throw new Error('refused');
    };
    const game = newGame(store);
    expect(visit(game, 'tied-arch')).toBe('first');
    expect(visit(game, 'tied-arch')).toBe('');
    expect(visit(game, 'stone-viaduct')).toBe('again');
  });
});
