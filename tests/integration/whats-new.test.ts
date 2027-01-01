import { expect, it } from 'vitest';
import { Game } from '../../src/game';
import { LEVELS } from '../../src/levels';
import { Progress } from '../../src/storage/progress';
import { WHATS_NEW_KEY } from '../../src/game/whats-new';

it('publishes the card with the winning result and remembers entry through a free build', () => {
  const data = new Map<string, string>();
  const storage = {
    get length() { return data.size; },
    key: (index: number) => [...data.keys()][index] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
  const ids = LEVELS.map((level) => level.id);
  const game = new Game(undefined, new Progress(storage, ids), storage);
  const results: boolean[] = [];
  game.subscribe(() => {
    if (game.result?.passed) results.push(game.whatsNew.card);
  });

  for (const [index, level] of LEVELS.slice(0, 2).entries()) {
    game.openLevel(index);
    game.editor.loadDesign(JSON.stringify(level.reference));
    game.startTest();
    for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    expect(game.result?.passed).toBe(true);
    expect(results.at(-1)).toBe(index === 1);
  }
  expect(data.has(WHATS_NEW_KEY)).toBe(true);
  game.whatsNew.closeCard();
  game.openSandbox();
  expect(game.whatsNew.isNew('create')).toBe(false);
  expect(game.whatsNew.isNew('discover')).toBe(true);

  const reloaded = new Game(undefined, new Progress(storage, ids), storage);
  expect(reloaded.whatsNew.card).toBe(false);
  expect(reloaded.whatsNew.isNew('create')).toBe(false);
  reloaded.navigate('destroy', { kind: 'sandbox-copy' });
  reloaded.famous.enter();
  expect(reloaded.whatsNew.isNew('survive')).toBe(false);
  expect(reloaded.whatsNew.isNew('discover')).toBe(false);
});
