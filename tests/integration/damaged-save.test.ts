// M21: a damaged saved bridge in Game opens an empty level, and leaving and returning works.
import { describe, expect, it } from 'vitest';
import { Game } from '../../src/game';
import { ALL_LEVELS } from '../../src/levels/packs';
import { Progress, PROGRESS_KEY } from '../../src/storage/progress';

const IDS = ALL_LEVELS.map((l) => l.id);

function gameWith(last: unknown) {
  const rec = { stars: 2, ownStars: 2, assistedStars: 0, hints: 0, best: null, last };
  const data = new Map([[PROGRESS_KEY, JSON.stringify({ version: 1, levels: { [IDS[0]]: rec } })]]);
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  const game = new Game(undefined, new Progress(storage, IDS));
  return { game, progress: () => new Progress(storage, IDS) };
}

describe('a damaged saved bridge in the game', () => {
  it.each([
    ['unreadable', { schemaVersion: 2 }],
    ['not fitting', { schemaVersion: 1, joints: [], members: [{ id: 'M1', a: 'A1', b: 'Z9', material: 'road' }] }],
    ['on an unbought pier', { schemaVersion: 1, joints: [], members: [], piers: ['nowhere'] }],
  ])('%s: opens empty and says so; what you build is there when you come back', (_name, last) => {
    const { game, progress } = gameWith(last);
    game.openLevel(0);
    expect(game.editor.design.members).toEqual([]);
    expect(game.emptied).toBe(true);
    expect(game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road').ok).toBe(true);
    expect(game.emptied).toBe(false);
    game.navigate('levels');
    game.openLevel(0);
    expect(game.editor.design.members).toHaveLength(1);
    expect(progress().last(IDS[0])?.members).toHaveLength(1);
  });

  it('leaving without a change ends the notice', () => {
    const { game } = gameWith({});
    game.openLevel(0);
    expect(game.emptied).toBe(true);
    game.navigate('levels');
    expect(game.emptied).toBe(false);
  });
});
