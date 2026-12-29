// M22 acceptance: the default sandbox doesn't change (AC-M22-05). "Existing sandbox tests pass unchanged" is those tests'
// own job (M5, M6 and M20), run by CI.
import { expect, it } from 'vitest';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { levelTitle } from '../../../src/ui/level-title';
import { Memory } from '../s01/fixtures';
import { addRoad, newGame, openSave } from './support/game';
import { createSave, FIRST, reference } from './support/saves';

const OLD_BRIDGE = { schemaVersion: 1, joints: [{ id: 'j1', x: 6, y: 1 }], members: [{ id: 'm1', a: 'A1', b: 'j1', material: 'wood' }] };

/** An older campaign save with a sandbox bridge in it. */
function older() {
  const memory = new Memory();
  memory.json(PROGRESS_KEY, { version: 1, levels: { sandbox: { stars: 0, hints: 0, best: null, last: OLD_BRIDGE } } });
  return memory;
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
it('AC-M22-05: Free build opens the bridge from an older save', () => {
  const game = newGame(older());
  game.navigate('menu');
  game.openSandbox();
  expect(game.editor.design).toEqual(OLD_BRIDGE);
});

it('AC-M22-05: an edit is saved to the same record, and writes no sandbox-save key', () => {
  const memory = older();
  const game = newGame(memory);
  game.openSandbox();
  addRoad(game);
  expect(JSON.parse(memory.data.get(PROGRESS_KEY)!).levels.sandbox.last).toEqual(game.editor.design);
  expect([...memory.data.keys()].filter((k) => k.startsWith('bridge-game.sandbox.'))).toEqual([]);
});

// Revised 2026-12-29 (S14): the sandbox gains Stone
it('AC-M22-05: it keeps its ID, title, five materials and vehicles, starting on the car', () => {
  const game = newGame(older());
  game.openSandbox();
  expect(game.level.id).toBe('sandbox');
  // Revised 2026-12-29 (the user renamed the first site "Ravine").
  expect(levelTitle(game.place, game.level, ALL_LEVELS)).toBe('Ravine');
  expect([...game.level.materials].sort()).toEqual(['cable', 'masonry', 'road', 'steel', 'wood']);
  expect([game.canChooseVehicle, game.vehicleChoice]).toEqual([true, 'car']);
});

it('AC-M22-05: it and a sandbox save are different places: each shows its own bridge', () => {
  const memory = older();
  const id = createSave(memory, { design: reference(FIRST) });
  const game = newGame(memory);
  game.openSandbox();
  expect(game.editor.design).toEqual(OLD_BRIDGE);
  openSave(game, id);
  expect(game.editor.design).toEqual(reference(FIRST));
  game.openSandbox();
  expect(game.level.id).toBe('sandbox');
  expect(game.editor.design).toEqual(OLD_BRIDGE);
  openSave(game, id);
  expect(game.editor.design).toEqual(reference(FIRST));
});
