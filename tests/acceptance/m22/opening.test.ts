// M22 acceptance: opening a sandbox save (AC-M22-01). Logic, with a real Game, store and Progress on an in-memory storage.
import { describe, expect, it } from 'vitest';
import { referenceOf } from '../../../src/learning/solution';
import { SandboxStore } from '../../../src/sandbox/store';
import { Memory } from '../s01/fixtures';
import { addRoad, goToSave, message, newGame, openSave, stored, type M22Game } from './support/game';
import { createSave, FIRST, reference, saveKey, STONE } from './support/saves';

/** A memory with a copy of First crossing (s1) whose design is its reference and whose vehicle is the truck. */
function firstCopy() {
  const memory = new Memory();
  const id = createSave(memory, { design: reference(FIRST), name: 'My copy' });
  const store = new SandboxStore(memory, () => new Date());
  expect(store.edit(id, reference(FIRST) as never, 'truck').ok, 'fixture check').toBe(true);
  return { memory, id };
}

describe('AC-M22-01: each save opens as its own place', () => {
  it('AC-M22-01: Game builds its own store from the third argument, Game.sandboxStore', () => {
    const game = newGame(new Memory());
    expect(game.sandboxStore, 'Game.sandboxStore is missing').toBeInstanceOf(SandboxStore);
  });

  it('AC-M22-01: open() also returns the save’s name', () => {
    const { memory, id } = firstCopy();
    expect((stored(memory, id) as { name?: string }).name).toBe('My copy');
  });

  it('AC-M22-01: Build shows the save’s design', () => {
    const { memory, id } = firstCopy();
    const game = newGame(memory);
    openSave(game, id);
    expect(game.editor.design).toEqual(reference(FIRST));
  });

  it('AC-M22-01: a copy of First crossing has the sandbox’s four materials', () => {
    const { memory, id } = firstCopy();
    const game = newGame(memory);
    openSave(game, id);
    expect([...game.level.materials].sort()).toEqual(['cable', 'road', 'steel', 'wood']);
  });

  it('AC-M22-01: a copy of the Stone arch has the four materials and masonry', () => {
    const memory = new Memory();
    const id = createSave(memory, { levelId: STONE });
    const game = newGame(memory);
    openSave(game, id);
    expect([...game.level.materials].sort()).toEqual(['cable', 'masonry', 'road', 'steel', 'wood']);
  });

  it('AC-M22-01: the save’s vehicle is chosen', () => {
    const { memory, id } = firstCopy();
    const game = newGame(memory);
    openSave(game, id);
    expect(game.vehicleChoice).toBe('truck');
    expect(game.vehicleLevel.vehicles).toEqual(['truck']);
  });

  it('AC-M22-01: the level’s ID is sandbox:s1 and referenceOf gives null for it', () => {
    const { memory, id } = firstCopy();
    expect(id, 'fixture check').toBe('s1');
    const game = newGame(memory);
    openSave(game, id);
    expect(game.level.id).toBe('sandbox:s1');
    expect(referenceOf(game.level)).toBeNull();
  });

  it('AC-M22-01: the level’s name is the save’s name, and the stored copy keeps the level’s own', () => {
    const { memory, id } = firstCopy();
    const game = newGame(memory);
    openSave(game, id);
    expect(game.level.name).toBe('My copy');
    game.editor.clear(); // a change, so the game writes the save
    expect(JSON.parse(memory.data.get(saveKey(id))!).scenario.name).toBe('First crossing');
  });

  it('AC-M22-01: Back goes to the main menu', () => {
    const { memory, id } = firstCopy();
    const game = newGame(memory);
    openSave(game, id);
    game.back();
    expect(game.screen).toBe('menu');
  });

  it('AC-M22-01: two saves of one level are two places: B shows its own design and vehicle, with nothing selected and Undo off, and A keeps your edit', () => {
    const memory = new Memory();
    const a = createSave(memory, { name: 'A' });
    const b = createSave(memory, { name: 'B', design: reference(FIRST) });
    expect(new SandboxStore(memory, () => new Date()).edit(b, reference(FIRST) as never, 'truck').ok, 'fixture check').toBe(true);
    const game = newGame(memory);
    openSave(game, a);
    addRoad(game);
    const edited = structuredClone(game.editor.design);
    game.builder.selection = { kind: 'member', id: edited.members[0].id };
    expect(game.editor.canUndo, 'fixture check').toBe(true);

    openSave(game, b);
    expect(game.editor.design).toEqual(reference(FIRST));
    expect(game.vehicleChoice).toBe('truck');
    expect(game.builder.selection).toBeNull();
    expect(game.editor.canUndo).toBe(false);

    openSave(game, a);
    expect(game.editor.design).toEqual(edited);
    expect(game.vehicleChoice).toBe('car');
  });

  it('AC-M22-01: the save that’s already open stays as it is, with its undo history, after the menu', () => {
    const { memory, id } = firstCopy();
    const game = newGame(memory);
    openSave(game, id);
    game.editor.clear();
    addRoad(game);
    const edited = structuredClone(game.editor.design);
    const editor = game.editor;
    game.back();
    expect(game.screen).toBe('menu');
    openSave(game, id);
    expect(game.editor).toBe(editor);
    expect(game.editor.design).toEqual(edited);
    expect(game.editor.canUndo).toBe(true);
  });
});

/** Each way a save can't be opened: put s2 (or nothing) in storage, and return its ID. */
const broken: [string, (memory: Memory) => string][] = [
  ['missing', () => 's9'],
  ['damaged', (m) => { m.data.set(saveKey('s2'), '{"version":1,"id":"s2",'); return 's2'; }],
  ['from a newer version', (m) => { m.json(saveKey('s2'), { version: 2, id: 's2' }); return 's2'; }],
  ['with a design that fails the import check', (m) => {
    const save = JSON.parse(m.data.get(saveKey('s1'))!);
    save.id = 's2';
    save.design = { schemaVersion: 1, joints: [], members: [{ id: 'M1', a: 'A1', b: 'nowhere', material: 'road' }] };
    m.json(saveKey('s2'), save);
    return 's2';
  }],
];

/** Level 1 open in Build with one piece on it. */
function onLevelOne(memory: Memory): M22Game {
  const game = newGame(memory);
  game.openLevel(0);
  addRoad(game);
  return game;
}

const snapshot = (game: M22Game) => ({ screen: game.screen, place: structuredClone(game.place), level: game.level.id, design: structuredClone(game.editor.design), canUndo: game.editor.canUndo });

describe('AC-M22-01: a save that can’t be opened doesn’t open', () => {
  for (const [label, breakIt] of broken) {
    it(`AC-M22-01: a save that is ${label}: the screen, place and open bridge stay, and sandboxMessage has the store’s reason`, () => {
      const { memory } = firstCopy();
      const bad = breakIt(memory);
      const why = new SandboxStore(memory, () => new Date()).open(bad);
      expect(why.ok, 'fixture check: the store refuses it').toBe(false);
      const game = onLevelOne(memory);
      const before = snapshot(game);
      goToSave(game, bad);
      expect(snapshot(game)).toEqual(before);
      expect(message(game)).toContain((why as { reason: string }).reason);
    });
  }

  it('AC-M22-01: from the menu, a save that can’t be opened leaves you on the menu', () => {
    const { memory } = firstCopy();
    const game = newGame(memory);
    game.navigate('menu');
    goToSave(game, 's9');
    expect(game.screen).toBe('menu');
    expect(message(game)).not.toBe('');
  });

  it('AC-M22-01: without storage there is no store, and it says sandbox saves can’t be used here', () => {
    const { memory, id } = firstCopy();
    const game = newGame(memory, { withStorage: false });
    expect(game.sandboxStore, 'Game.sandboxStore without storage').toBeNull();
    game.navigate('menu');
    goToSave(game, id);
    expect(game.screen).toBe('menu');
    expect(message(game)).toMatch(/saved bridges can['’]t be used here/i); // M34 revision
  });

  it('AC-M22-01: the next save that opens clears the message', () => {
    const { memory, id } = firstCopy();
    const game = newGame(memory);
    goToSave(game, 's9');
    expect(message(game)).not.toBe('');
    openSave(game, id);
    expect(message(game)).toBe('');
  });
});
