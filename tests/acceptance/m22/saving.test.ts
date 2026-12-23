// M22 acceptance: your changes go to the open save, and only there (AC-M22-02).
import { describe, expect, it } from 'vitest';
import { SandboxStore } from '../../../src/sandbox/store';
import { Memory } from '../s01/fixtures';
import { addRoad, message, newGame, openSave, stored, type M22Game } from './support/game';
import { createSave, saveKey } from './support/saves';

/** An in-memory storage that can start refusing every write, as a full or blocked browser does. */
class Refusing extends Memory {
  refuse: 'QuotaExceededError' | 'SecurityError' | null = null;
  setItem(k: string, value: string) {
    if (this.refuse) throw new DOMException('Storage refused the operation', this.refuse);
    super.setItem(k, value);
  }
}

/** Two copies of First crossing; s1 is open, with one piece already placed and saved. */
function open(memory = new Refusing()) {
  const id = createSave(memory, { name: 'Mine' });
  const other = createSave(memory, { name: 'Other' });
  const game = newGame(memory);
  openSave(game, id);
  return { memory, id, other, game };
}

const changes: [string, (game: M22Game) => void][] = [
  ['an edit', (g) => addRoad(g, 2)],
  ['an undo', (g) => g.builder.undo()],
  ['a redo', (g) => { g.builder.undo(); g.builder.redo(); }],
  ['a clear', (g) => { g.clearDesign(); g.answerClear('everything'); }],
];

describe('AC-M22-02: each change is in the save when it’s opened again, and no other save’s text changes', () => {
  for (const [label, change] of changes) {
    it(`AC-M22-02: ${label} is in the save`, () => {
      const { memory, id, other, game } = open();
      addRoad(game, 0);
      const before = structuredClone(game.editor.design);
      const otherText = memory.data.get(saveKey(other));
      change(game);
      if (label !== 'a redo') expect(game.editor.design, 'fixture check: it changed the bridge').not.toEqual(before);
      expect(stored(memory, id).design).toEqual(game.editor.design);
      expect(memory.data.get(saveKey(other))).toBe(otherText);
    });
  }

  it('AC-M22-02: a new vehicle is in the save', () => {
    const { memory, id, other, game } = open();
    const otherText = memory.data.get(saveKey(other));
    game.setVehicleChoice('truck');
    expect(stored(memory, id).vehicle).toBe('truck');
    expect(stored(memory, id).rules.vehicle).toBe('truck');
    expect(memory.data.get(saveKey(other))).toBe(otherText);
  });

  it('AC-M22-02: opening a save writes nothing to any key', () => {
    const memory = new Refusing();
    const id = createSave(memory);
    memory.calls.length = 0;
    const before = new Map(memory.data);
    const game = newGame(memory);
    openSave(game, id);
    expect(memory.calls).toEqual([]);
    expect(memory.data).toEqual(before);
  });

  it('AC-M22-02: an edit doesn’t record a vehicle until you pick one', () => {
    const { memory, id, game } = open();
    addRoad(game);
    expect(stored(memory, id).design, 'fixture check: the edit was saved').toEqual(game.editor.design);
    expect(stored(memory, id).rules).not.toHaveProperty('vehicle');
    game.setVehicleChoice('truck');
    expect(stored(memory, id).rules.vehicle).toBe('truck');
  });
});

/** Each way a write fails: how to cause it, after one good edit. */
const failures: [string, (memory: Refusing, id: string) => void][] = [
  ['the storage is full', (m) => { m.refuse = 'QuotaExceededError'; }],
  ['the storage is blocked', (m) => { m.refuse = 'SecurityError'; }],
  ['a sandbox limit is reached', (m) => { m.data.set('bridge-game.sandbox.filler', 'x'.repeat(500_000)); }],
  ['the save was deleted in another tab', (m, id) => { expect(new SandboxStore(m, () => new Date()).remove(id).ok, 'fixture check').toBe(true); }],
];

describe('AC-M22-02: a failed write throws nothing and keeps the last good text', () => {
  for (const [label, cause] of failures) {
    it(`AC-M22-02: when ${label}: your bridge stays, the stored text is unchanged and sandboxMessage has the reason`, () => {
      const { memory, id, game } = open();
      addRoad(game, 0);
      expect(message(game)).toBe('');
      cause(memory, id);
      const good = memory.data.get(saveKey(id));
      expect(() => addRoad(game, 2)).not.toThrow();
      expect(game.editor.design.members).toHaveLength(2);
      expect(memory.data.get(saveKey(id))).toBe(good);
      const probe = new SandboxStore(memory, () => new Date()).edit(id, game.editor.design);
      expect(probe.ok, 'fixture check: the store refuses it too').toBe(false);
      expect(message(game)).toContain((probe as { reason: string }).reason);
    });
  }

  it('AC-M22-02: a save deleted in another tab isn’t created again', () => {
    const { memory, id, game } = open();
    addRoad(game, 0);
    new SandboxStore(memory, () => new Date()).remove(id);
    addRoad(game, 2);
    game.setVehicleChoice('truck');
    game.builder.undo();
    expect(memory.data.has(saveKey(id))).toBe(false);
    expect(message(game)).not.toBe('');
  });

  it('AC-M22-02: once a write works, everything since the failure is saved and the message goes', () => {
    const { memory, id, game } = open();
    memory.refuse = 'QuotaExceededError';
    addRoad(game, 0);
    addRoad(game, 2);
    game.setVehicleChoice('truck');
    expect(message(game)).not.toBe('');
    memory.refuse = null;
    addRoad(game, 4);
    const now = stored(memory, id);
    expect(now.design).toEqual(game.editor.design);
    expect(now.design.members).toHaveLength(3);
    expect(now.rules.vehicle).toBe('truck');
    expect(message(game)).toBe('');
  });
});
