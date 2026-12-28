// Unit (M18b1, AC-M18-17, AC-M18-18): ResultInfo.firstPass and card, the card's delay, the book's entries. The Game is driven in Node
// with the shipped Stone arch (a world level with a card) and First crossing (a main level).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game, CARD_DELAY_MS } from '../../../src/game';
import { ALL_LEVELS, PACKS } from '../../../src/levels/packs';
import { LEVELS } from '../../../src/levels';
import { Progress } from '../../../src/storage/progress';
import type { Design } from '../../../src/core/design';

const indexOf = (id: string) => ALL_LEVELS.findIndex((l) => l.id === id);

function runLevel(game: Game, design: unknown): void {
  game.editor.loadDesign(JSON.stringify(design));
  game.startTest();
  const live = game.test!;
  while (!live.ended) live.advance(1 / 60);
  game.finishTest();
}

function openWorld(): { game: Game; reference: unknown } {
  // Every main level starred, so the world pack is open.
  const progress = new Progress(null, ALL_LEVELS.map((l) => l.id));
  for (const l of LEVELS) progress.recordResult(l.id, { stars: 1, cost: 1, design: { schemaVersion: 1, joints: [], members: [] } as Design, assisted: false });
  const game = new Game(ALL_LEVELS[0], progress);
  game.openLevel(indexOf('stone-arch'));
  return { game, reference: ALL_LEVELS[indexOf('stone-arch')].reference };
}

describe('ResultInfo.firstPass and card', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('a first pass of a world level: firstPass, the card name, and the card opens by itself after its delay', () => {
    const { game, reference } = openWorld();
    runLevel(game, reference);
    expect(game.result).toMatchObject({ passed: true, firstPass: true, card: 'Alcántara Bridge' });
    expect(game.cardView).toBeNull();
    vi.advanceTimersByTime(CARD_DELAY_MS - 1);
    expect(game.cardView).toBeNull();
    vi.advanceTimersByTime(1);
    expect(game.cardView).toEqual({ levelId: 'stone-arch', from: 'result' });
  });

  it('a later pass: firstPass false but the card name is still there; no card opens', () => {
    const { game, reference } = openWorld();
    runLevel(game, reference);
    game.leaveResult('back');
    runLevel(game, reference);
    expect(game.result).toMatchObject({ passed: true, firstPass: false, card: 'Alcántara Bridge' });
    vi.advanceTimersByTime(2000);
    expect(game.cardView).toBeNull();
  });

  it('a failed run: no firstPass, no card, no timer', () => {
    const { game } = openWorld();
    runLevel(game, { schemaVersion: 1, joints: [], members: [] });
    expect(game.result).toMatchObject({ passed: false, firstPass: false, card: null });
    vi.advanceTimersByTime(2000);
    expect(game.cardView).toBeNull();
  });

  it('leaving the result before the delay cancels the card', () => {
    const { game, reference } = openWorld();
    runLevel(game, reference);
    game.leaveResult('back');
    vi.advanceTimersByTime(2000);
    expect(game.cardView).toBeNull();
  });

  it('a main level: a first star, but no card; the sandbox: neither', () => {
    const game = new Game(ALL_LEVELS[0]);
    game.openLevel(0);
    runLevel(game, ALL_LEVELS[0].reference);
    expect(game.result).toMatchObject({ passed: true, firstPass: true, card: null });
    vi.advanceTimersByTime(2000);
    expect(game.cardView).toBeNull();
    const sandbox = new Game();
    sandbox.openSandbox();
    runLevel(sandbox, ALL_LEVELS[0].reference);
    expect(sandbox.result).toMatchObject({ firstPass: false, card: null });
  });
});

/** The world pack's levels, in order (M18c revision: no count is typed here). */
const WORLD = PACKS.find((p) => p.id === 'world')!.levels.map((l) => l.id);

describe('the bridge book', () => {
  it('lists the pack in order, locked until a level has a star; only an open entry opens a card from the book', () => {
    const { game, reference } = openWorld();
    expect(PACKS.find((p) => p.id === 'world')!.levels.length).toBeGreaterThanOrEqual(2);
    game.openBook('world');
    expect(game.bookEntries().map((e) => [e.levelId, e.state])).toEqual(WORLD.map((id) => [id, 'locked']));
    game.openCard('stone-arch', 'book');
    expect(game.cardView, 'a locked entry opens nothing').toBeNull();
    game.closeBook();
    runLevel(game, reference);
    expect(game.bookCount('world')).toEqual({ have: 1, total: WORLD.length });
    game.openBook('world');
    expect(game.bookEntries().map((e) => e.state)).toEqual(WORLD.map((_, i) => (i ? 'locked' : 'open')));
    game.openCard('stone-arch', 'book');
    expect(game.cardView).toEqual({ levelId: 'stone-arch', from: 'book' });
    game.closeBook();
    expect(game.cardView, 'closing the book closes the card').toBeNull();
  });

  it('the main pack has no book; the book is for an open pack only', () => {
    const game = new Game(ALL_LEVELS[0]);
    game.openBook('main');
    expect(game.bookPack).toBeNull();
    game.openBook('world'); // fresh progress: the pack is closed
    expect(game.bookPack).toBeNull();
  });

  it('Bridge book replaces Next at a pack’s last level only after a pass', () => {
    const { game, reference } = openWorld();
    runLevel(game, reference);
    expect(game.bookAtEnd, 'the Stone arch is not the last level now').toBe(false);
    const last = PACKS.find((p) => p.id === 'world')!.levels.at(-1)!;
    // The last level opens once the one before it has a star.
    game.progress.recordResult(WORLD.at(-2)!, { stars: 1, cost: 1, design: { schemaVersion: 1, joints: [], members: [] } as Design, assisted: false });
    game.navigate('levels');
    game.openLevel(indexOf(last.id));
    runLevel(game, last.reference);
    expect(game.bookAtEnd).toBe(true);
    // Two whole crossings, about 5 s on CI's slower machines: its own limit, as for other slow simulations.
  }, 20_000);
});
