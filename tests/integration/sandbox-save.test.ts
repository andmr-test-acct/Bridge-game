// M22: Game with the real sandbox store: open, edit, fail, recover and switch.
import { expect, it } from 'vitest';
import { emptyDesign } from '../../src/core/design';
import { Game } from '../../src/game';
import { ALL_LEVELS } from '../../src/levels/packs';
import { SandboxStore, type SandboxStorage } from '../../src/sandbox/store';
import { Progress } from '../../src/storage/progress';

function setup() {
  const data = new Map<string, string>();
  const state = { full: false };
  const storage: SandboxStorage = {
    get length() {
      return data.size;
    },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      if (state.full) throw new Error('full');
      data.set(k, v);
    },
    removeItem: (k) => void data.delete(k),
  };
  const store = new SandboxStore(storage, () => new Date());
  const make = (name: string) => {
    const made = store.create({ level: ALL_LEVELS[0], packId: 'main', name, start: 'empty', design: emptyDesign() });
    if (!made.ok) throw new Error(made.reason);
    return made.id;
  };
  const ids = ALL_LEVELS.map((l) => l.id);
  const game = new Game(undefined, new Progress(storage, ids), storage);
  const open = (saveId: string) => game.navigate('build', { kind: 'sandbox-save', saveId });
  const stored = (id: string) => {
    const r = store.open(id);
    if (!r.ok) throw new Error(r.reason);
    return r;
  };
  return { game, state, make, open, stored };
}

const road = (game: Game, from: number) => game.editor.addMember({ x: from, y: 0 }, { x: from + 2, y: 0 }, 'road');

it('opens, edits, fails, recovers and switches', () => {
  const { game, state, make, open, stored } = setup();
  const [a, b] = [make('A'), make('B')];

  open(a);
  road(game, 0);
  expect(stored(a).design).toEqual(game.editor.design);

  state.full = true;
  road(game, 2);
  expect(game.sandboxMessage).not.toBe('');
  const reason = game.sandboxMessage;
  // Back to the open save: its unsaved change is still on screen, and still says so.
  game.navigate('menu');
  state.full = false;
  open(a);
  expect([game.sandboxMessage, game.editor.design.members.length]).toEqual([reason, 2]);
  expect(stored(a).design.members).toHaveLength(1);

  game.setVehicleChoice('truck');
  expect([game.sandboxMessage, stored(a).design.members.length, stored(a).vehicle]).toEqual(['', 2, 'truck']);

  open(b);
  expect([game.level.name, game.editor.design.members.length, game.vehicleChoice]).toEqual(['B', 0, 'car']);
  road(game, 0);
  expect(stored(b).rules).not.toHaveProperty('vehicle');
});

it('shows a new name when the open save was renamed', () => {
  const { game, make, open } = setup();
  const id = make('Old');
  open(id);
  game.sandboxStore!.rename(id, 'New');
  game.navigate('menu');
  open(id);
  expect(game.level.name).toBe('New');
});

it('the campaign view offers your designs, and nothing for an unknown level', () => {
  const { game } = setup();
  const first = ALL_LEVELS[0].id;
  game.navigate('build', { kind: 'level', index: 0 });
  road(game, 0);
  const view = game.campaignView;
  expect(view.last(first)).toEqual(game.editor.design);
  expect([view.best(first), view.last('nope'), view.stars(first), view.ownStars(first), view.levelOpen(first)]).toEqual([null, null, 0, 0, true]);
});
