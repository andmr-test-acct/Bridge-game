import { expect, it } from 'vitest';
import {
  design, entry, fixture, INDEX, index, key, LATER, load, refused, remix, save, short, success, unchanged,
} from './fixtures';

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
it('AC-S1-06: allocates s1 then s2 at the same instant, saving each before its index', () => {
  const { store, memory } = fixture();
  memory.data.delete(INDEX);
  expect(success(store.create(remix())).id).toBe('s1');
  expect(success(store.create({ ...remix(), name: 'Second' })).id).toBe('s2');
  expect(memory.calls).toEqual(['set ' + key('s1'), 'set ' + INDEX, 'set ' + key('s2'), 'set ' + INDEX]);
  const entries = ['s1', 's2'].map(id => entry(id === 's1' ? save(id) : { ...save(id), name: 'Second' }, memory.getItem(key(id))!));
  expect(memory.index()).toStrictEqual(index(3, ...entries));
});

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
it('AC-S1-06: uses a saved nextId ahead of the highest remaining ID', () => {
  const { store, memory } = fixture(save());
  memory.json(INDEX, index(7, entry(save())));
  expect(success(store.create({ ...remix(), name: 'Second' })).id).toBe('s7');
  expect(memory.read('s7').id).toBe('s7');
  expect(memory.index().nextId).toBe(8);
});

const operations = ['create', 'edit', 'rename'] as const;
type Operation = typeof operations[number];
function change(op: Operation) {
  const f = fixture(save(), save('s2'));
  f.advance();
  const id = op === 'create' ? 's3' : 's2';
  const run = () => {
    if (op === 'create') return f.store.create({ ...remix(), name: 'New' });
    if (op === 'edit') return f.store.edit(id, design(0.25));
    return f.store.rename(id, '  New\t');
  };
  const expected = {
    ...save(id), name: op === 'edit' ? 'Arch' : 'New', updatedAt: LATER,
    design: op === 'edit' ? design(0.25) : design(),
    ...(op === 'create' ? { createdAt: LATER } : {}),
  };
  return { ...f, id, run, expected };
}

for (const op of ['edit', 'rename'] as const) {
  it(`AC-S1-06: ${op} by ID keeps creation time, writes the changed save first and replaces its entry once`, () => {
    const { memory, id, run, expected } = change(op);
    success(run());
    expect(memory.calls).toEqual(['set ' + key(id), 'set ' + INDEX]);
    expect(memory.read(id)).toStrictEqual(expected);
    expect(memory.read('s1')).toStrictEqual(save());
    const updated = entry(expected, memory.getItem(key(id))!);
    const actual = memory.index();
    actual.saves.sort((a, b) => a.id.localeCompare(b.id));
    expect(actual).toStrictEqual(index(3, entry(save()), updated));
  });
}

for (const n of [1, 40]) {
  it(`AC-S1-06: rename accepts ${n} trimmed characters in both records`, () => {
    const { store, memory } = fixture(save());
    const name = 'n'.repeat(n);
    success(store.rename('s1', '  ' + name + '  '));
    expect(memory.read().name).toBe(name);
    expect(memory.index().saves).toMatchObject([{ name }]);
  });
}
for (const [label, name] of [['blank', '  \n '], ['too long', 'z'.repeat(41)]]) {
  it(`AC-S1-06: refuses a ${label} rename before writing`, () => {
    const { store, memory } = fixture(save());
    const before = new Map(memory.data);
    refused(store.rename('s1', name), /name|character|blank/i);
    unchanged(memory, before);
  });
}

for (const op of operations) {
  for (const error of ['SecurityError', 'QuotaExceededError'] as const) {
    const reason = error === 'QuotaExceededError' ? /space|quota|full|room|storage/i : /blocked|storage|permission|denied|save/i;
    it(`AC-S1-06: ${op} stops on save ${error} with both original values intact`, () => {
      const { memory, id, run } = change(op);
      const before = new Map(memory.data);
      memory.blocked.set('set ' + key(id), error);
      refused(run(), reason);
      expect(memory.calls).toEqual(['set ' + key(id)]);
      expect(memory.data).toEqual(before);
    });

    it(`AC-S1-06: ${op} reports index ${error} but keeps the successful save`, () => {
      const { memory, id, run, expected } = change(op);
      const oldIndex = memory.getItem(INDEX);
      memory.blocked.set('set ' + INDEX, error);
      refused(run(), reason);
      expect(memory.calls).toEqual(['set ' + key(id), 'set ' + INDEX]);
      expect(memory.read(id)).toMatchObject(expected);
      expect(memory.getItem(INDEX)).toBe(oldIndex);
    });

    it(`AC-S1-06: the next load repairs a failed ${op} index write after ${error}`, () => {
      const { memory, id, run, reload, expected } = change(op);
      memory.blocked.set('set ' + INDEX, error);
      refused(run(), reason);
      memory.blocked.clear();
      memory.calls.length = 0;
      const repaired = reload();
      const list = load(repaired);
      expect(list.reason).toBeUndefined();
      expect(list.saves.find(s => s.id === id)?.name).toBe(expected.name);
      expect(memory.calls).toEqual(['set ' + INDEX]);
      expect(memory.index().saves).toContainEqual(entry(expected, memory.getItem(key(id))!));
      expect(success(repaired.open(id)).design).toStrictEqual(expected.design);
    });
  }
}

for (const [label, stale] of Object.entries({
  'a missing entry': index(2),
  'a leftover entry after deletion': index(3, entry(save()), entry(save('s2'))),
  'a stale name': index(2, { ...entry(save()), name: 'Old' }),
  'a stale source level': index(2, { ...entry(save()), sourceLevelId: 'elsewhere' }),
  'a stale timestamp': index(2, { ...entry(save()), updatedAt: LATER }),
  'a stale character count': index(2, { ...entry(save()), chars: 8 }),
})) {
  it(`AC-S1-06: repairs ${label} from the actual keys`, () => {
    const { store, memory } = fixture(save());
    memory.json(INDEX, stale);
    expect(load(store).saves).toMatchObject([{ id: 's1', name: 'Arch' }]);
    expect(memory.calls).toEqual(['set ' + INDEX]);
    expect(memory.index().saves).toStrictEqual([entry(save())]);
  });
}

for (const format of ['short', 'future game'] as const) {
  it(`AC-S1-06: a consistent ${format} entry for a newer save causes no writes or removals`, () => {
    const { memory, store } = fixture(save());
    const raw = '{"version":3,"payload":"🌉"}';
    memory.data.set(key('s2'), raw);
    const future = format === 'short' ? short('s2', 'newer', raw) : entry(save('s2'), raw);
    memory.json(INDEX, index(3, entry(save()), future));
    const before = new Map(memory.data);
    expect(load(store).saves).toContainEqual(expect.objectContaining({ id: 's2', status: 'newer' }));
    unchanged(memory, before);
  });
}
