// M24, B-076 (AC-M24-05, 06): which bridge Continue goes back to. The screens are continue.spec.ts.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { CONTINUE_KEY, Progress, SANDBOX_CONTINUE_KEY, type StorageLike } from '../../../src/storage/progress';
import { resumeTarget } from '../../../src/ui/start-state';
import { memory, ONE_ROAD, saveOf } from './support/continue';

const IDS = ALL_LEVELS.map((l) => l.id);
const newGame = () => {
  const storage = memory();
  const progress = new Progress(storage as StorageLike, IDS);
  return { storage, progress, game: new Game(ALL_LEVELS[0], progress, storage) };
};
const change = (game: Game) => game.editor.restore(ONE_ROAD);

describe('AC-M24-05: the last bridge is the last one you changed', () => {
  it('AC-M24-05: none at first; opening a level or the sandbox changes nothing', () => {
    const { game, progress, storage } = newGame();
    expect(progress.lastBridge).toBeNull();
    game.openLevel(0);
    game.openSandbox();
    expect(progress.lastBridge).toBeNull();
    expect(storage.getItem(CONTINUE_KEY)).toBeNull();
  });

  it('AC-M24-05: a change on a level, in the free build and in a saved bridge', () => {
    const { game, progress, storage } = newGame();
    game.openLevel(0);
    change(game);
    expect(progress.lastBridge).toEqual({ kind: 'level', id: 'first-crossing' });
    game.openSandbox();
    change(game);
    expect(progress.lastBridge).toEqual({ kind: 'free' });
    const saveId = saveOf(storage, 'My bridge');
    game.navigate('build', { kind: 'sandbox-save', saveId });
    change(game);
    expect(progress.lastBridge).toEqual({ kind: 'save', id: saveId });
    expect(new Progress(storage as StorageLike, IDS).lastBridge, 'kept after a reload').toEqual({ kind: 'save', id: saveId });
  });

  it('AC-M24-05: a saved bridge whose change can’t be written isn’t recorded', () => {
    const { game, progress, storage } = newGame();
    const saveId = saveOf(storage, 'My bridge');
    game.navigate('build', { kind: 'sandbox-save', saveId });
    storage.setItem('bridge-game.sandbox.index', '{"version":99}');
    change(game);
    expect(progress.lastBridge).toBeNull();
    expect(storage.getItem(SANDBOX_CONTINUE_KEY)).toBeNull();
  });

  it('AC-M24-05: nothing in Destroy it counts', () => {
    const { game, progress, storage } = newGame();
    const saveId = saveOf(storage, 'My bridge');
    game.navigate('destroy', { kind: 'sandbox-save', saveId });
    game.editDestroy(true);
    change(game);
    expect(progress.lastBridge).toBeNull();
  });

  it('AC-M24-05: passing a level forgets it, until you change a bridge again; a failed run doesn’t', () => {
    const { game, progress } = newGame();
    game.openLevel(0);
    change(game);
    progress.recordResult('first-crossing', { stars: 0, cost: 100, design: ONE_ROAD });
    expect(progress.lastBridge).not.toBeNull();
    progress.recordResult('first-crossing', { stars: 2, cost: 100, design: ONE_ROAD });
    expect(progress.lastBridge).toBeNull();
    change(game);
    expect(progress.lastBridge).toEqual({ kind: 'level', id: 'first-crossing' });
  });

  it('AC-M24-05: a saved sandbox bridge is recorded with the sandbox’s own keys, and the later change wins', () => {
    const { game, progress, storage } = newGame();
    game.openLevel(0);
    change(game);
    const campaign = storage.getItem(CONTINUE_KEY);
    const saveId = saveOf(storage, 'My bridge');
    game.navigate('build', { kind: 'sandbox-save', saveId });
    change(game);
    expect(storage.getItem(CONTINUE_KEY), 'nothing outside the sandbox’s keys (AC-M22-03)').toBe(campaign);
    expect(progress.lastBridge).toEqual({ kind: 'save', id: saveId });
    game.openSandbox();
    change(game);
    expect(progress.lastBridge).toEqual({ kind: 'free' });
  });

  it('AC-M24-05: the save’s format doesn’t change', () => {
    const { game, storage } = newGame();
    game.openLevel(0);
    change(game);
    expect(Object.keys(JSON.parse(storage.getItem('bridge-game.progress')!))).toEqual(['version', 'levels']);
  });
});

describe('AC-M24-06: what Continue opens', () => {
  const names = new Map([['s1', 'My bridge']]);
  const target = (progress: Progress) => resumeTarget(progress, (id) => names.get(id) ?? null);
  const fresh = () => new Progress(memory() as StorageLike, IDS);

  it('AC-M24-06: the level, the free build or the saved bridge; none without a record', () => {
    const progress = fresh();
    expect(target(progress)).toBeNull();
    progress.lastBridge = { kind: 'level', id: 'first-crossing' };
    expect(target(progress)).toMatchObject({ kind: 'level', id: 'first-crossing', index: 0, number: 1, pack: 'main' });
    progress.lastBridge = { kind: 'free' };
    expect(target(progress)).toEqual({ kind: 'free' });
    progress.lastBridge = { kind: 'save', id: 's1' };
    expect(target(progress)).toEqual({ kind: 'save', saveId: 's1', name: 'My bridge' });
  });

  it('AC-M24-06: none when it can’t be opened: a deleted save, a locked level or an unknown one', () => {
    const progress = fresh();
    for (const last of [{ kind: 'save', id: 'gone' }, { kind: 'level', id: 'marsh' }, { kind: 'level', id: 'no-such-level' }] as const) {
      progress.lastBridge = last;
      expect(target(progress), last.id).toBeNull();
    }
  });
});
