// AC-S6-03: what Carry on remembers.
//
// Contract (docs/acceptance/S6-landing.md, "Conventions"): src/sandbox/carry-on.ts, DOM-free, exports
//   recordFor(place, screen): the record for a bridge just opened, or null (campaign and custom levels)
//   writeCarryOn(storage, record): boolean, never throws; only the key bridge-game.sandbox.last
//   readCarryOn(storage, saves): { saveId, mode, name, levelName } | null, where saves is SandboxStore.load().saves
// Deleting the named save removes the key: no export does that, so it's checked in carry-on.spec.ts.
import { describe, expect, it } from 'vitest';
import { readCarryOn, recordFor, writeCarryOn } from '../../../src/sandbox/carry-on';
import { SandboxStore, type SandboxStorage } from '../../../src/sandbox/store';
import { createSave, FIRST, saveKey, STONE } from '../m22/support/saves';

const KEY = 'bridge-game.sandbox.last';
const INDEX = 'bridge-game.sandbox.index';

/** In-memory storage that logs every write and removal, and can refuse them. */
class Memory implements SandboxStorage {
  readonly data = new Map<string, string>();
  readonly log: string[] = [];
  refuse = new Set<'get' | 'set' | 'remove'>();
  get length() { return this.data.size; }
  key(i: number) { return [...this.data.keys()][i] ?? null; }
  getItem(k: string) {
    if (this.refuse.has('get')) throw new Error('refused');
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.log.push('set ' + k);
    if (this.refuse.has('set')) throw new Error('full');
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.log.push('remove ' + k);
    if (this.refuse.has('remove')) throw new Error('refused');
    this.data.delete(k);
  }
}

const store = (m: Memory) => new SandboxStore(m, () => new Date('2026-12-26T00:00:00.000Z'));
const saves = (m: Memory) => store(m).load(false).saves;
const read = (m: Memory) => readCarryOn(m, saves(m));
const stored = (m: Memory) => m.data.get(KEY);

/** Two saves, s1 "Arch" on Stone arch and s2 "Plank" on First crossing. */
function memory() {
  const m = new Memory();
  createSave(m, { name: 'Arch', levelId: STONE });
  createSave(m, { name: 'Plank', levelId: FIRST });
  m.log.length = 0;
  return m;
}

const saveRecord = (saveId: string, mode: 'build' | 'destroy') => ({ version: 1 as const, kind: 'save' as const, saveId, mode });
const save = (saveId: string) => ({ kind: 'sandbox-save' as const, saveId });
const free = { kind: 'sandbox' as const };
const starter = { kind: 'sandbox-copy' as const };

/** Open a bridge: record it, as the screen does. */
function open(m: Memory, place: Parameters<typeof recordFor>[0], screen: 'build' | 'destroy') {
  const record = recordFor(place, screen);
  expect(record, `a record for ${place.kind} in ${screen}`).not.toBeNull();
  return writeCarryOn(m, record!);
}

describe('recordFor', () => {
  it('AC-S6-03: recordFor gives a save record in Build mode for a saved bridge open in Build', () => {
    expect(recordFor(save('s3'), 'build')).toEqual(saveRecord('s3', 'build'));
  });

  it('AC-S6-03: recordFor gives a save record in Destroy it mode for a saved bridge open in Destroy it', () => {
    expect(recordFor(save('s3'), 'destroy')).toEqual(saveRecord('s3', 'destroy'));
  });

  it('AC-S6-03: recordFor gives a free record for your free build', () => {
    expect(recordFor(free, 'build')).toEqual({ version: 1, kind: 'free', mode: 'build' });
  });

  it('AC-S6-03: recordFor gives a starter record for the starter in Destroy it', () => {
    expect(recordFor(starter, 'destroy')).toEqual({ version: 1, kind: 'starter', mode: 'destroy' });
  });

  it('AC-S6-03: recordFor gives nothing for campaign levels and custom levels', () => {
    expect(recordFor(save('s1'), 'build'), 'fixture check: a saved bridge has a record').not.toBeNull();
    for (const place of [{ kind: 'level', index: 0 }, { kind: 'custom' }]) {
      expect(recordFor(place as never, 'build'), place.kind).toBeNull();
      expect(recordFor(place as never, 'destroy'), place.kind).toBeNull();
    }
  });
});

describe('writeCarryOn', () => {
  it('AC-S6-03: writeCarryOn stores the record as JSON under bridge-game.sandbox.last and returns true', () => {
    const m = memory();
    expect(writeCarryOn(m, saveRecord('s1', 'destroy'))).toBe(true);
    expect(JSON.parse(stored(m)!)).toEqual(saveRecord('s1', 'destroy'));
  });

  it('AC-S6-03: writeCarryOn writes, removes and clears no other key', () => {
    const m = memory();
    m.data.set('bridge-game.progress', 'campaign');
    const before = new Map(m.data);
    writeCarryOn(m, saveRecord('s1', 'build'));
    expect(m.log).toEqual(['set ' + KEY]);
    expect([...m.data].filter(([k]) => k !== KEY)).toEqual([...before]);
  });

  it('AC-S6-03: the record is not a save: the saved list is unchanged', () => {
    const m = memory();
    const before = saves(m);
    writeCarryOn(m, saveRecord('s1', 'build'));
    expect(stored(m), 'fixture check: written').toBeDefined();
    expect(saves(m)).toEqual(before);
  });

  it('AC-S6-03: a refused write removes the old record, returns false and throws nothing', () => {
    const m = memory();
    expect(writeCarryOn(m, saveRecord('s1', 'build'))).toBe(true);
    m.refuse.add('set');
    let result: boolean | undefined;
    expect(() => { result = writeCarryOn(m, saveRecord('s2', 'destroy')); }).not.toThrow();
    expect(result).toBe(false);
    expect(stored(m)).toBeUndefined();
    expect(read(m)).toBeNull();
  });

  it('AC-S6-03: when writing and removing are both refused the old record stays and nothing is thrown', () => {
    const m = memory();
    expect(writeCarryOn(m, saveRecord('s1', 'build'))).toBe(true);
    const old = stored(m);
    m.refuse.add('set').add('remove');
    let result: boolean | undefined;
    expect(() => { result = writeCarryOn(m, saveRecord('s2', 'destroy')); }).not.toThrow();
    expect(result).toBe(false);
    expect(stored(m)).toBe(old);
  });

  it('AC-S6-03: with a read-only list nothing is written and Carry on keeps the record it had', () => {
    const m = memory();
    expect(writeCarryOn(m, saveRecord('s1', 'build'))).toBe(true);
    const old = stored(m);
    m.data.set(INDEX, '{"version":2}');
    m.log.length = 0;
    writeCarryOn(m, saveRecord('s2', 'destroy'));
    expect(m.log).toEqual([]);
    expect(stored(m)).toBe(old);
  });
});

describe('readCarryOn', () => {
  it('AC-S6-03: readCarryOn gives the save ID, mode, name and level name of the recorded save', () => {
    const m = memory();
    writeCarryOn(m, saveRecord('s1', 'destroy'));
    expect(read(m)).toEqual({ saveId: 's1', mode: 'destroy', name: 'Arch', levelName: 'Stone arch' });
    writeCarryOn(m, saveRecord('s2', 'build'));
    expect(read(m)).toEqual({ saveId: 's2', mode: 'build', name: 'Plank', levelName: 'First crossing' });
  });

  it('AC-S6-03: a rename shows at once', () => {
    const m = memory();
    writeCarryOn(m, saveRecord('s1', 'build'));
    expect(store(m).rename('s1', 'Vault')).toMatchObject({ ok: true });
    expect(read(m)).toMatchObject({ saveId: 's1', name: 'Vault' });
  });

  for (const [what, place, screen] of [['your free build', free, 'build'], ['the starter', starter, 'destroy']] as const) {
    it(`AC-S6-03: opening ${what} after a saved bridge replaces the record, so Carry on gives nothing`, () => {
      const m = memory();
      open(m, save('s1'), 'build');
      expect(read(m), 'fixture check: the save is offered first').not.toBeNull();
      expect(open(m, place, screen)).toBe(true);
      expect(read(m)).toBeNull();
    });
  }

  it('AC-S6-03: choosing another bridge on the Destroy it shelf replaces the record', () => {
    const m = memory();
    open(m, save('s1'), 'destroy');
    open(m, save('s2'), 'destroy');
    expect(read(m)).toMatchObject({ saveId: 's2', mode: 'destroy' });
  });

  /** A good record first, so a reader that always gives null can't pass. */
  function recorded() {
    const m = memory();
    writeCarryOn(m, saveRecord('s1', 'build'));
    expect(read(m), 'fixture check: the good record is read').not.toBeNull();
    return m;
  }

  for (const [what, text] of [
    ['no key', null],
    ['text that is not JSON', '{nope'],
    ['a kind other than save', JSON.stringify({ version: 1, kind: 'mystery', saveId: 's1', mode: 'build' })],
    ['a save ID that is missing', JSON.stringify(saveRecord('s9', 'build'))],
  ] as const) {
    it(`AC-S6-03: readCarryOn gives nothing for ${what}`, () => {
      const m = recorded();
      if (text === null) m.data.delete(KEY);
      else m.data.set(KEY, text);
      expect(read(m)).toBeNull();
    });
  }

  it('AC-S6-03: a record from a newer version gives nothing and is left alone', () => {
    const m = recorded();
    const text = JSON.stringify({ ...saveRecord('s1', 'build'), version: 2 });
    m.data.set(KEY, text);
    m.log.length = 0;
    expect(read(m)).toBeNull();
    expect(stored(m)).toBe(text);
    expect(m.log).toEqual([]);
  });

  for (const [what, value] of [['damaged', '{'], ['newer', '{"version":2}']] as const) {
    it(`AC-S6-03: readCarryOn gives nothing when the named save is ${what}`, () => {
      const m = recorded();
      m.data.set(saveKey('s1'), value);
      expect(saves(m).find(s => s.id === 's1')?.status, 'fixture check').toBe(what === 'damaged' ? 'unreadable' : 'newer');
      expect(read(m)).toBeNull();
    });
  }

  it('AC-S6-03: readCarryOn gives nothing, and throws nothing, when storage cannot be read', () => {
    const m = recorded();
    const list = saves(m);
    m.refuse.add('get');
    let result: unknown;
    expect(() => { result = readCarryOn(m, list); }).not.toThrow();
    expect(result).toBeNull();
  });

  it('AC-S6-03: after the named save is deleted, readCarryOn gives nothing', () => {
    const m = recorded();
    expect(store(m).remove('s1')).toMatchObject({ ok: true });
    expect(read(m)).toBeNull();
  });

  it('AC-S6-03: the same sequence of opens gives the same record every time', () => {
    const run = () => {
      const m = memory();
      open(m, save('s1'), 'build');
      open(m, free, 'build');
      open(m, save('s2'), 'destroy');
      return stored(m);
    };
    const first = run();
    expect(JSON.parse(first!)).toEqual(saveRecord('s2', 'destroy'));
    expect(run()).toBe(first);
  });
});

