// Unit (M18b3, AC-M18-50): which spread the bridge book opens on, and turning it. The Game is driven in Node with the shipped world pack.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { ALL_LEVELS, PACKS } from '../../../src/levels/packs';
import { LEVELS } from '../../../src/levels';
import { Progress } from '../../../src/storage/progress';
import type { Design } from '../../../src/core/design';

function gameWith(starred: string[]): Game {
  const progress = new Progress(null, ALL_LEVELS.map((l) => l.id));
  const empty = { schemaVersion: 1, joints: [], members: [] } as Design;
  for (const id of [...LEVELS.map((l) => l.id), ...starred]) progress.recordResult(id, { stars: 1, cost: 1, design: empty, assisted: false });
  return new Game(ALL_LEVELS[0], progress);
}

/** The world pack's levels, in order (M18c revision: no count is typed here). */
const WORLD = PACKS.find((p) => p.id === 'world')!.levels.map((l) => l.id);

describe('the bridge book’s spread', () => {
  it('opens on spread 0 when nothing is passed, and on the newest stamped one otherwise', () => {
    const none = gameWith([]);
    none.openBook('world');
    expect(none.bookPage).toBe(0);
    const second = gameWith(['stone-arch', 'stone-viaduct']);
    second.openBook('world');
    expect(second.bookPage).toBe(WORLD.indexOf('stone-viaduct')); // M18c revision
  });
  it('has a spread for every level, and none after the last', () => { // M18c revision
    const full = gameWith(WORLD);
    full.openBook('world');
    expect(full.bookPage).toBe(WORLD.length - 1);
    full.turnBook(WORLD.length);
    expect(full.bookPage).toBe(WORLD.length - 1);
  });
  it('turns only within the pack’s spreads, and remembers nothing between openings', () => {
    const game = gameWith(['stone-arch']);
    game.openBook('world');
    game.turnBook(WORLD.length); // M18c revision
    game.turnBook(-1);
    game.turnBook(1.5);
    expect(game.bookPage).toBe(0);
    game.turnBook(1);
    expect(game.bookPage).toBe(1);
    game.closeBook();
    game.openBook('world');
    expect(game.bookPage).toBe(0);
  });
});
