import { expect, it } from 'vitest';
import { CREATED, design, fixture, INDEX, key, LATER, load, refused, remix, save, success, unchanged } from './fixtures';

for (const start of ['empty', 'road', 'best', 'last'] as const) {
  it(`AC-S1-01: round-trips every field for a ${start} start and reopens the edited bridge`, () => {
    const { store, memory, advance, reload } = fixture();
    const initial = start === 'empty' ? { schemaVersion: 1 as const, joints: [], members: [] } : design();
    const { id } = success(store.create({ ...remix(), name: '  Arch ', start, design: structuredClone(initial) }));
    expect(id).toBe('s1');
    const expected = { ...save(), start, design: initial };
    // The initial choice may be implicit or explicitly recorded.
    if ('vehicle' in memory.read().rules) expected.rules.vehicle = 'truck-convoy';
    expect(memory.read()).toStrictEqual(expected);
    expect(success(reload().open(id))).toMatchObject({ design: initial, source: expected.source, rules: expected.rules });
    advance();
    success(store.edit(id, design(0.5)));
    expect(memory.read()).toStrictEqual({ ...expected, design: design(0.5), createdAt: CREATED, updatedAt: LATER });
    expect(success(reload().open(id)).design).toStrictEqual(design(0.5));
  });
}

for (const n of [1, 40]) {
  it(`AC-S1-01: accepts a name of ${n} characters after trimming`, () => {
    const { store, memory } = fixture();
    success(store.create({ ...remix(), name: '  ' + 'a'.repeat(n) + '\t' }));
    expect(memory.read().name).toBe('a'.repeat(n));
  });
}

for (const [label, name] of [['blank', ' \t '], ['41 characters', 'a'.repeat(41)]]) {
  it(`AC-S1-01: refuses a new save with an invalid name (${label}) before writing`, () => {
    const { store, memory } = fixture();
    const before = new Map(memory.data);
    refused(store.create({ ...remix(), name }), /name|character|blank/i);
    unchanged(memory, before);
  });
}

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
it('AC-S1-01: opens two equal trimmed names by their own IDs', () => {
  const first = save();
  const second = { ...save('s2'), design: design(0.25) };
  const { memory, reload } = fixture(first, second);
  expect(first.id).not.toBe(second.id);
  expect(memory.index().saves.map(s => 'name' in s && s.name)).toEqual(['Arch', 'Arch']);
  expect(success(reload().open(first.id)).design).toStrictEqual(design());
  expect(success(reload().open(second.id)).design).toStrictEqual(design(0.25));
});

function badSave(label: string, raw: string, status: 'newer' | 'unreadable' = 'unreadable') {
  it(`AC-S1-01: recognises ${label} as ${status} and refuses to open it`, () => {
    const { store, memory } = fixture();
    memory.data.delete(INDEX);
    memory.data.set(key('s1'), raw);
    expect(load(store).saves).toMatchObject([{ id: 's1', status }]);
    refused(store.open('s1'), status === 'newer' ? /newer|later version/i : /\w+\s+\w+/);
    expect(memory.getItem(key('s1'))).toBe(raw);
  });
}

badSave('broken JSON', '{"version":1,');
badSave('a lower unsupported version', JSON.stringify({ ...save(), version: 0 }));
badSave('a future version without any v1 fields', '{"version":2}', 'newer');
for (const field of Object.keys(save())) badSave('missing ' + field, JSON.stringify({ ...save(), [field]: undefined }));
for (const field of ['packId', 'levelId', 'levelHash']) {
  badSave('missing source.' + field, JSON.stringify({ ...save(), source: { ...save().source, [field]: undefined } }));
}
for (const field of ['createdAt', 'updatedAt']) badSave('malformed ' + field, JSON.stringify({ ...save(), [field]: 'yesterday' }));
for (const [label, value] of Object.entries({
  'an ID different from its key': { id: 's2' },
  'a blank stored name': { name: '   ' },
  'a long stored name': { name: 'a'.repeat(41) },
  'an invalid start': { start: 'other' },
  'a scenario with zero grid spacing': { scenario: { ...save().scenario, gridSpacing: 0 } },
  'a scenario with an invalid soil anchor': { scenario: { ...save().scenario, anchors: [{ id: 'a', x: 0, y: 0, type: 'soil' }] } },
})) badSave(label, JSON.stringify({ ...save(), ...value }));
for (const [field, value] of Object.entries({ spending: 'limited', vehicles: 'fixed', materials: ['rubber'], vehicle: 'boat' })) {
  badSave('unknown rules.' + field, JSON.stringify({ ...save(), rules: { ...save().rules, [field]: value } }));
}
for (const field of ['spending', 'vehicles', 'materials']) {
  badSave('missing rules.' + field, JSON.stringify({ ...save(), rules: { ...save().rules, [field]: undefined } }));
}

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
for (const op of ['create', 'rename'] as const) {
  it(`AC-S1-25: ${op} compares the exact trimmed name and both source IDs before writing`, () => {
    const otherPack = save('s3');
    otherPack.source.packId = 'elsewhere';
    otherPack.name = 'Other pack';
    const otherLevel = save('s4');
    otherLevel.source.levelId = 'elsewhere';
    otherLevel.name = 'Other level';
    const { store, memory } = fixture(save(), save('s2'), otherPack, otherLevel);
    success(store.rename('s2', ' Arch ')); // Keep an existing twin.
    expect(memory.read('s2').name).toBe('Arch');
    success(store.rename('s2', 'Mine'));
    const apply = (name: string) => op === 'create' ? store.create({ ...remix(), name }) : store.rename('s2', name);
    for (const name of [otherPack.name, otherLevel.name, 'arch']) {
      const result = success(apply(' ' + name + ' '));
      const id = 'id' in result ? String(result.id) : 's2';
      expect(memory.read(id).name).toBe(name);
    }
    const before = new Map(memory.data);
    memory.calls.length = 0;
    refused(apply(' Arch '), /name|already|used|taken|exists/i);
    unchanged(memory, before);
  });

  it(`AC-S1-25: ${op} refuses a stale same-level match even alongside another level`, () => {
    const other = save('s1');
    other.source.packId = 'other';
    const { store, memory } = fixture(other, { ...save('s2'), name: 'Mine' });
    load(store);
    // Another tab added a matching record without updating the index.
    memory.json(key('s3'), save('s3'));
    const before = new Map(memory.data);
    memory.calls.length = 0;
    refused(op === 'create' ? store.create(remix()) : store.rename('s2', ' Arch '), /name|already|used|taken|exists/i);
    unchanged(memory, before);
  });
}
