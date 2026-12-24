import { expect, it } from 'vitest';
import {
  BACKUP, design, entry, fixture, INDEX, index, key, load, type Memory, refused, remix, save, short, success, unchanged,
} from './fixtures';

const bad = '  {"id":"s44","name":"🌉"';
const newer = ' { "version": 9, "id": "s91", "name":"🌉" }\n';
const brokenIndex = '  {"version": 1, "saves": [ 🌉';
const mixedEntries = [entry(save()), short('s7', 'unreadable', bad), short('s12', 'newer', newer)];
const damaged = [
  { id: 's7', status: 'unreadable', raw: bad, why: /can.t be read|cannot be read|unreadable|couldn.t read/i },
  { id: 's12', status: 'newer', raw: newer, why: /newer version|later version|newer game/i },
];

function mixed() {
  const f = fixture(save());
  f.memory.data.set(key('s12'), newer);
  f.memory.data.set(key('s7'), bad);
  f.memory.json(INDEX, index(13, ...mixedEntries));
  return f;
}

function intact(memory: Memory) {
  for (const { id, raw } of damaged) expect(memory.getItem(key(id))).toBe(raw);
}

function validIndex(memory: Memory, expected = mixedEntries) {
  const actual = memory.index();
  expect(actual.version).toBe(1);
  expect(Number.isInteger(actual.nextId)).toBe(true);
  expect(actual.nextId).toBeGreaterThan(Math.max(...expected.map(s => Number(s.id.slice(1)))));
  expect(actual.saves).toHaveLength(expected.length);
  for (const e of expected) expect(actual.saves).toContainEqual(e);
}

for (const { id, why, status } of damaged) {
  it(`AC-S1-07: lists a ${status} save with its own explanation alongside readable saves`, () => {
    const { store, memory } = mixed();
    const list = load(store);
    expect(list.saves).toHaveLength(3);
    const item = list.saves.find(s => s.id === id);
    expect(item?.status).toBe(status);
    expect(item?.reason).toMatch(why);
    intact(memory);
  });
  for (const action of ['open', 'edit', 'rename'] as const) {
    it(`AC-S1-07: refuses to ${action} a ${status} save and preserves its exact bytes`, () => {
      const { store, memory } = mixed();
      const before = new Map(memory.data);
      const result = action === 'open' ? store.open(id) : action === 'edit' ? store.edit(id, design()) : store.rename(id, 'Other');
      refused(result, why);
      unchanged(memory, before);
    });
  }
}

it('AC-S1-07: a good save still lists and opens alongside damaged and newer saves', () => {
  const { store, memory } = mixed();
  expect(load(store).saves).toContainEqual(expect.objectContaining({ id: 's1', name: 'Arch' }));
  expect(success(store.open('s1')).design).toStrictEqual(design());
  intact(memory);
});

it('AC-S1-07: a good save still accepts edits without changing its neighbours', () => {
  const { store, memory, reload } = mixed();
  success(store.edit('s1', design(0.25)));
  expect(success(reload().open('s1')).design).toStrictEqual(design(0.25));
  intact(memory);
  validIndex(memory, [entry({ ...save(), design: design(0.25) }), ...mixedEntries.slice(1)]);
});

for (const action of ['load', 'create', 'edit', 'rename', 'delete readable', 'delete unreadable', 'delete newer'] as const) {
  it(`AC-S1-07: newer index blocks all writes including backup and repair on ${action}`, () => {
    const { memory, store } = mixed();
    memory.data.set(INDEX, '{"version":2}');
    const before = new Map(memory.data);
    const why = /newer|read.only|later version/i;
    switch (action) {
      case 'load': expect(load(store).reason).toMatch(why); break;
      case 'create': refused(store.create(remix()), why); break;
      case 'edit': refused(store.edit('s1', design(0.25)), why); break;
      case 'rename': refused(store.rename('s1', 'Other'), why); break;
      case 'delete readable': refused(store.remove('s1'), why); break;
      case 'delete unreadable': refused(store.remove('s7'), why); break;
      case 'delete newer': refused(store.remove('s12'), why); break;
    }
    unchanged(memory, before);
  });
}

type Fault = 'missing' | 'unreadable' | 'stale';
function damagedIndex(fault: Fault) {
  const f = mixed();
  if (fault === 'missing') f.memory.data.delete(INDEX);
  if (fault === 'unreadable') f.memory.data.set(INDEX, brokenIndex);
  if (fault === 'stale') f.memory.json(INDEX, index(2, entry(save())));
  return f;
}

for (const fault of ['missing', 'unreadable', 'stale'] as const) {
  it(`AC-S1-07: rebuilds a ${fault} index with every key once, actual character counts and a safe nextId`, () => {
    const { memory, store } = damagedIndex(fault);
    const list = load(store);
    expect(list.reason).toBeUndefined();
    expect(list.saves.map(s => s.id).sort()).toEqual(['s1', 's12', 's7']);
    if (fault === 'unreadable') {
      expect(memory.calls).toEqual(['set ' + BACKUP, 'set ' + INDEX]);
      expect(memory.getItem(BACKUP)).toBe(brokenIndex);
    } else {
      expect(memory.calls).toEqual(['set ' + INDEX]);
    }
    validIndex(memory);
    intact(memory);
  });

  it(`AC-S1-07: after repairing a ${fault} index the same list loads without any writes or removals`, () => {
    const { memory, store, reload } = damagedIndex(fault);
    const first = load(store);
    validIndex(memory);
    memory.calls.length = 0;
    const before = new Map(memory.data);
    expect(load(reload()).saves).toStrictEqual(first.saves);
    unchanged(memory, before);
  });
}

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
it('AC-S1-07: allocates above the highest unreadable save number after a scan', () => {
  const { memory, store } = damagedIndex('missing');
  memory.data.set(key('s77'), '{');
  load(store);
  const next = memory.index().nextId;
  expect(next).toBeGreaterThan(77);
  expect(success(store.create({ ...remix(), name: 'Second' })).id).toBe('s' + next);
  expect(memory.getItem(key('s77'))).toBe('{');
});

function blocked(fault: Fault, target: string) {
  const f = damagedIndex(fault);
  f.memory.blocked.set('set ' + target, target === BACKUP ? 'SecurityError' : 'QuotaExceededError');
  return f;
}

const storageReason = /space|storage|quota|blocked|full|permission|room|limit|couldn.t save|cannot save/i;
for (const [fault, target] of [
  ['unreadable', BACKUP], ['unreadable', INDEX], ['missing', INDEX], ['stale', INDEX],
] as const) {
  const label = fault + ' index, blocked ' + (target === BACKUP ? 'backup' : 'repair');
  it(`AC-S1-07: reports failure without replacing the original keys (${label})`, () => {
    const { store, memory } = blocked(fault, target);
    const before = new Map(memory.data);
    expect(load(store).reason).toMatch(storageReason);
    expect(memory.calls).toEqual(fault === 'unreadable' && target === INDEX ? ['set ' + BACKUP, 'set ' + INDEX] : ['set ' + target]);
    for (const [k, v] of before) expect(memory.getItem(k)).toBe(v);
    if (fault === 'missing') expect(memory.getItem(INDEX)).toBeNull();
    if (fault === 'unreadable' && target === INDEX) expect(memory.getItem(BACKUP)).toBe(brokenIndex);
  });

  it(`AC-S1-07: lists all keys and opens good saves from memory (${label})`, () => {
    const { store, memory } = blocked(fault, target);
    const list = load(store);
    expect(list.saves.map(s => s.id).sort()).toEqual(['s1', 's12', 's7']);
    expect(success(store.open('s1')).design).toStrictEqual(design());
    intact(memory);
  });

  it(`AC-S1-07: retries on the next write in the same store (${label})`, () => {
    const { store, memory } = blocked(fault, target);
    expect(load(store).reason).toMatch(storageReason);
    memory.blocked.clear();
    memory.calls.length = 0;
    success(store.rename('s1', 'New name'));
    expect(memory.calls).toContain('set ' + INDEX);
    if (fault === 'unreadable') expect(memory.getItem(BACKUP)).toBe(brokenIndex);
    validIndex(memory, [entry({ ...save(), name: 'New name' }), ...mixedEntries.slice(1)]);
    intact(memory);
  });
}

for (const id of ['s1', 's7', 's12']) {
  it(`AC-S1-07: explicitly deletes only ${id} before updating the index`, () => {
    const { memory, store } = mixed();
    const remaining = mixedEntries.filter(e => e.id !== id);
    const before = new Map(memory.data);
    success(store.remove(id));
    expect(memory.calls).toEqual(['remove ' + key(id), 'set ' + INDEX]);
    expect(memory.getItem(key(id))).toBeNull();
    for (const e of remaining) expect(memory.getItem(key(e.id))).toBe(before.get(key(e.id)));
    validIndex(memory, remaining);
  });
}

it('AC-S1-07: failed removal reports why and leaves save and index intact', () => {
  const { memory, store } = mixed();
  const before = new Map(memory.data);
  memory.blocked.set('remove ' + key('s1'), 'SecurityError');
  refused(store.remove('s1'), /blocked|storage|permission|delete|remove/i);
  expect(memory.calls).toEqual(['remove ' + key('s1')]);
  expect(memory.data).toEqual(before);
});

it('AC-S1-07: reports a successful removal separately from the failed index update', () => {
  const { memory, store } = mixed();
  const before = memory.getItem(INDEX);
  memory.blocked.set('set ' + INDEX, 'QuotaExceededError');
  const result = store.remove('s7');
  refused(result, /removed|deleted/i);
  refused(result, /index|list/i);
  refused(result, storageReason);
  expect(memory.calls).toEqual(['remove ' + key('s7'), 'set ' + INDEX]);
  expect(memory.getItem(key('s7'))).toBeNull();
  expect(memory.getItem(INDEX)).toBe(before);
});

it('AC-S1-07: scans remaining keys after a failed deletion index write and repairs on the next change', () => {
  const { memory, store } = mixed();
  memory.blocked.set('set ' + INDEX, 'QuotaExceededError');
  refused(store.remove('s7'), /removed|deleted/i);
  const list = load(store);
  expect(list.reason).toMatch(storageReason);
  expect(list.saves.map(s => s.id).sort()).toEqual(['s1', 's12']);
  expect(success(store.open('s1')).design).toStrictEqual(design());
  memory.blocked.clear();
  success(store.rename('s1', 'Keep'));
  validIndex(memory, [entry({ ...save(), name: 'Keep' }), mixedEntries[2]]);
});

function full(fault: Fault, total = 500_000) {
  const f = damagedIndex(fault);
  const extra = 'bridge-game.sandbox.extra';
  f.memory.data.set(extra, 'x'.repeat(total - f.memory.total() - extra.length));
  expect(f.memory.total()).toBe(total);
  return f;
}

for (const fault of ['unreadable', 'missing', 'stale'] as const) {
  it(`AC-S1-07: at 500,000 a refused ${fault} index recovery still lists and opens from the scan`, () => {
    const { store, memory } = full(fault);
    const before = new Map(memory.data);
    const list = load(store);
    expect(list.reason).toMatch(storageReason);
    expect(list.saves.map(s => s.id).sort()).toEqual(['s1', 's12', 's7']);
    expect(success(store.open('s1')).design).toStrictEqual(design());
    unchanged(memory, before);
  });
}

it('AC-S1-07: deleting at 500,000 frees space for the refused backup and a valid smaller index', () => {
  const { store, memory } = full('unreadable');
  expect(load(store).reason).toMatch(storageReason);
  expect(memory.calls).toEqual([]);
  success(store.remove('s1'));
  expect(memory.calls).toEqual(['remove ' + key('s1'), 'set ' + BACKUP, 'set ' + INDEX]);
  expect(memory.getItem(key('s1'))).toBeNull();
  expect(memory.getItem(BACKUP)).toBe(brokenIndex);
  expect(Math.max(...memory.totals)).toBeLessThanOrEqual(500_000);
  validIndex(memory, mixedEntries.slice(1));
  intact(memory);
});

it('AC-S1-07: caps never block explicit removal even if the remaining repair still cannot fit', () => {
  const { store, memory } = full('unreadable');
  refused(store.remove('s7'), /removed|deleted/i);
  expect(memory.calls).toEqual(['remove ' + key('s7')]);
  expect(memory.getItem(key('s7'))).toBeNull();
  expect(memory.getItem(INDEX)).toBe(brokenIndex);
  expect(success(store.open('s1')).design).toStrictEqual(design());
});

it('AC-S1-07: retries a cap-blocked repair on the next write when space becomes available', () => {
  const { store, memory } = full('unreadable');
  expect(load(store).reason).toMatch(storageReason);
  memory.data.delete('bridge-game.sandbox.extra');
  success(store.rename('s1', 'Short'));
  expect(memory.getItem(BACKUP)).toBe(brokenIndex);
  validIndex(memory, [entry({ ...save(), name: 'Short' }), ...mixedEntries.slice(1)]);
});

it('AC-S1-07: backs up valid JSON with an invalid v1 index structure before rebuilding', () => {
  const { memory, store } = mixed();
  const raw = ' { "version": 1, "nextId": 13, "saves": false } ';
  memory.data.set(INDEX, raw);
  expect(load(store).reason).toBeUndefined();
  expect(memory.calls).toEqual(['set ' + BACKUP, 'set ' + INDEX]);
  expect(memory.getItem(BACKUP)).toBe(raw);
  validIndex(memory);
});

for (const over of [0, 1]) {
  it(`AC-S1-05: a rebuilt index taking the total to ${500_000 + over} characters ${over ? 'is refused' : 'fits'}`, () => {
    const rebuilt = INDEX.length + JSON.stringify(index(13, ...mixedEntries)).length;
    const { store, memory } = full('missing', 500_000 + over - rebuilt);
    const before = new Map(memory.data);
    const list = load(store);
    if (over) {
      expect(list.reason).toMatch(storageReason);
      unchanged(memory, before);
    } else {
      expect(list.reason).toBeUndefined();
      expect(memory.total()).toBe(500_000);
      validIndex(memory);
    }
  });
}

it('AC-S1-05: refuses a corrupt index backup one character over even if a smaller replacement index would fit', () => {
  const { memory, store } = mixed();
  const raw = brokenIndex + 'x'.repeat(2000);
  memory.data.set(INDEX, raw);
  const extra = 'bridge-game.sandbox.extra';
  memory.data.set(extra, 'x'.repeat(500_001 - memory.total() - extra.length - BACKUP.length - raw.length));
  expect(memory.total() + BACKUP.length + raw.length).toBe(500_001);
  const before = new Map(memory.data);
  expect(load(store).reason).toMatch(storageReason);
  unchanged(memory, before);
});
