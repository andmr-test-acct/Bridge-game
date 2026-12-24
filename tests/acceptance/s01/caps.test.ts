import { expect, it } from 'vitest';
import { BACKUP, design, entry, fixture, INDEX, index, key, type Memory, refused, remix, save, short, success, unchanged } from './fixtures';

const sizeReason = /size|large|limit|space|characters|25,?000/i;
const totalReason = /size|limit|space|characters|full|room|500,?000/i;

// Vary one valid string, leaving the geometry alone. The scenario already includes
// a surrogate pair, so byte counts and Unicode code point counts both give wrong results.
function padded(n: number) {
  const d = design();
  d.joints.push({ id: 'p' + 'x'.repeat(n), x: 2, y: 1 });
  return d;
}

function perSave(op: 'create' | 'edit' | 'rename', target: number) {
  const s = save();
  s.design = padded(0);
  let base = entry(s).chars;
  if (op === 'create') {
    // Calibrate the optional initial vehicle field using a small, independent save.
    const probe = fixture();
    success(probe.store.create({ ...remix(), design: padded(0) }));
    base = key('s1').length + probe.memory.getItem(key('s1'))!.length;
  }
  const d = padded(target - base);
  if (op === 'rename') {
    s.name = 'A';
    s.design = d;
  }
  const { memory, store } = op === 'create' ? fixture() : fixture(s);
  const run = () => {
    if (op === 'create') return store.create({ ...remix(), design: d });
    if (op === 'edit') return store.edit('s1', d);
    return store.rename('s1', 'Arch');
  };
  return { memory, run };
}

function fill(memory: Memory, total: number) {
  // The corrupt copy and every other sandbox key count. Unrelated data does not.
  memory.data.set('unrelated', 'x'.repeat(50_000));
  memory.data.set('bridge-game.sandbox.extra', '🌉'.repeat(50));
  memory.data.set(BACKUP, 'x'.repeat(total - memory.total() - BACKUP.length));
  expect(memory.total()).toBe(total);
}

function totalAfter(op: 'create' | 'edit' | 'rename', target: number) {
  const setup = () => {
    const { store, memory } = fixture(save());
    const run = () => {
      if (op === 'create') return store.create({ ...remix(), name: 'Second' });
      // Cross a digit boundary in chars so even an edit grows the index.
      if (op === 'edit') return store.edit('s1', padded(10_000));
      return store.rename('s1', 'Longer name');
    };
    return { memory, run };
  };
  const probe = setup();
  const initial = probe.memory.total();
  const oldLength = probe.memory.getItem(INDEX)!.length;
  success(probe.run());
  expect(probe.memory.getItem(INDEX)!.length).toBeGreaterThan(oldLength);
  const delta = probe.memory.total() - initial;
  const { memory, run } = setup();
  fill(memory, target - delta);
  return { memory, run };
}

for (const op of ['create', 'edit', 'rename'] as const) {
  it(`AC-S1-05: ${op} accepts a 25,000 character key and value including metadata`, () => {
    const { memory, run } = perSave(op, 25_000);
    success(run());
    expect(key('s1').length + memory.getItem(key('s1'))!.length).toBe(25_000);
    expect(memory.index().saves[0].chars).toBe(25_000);
  });
  it(`AC-S1-05: ${op} refuses 25,001 characters including the key before any write`, () => {
    const { memory, run } = perSave(op, 25_001);
    const before = new Map(memory.data);
    refused(run(), sizeReason);
    unchanged(memory, before);
  });
  // Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
  it(`AC-S1-05: ${op} accepts 500,000 characters including the new index, counting replacements once`, () => {
    const { memory, run } = totalAfter(op, 500_000);
    const backup = memory.getItem(BACKUP);
    success(run());
    expect(memory.total()).toBe(500_000);
    expect(memory.getItem(BACKUP)).toBe(backup);
    expect(memory.calls).toEqual(['set ' + key(op === 'create' ? 's2' : 's1'), 'set ' + INDEX]);
    expect(Math.max(...memory.totals)).toBeLessThanOrEqual(500_000);
  });
  // Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
  it(`AC-S1-05: ${op} refuses 500,001 even when only the updated index would cross the limit`, () => {
    const { memory, run } = totalAfter(op, 500_001);
    const before = new Map(memory.data);
    refused(run(), totalReason);
    unchanged(memory, before);
  });
}

function counted(n: number, stale = false) {
  const records = Array.from({ length: n - 2 }, (_, i) => save('s' + (i + 1)));
  const { store, memory } = fixture(...records);
  const corrupt = short('s' + (n - 1), 'unreadable', '{');
  const future = short('s' + n, 'newer', '{"version":2}');
  memory.data.set(key(corrupt.id), '{');
  memory.data.set(key(future.id), '{"version":2}');
  memory.json(INDEX, index(n + 1, ...records.map(s => entry(s)), corrupt, ...(stale ? [] : [future])));
  return { store, memory };
}

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
it('AC-S1-05: accepts the hundredth save alongside unreadable and newer keys', () => {
  const { store, memory } = counted(99);
  expect(success(store.create({ ...remix(), name: 'Second' })).id).toBe('s100');
  expect(memory.index().saves).toHaveLength(100);
  expect(memory.read('s100').id).toBe('s100');
});

for (const stale of [false, true]) {
  // Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
  it(`AC-S1-05: refuses save 101 with a ${stale ? 'missing newer entry' : 'complete index'} and no evictions`, () => {
    const { store, memory } = counted(100, stale);
    const before = new Map(memory.data);
    refused(store.create({ ...remix(), name: 'Second' }), /100|many|number|limit/i);
    unchanged(memory, before);
  });
}

for (const op of ['edit', 'rename'] as const) {
  it(`AC-S1-05: ${op} replaces one of 100 saves without evicting another`, () => {
    const { store, memory } = counted(100);
    const keys = [...memory.data.keys()];
    success(op === 'edit' ? store.edit('s1', design(0.25)) : store.rename('s1', 'Other'));
    expect(memory.read()).toMatchObject(op === 'edit' ? { design: design(0.25) } : { name: 'Other' });
    expect(memory.index().saves).toHaveLength(100);
    expect([...memory.data.keys()].sort()).toEqual(keys.sort());
  });
}

it('AC-S1-05: includes an unindexed save in the total even below the count limit', () => {
  const { store, memory } = fixture(save());
  memory.data.set(key('s7'), 'x'.repeat(20_000));
  fill(memory, 500_000);
  const before = new Map(memory.data);
  refused(store.rename('s1', 'A longer name'), totalReason);
  unchanged(memory, before);
});
