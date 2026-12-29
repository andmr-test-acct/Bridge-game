// AC-S12-03 contract: existing saveCopy/store.create; a failed index write
// after a successful record write returns { ok: false, reason, recordWritten: true }.
// The flag is absent on all pre-write refusals and on record-write failures.
import { expect, it } from 'vitest';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import type { Design } from '../../../src/core/design';
import { saveCopy, type Copy } from '../../../src/sandbox/save-copy';
import { BACKUP, CREATED, fixture, INDEX, key, save, success } from '../s01/fixtures';

const bridge = (): Design => ({
  schemaVersion: 1,
  joints: [{ id: 'J7', x: 1, y: 0 }, { id: 'J9', x: 2, y: 1 }],
  members: [{ id: 'M8', a: 'A1', b: 'J7', material: 'road' }, { id: 'M14', a: 'J7', b: 'J9', material: 'steel' }],
});
const input = (more: Partial<Copy> = {}): Copy => ({
  level: structuredClone(DEFAULT_LEVEL), packId: 'sandbox', name: '  My free bridge  ', design: bridge(), vehicle: 'car', ...more,
});

for (const vehicle of ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy', 'train'] as const) {
  it(`AC-S12-03: ${vehicle} round-trips the free site, independent design and trimmed name`, () => {
    const { store, memory, reload } = fixture(save());
    const given = input({ vehicle });
    const before = structuredClone(given);
    const old = memory.getItem(key('s1'));
    const { id } = success(saveCopy(store, given));
    expect(id).toBe('s2');
    expect(memory.calls).toEqual(['set ' + key(id), 'set ' + INDEX]);
    expect(memory.getItem(key('s1'))).toBe(old);
    expect(memory.read(id)).toMatchObject({
      version: 1, id, name: 'My free bridge', start: 'copy', createdAt: CREATED, updatedAt: CREATED,
      source: { packId: 'sandbox', levelId: 'sandbox', levelHash: 'fc2f0d31' },
      rules: { spending: 'unlimited', materials: ['road', 'wood', 'steel', 'cable'], vehicles: 'choice', vehicle },
      design: before.design,
    });
    expect(given).toEqual(before);
    const opened = success(reload().open(id));
    // Revised 2026-12-29 (S14, the user agreed): a free-build copy offers Stone when opened (AC-S14-06).
    expect(opened.level).toMatchObject({ anchors: DEFAULT_LEVEL.anchors, buildArea: DEFAULT_LEVEL.buildArea, materials: [...DEFAULT_LEVEL.materials, 'masonry'], vehicleChoice: true });
    expect(opened.vehicle).toBe(vehicle);
    expect(opened.design).toEqual(before.design);
    given.design.members.pop();
    expect(success(reload().open(id)).design).toEqual(before.design);
    opened.design.members.shift();
    success(store.edit(id, opened.design));
    expect(given.design.members.map(m => m.id)).toEqual(['M8']);
    expect(success(reload().open(id)).design.members.map(m => m.id)).toEqual(['M14']);
  });
}

for (const failed of ['record', 'index'] as const) {
  it(`AC-S12-03: ${failed} write failure reports whether the record was written`, () => {
    const { store, memory, reload } = fixture(save());
    const before = new Map(memory.data);
    memory.blocked.set('set ' + (failed === 'record' ? key('s2') : INDEX), 'QuotaExceededError');
    const result = saveCopy(store, input());
    expect(result).toMatchObject({ ok: false, reason: failed === 'index' ? 'Could not save the list. Storage is blocked or full.' : 'Storage is blocked or full.' });
    expect(memory.calls).toEqual(failed === 'index' ? ['set ' + key('s2'), 'set ' + INDEX] : ['set ' + key('s2')]);
    if (failed === 'index') {
      expect(success(reload().open('s2')).design).toEqual(bridge());
      expect(new Map([...memory.data].filter(([k]) => k !== key('s2')))).toEqual(before);
      expect(result).toHaveProperty('recordWritten', true);
    } else {
      expect(result).not.toHaveProperty('recordWritten');
      expect(memory.data).toEqual(before);
    }
  });
}

// The padding is an unused joint ID, not a campaign design. Measure the
// serialized key + value of the actual record, not just the design length.
const padded = (length: number): Copy => {
  const d = bridge();
  d.joints.push({ id: 'p' + 'x'.repeat(length), x: 3, y: 0 });
  return input({ design: d });
};
it('AC-S12-03: 25,000 characters including the key is allowed; one more is refused before any write', () => {
  const sample = fixture();
  success(saveCopy(sample.store, padded(0)));
  const limit = 25_000 - key('s1').length - sample.memory.getItem(key('s1'))!.length;
  for (const excess of [0, 1]) {
    const { store, memory } = fixture();
    const before = new Map(memory.data);
    const result = saveCopy(store, padded(limit + excess));
    if (excess === 0) {
      success(result);
      expect(key('s1').length + memory.getItem(key('s1'))!.length).toBe(25_000);
    } else {
      expect(result).toMatchObject({ ok: false });
      expect(result).not.toHaveProperty('recordWritten');
      expect(memory.calls).toEqual([]);
      expect(memory.data).toEqual(before);
    }
  }
});

it('AC-S12-03: 500,000 total characters allowed; one more changes no key', () => {
  const sample = fixture(save());
  success(saveCopy(sample.store, input()));
  const padding = 500_000 - sample.memory.total() - BACKUP.length;
  for (const excess of [0, 1]) {
    const { store, memory } = fixture(save());
    memory.data.set(BACKUP, 'x'.repeat(padding + excess));
    const before = new Map(memory.data);
    const result = saveCopy(store, input());
    if (!excess) {
      success(result);
      expect(memory.total()).toBe(500_000);
      expect(Math.max(...memory.totals)).toBeLessThanOrEqual(500_000);
    } else {
      expect(result).toMatchObject({ ok: false, reason: expect.stringContaining('500,000') });
      expect(result).not.toHaveProperty('recordWritten');
      expect(memory.calls).toEqual([]);
      expect(memory.data).toEqual(before);
    }
  }
});

for (const count of [99, 100]) {
  it(`AC-S12-03: with ${count} existing records the 100-save cap protects every old record`, () => {
    const { store, memory } = fixture(...Array.from({ length: count }, (_, i) => save('s' + (i + 1))));
    const before = new Map(memory.data);
    const result = saveCopy(store, input());
    if (count === 99) {
      expect(success(result).id).toBe('s100');
      expect(memory.index().saves).toHaveLength(100);
      for (const [k, v] of before) if (k !== INDEX) expect(memory.getItem(k)).toBe(v);
    } else {
      expect(result).toMatchObject({ ok: false, reason: expect.stringContaining('100') });
      expect(result).not.toHaveProperty('recordWritten');
      expect(memory.calls).toEqual([]);
      expect(memory.data).toEqual(before);
    }
  });
}

it('AC-S12-03: store.create itself reports a committed record when its index write fails', () => {
  const { store, memory } = fixture();
  const previous = memory.getItem(INDEX);
  memory.blocked.set('set ' + INDEX, 'QuotaExceededError');
  const result = store.create({ ...input(), start: 'copy' });
  expect(memory.getItem(INDEX)).toBe(previous);
  expect(success(store.open('s1')).design).toEqual(bridge());
  expect(result).toMatchObject({ ok: false, recordWritten: true });
});
