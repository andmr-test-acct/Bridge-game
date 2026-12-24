import { expect, it } from 'vitest';
import { designCost } from '../../../src/core/design';
import { DEFAULT_LEVEL, parseLevelSpec, type LevelSpec } from '../../../src/core/level';
import { MATERIAL_IDS } from '../../../src/core/materials';
import { isVehicleId, VEHICLE_CHOICES, vehicleChoiceOf, type VehicleChoice } from '../../../src/core/vehicles';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { design, fixture, HASH, key, level, refused, remix, rules, save, scenario, success, unchanged } from './fixtures';

function created(source: LevelSpec) {
  const { store, memory, reload } = fixture();
  const { id } = success(store.create({ ...remix(), level: source }));
  return { stored: memory.read(id), open: () => success(reload().open(id)), store, memory };
}

it('AC-S1-02: copies just the allowed fields, including nested data, independently of later source edits', () => {
  const source = level();
  const { stored, open, store, memory } = created(source);
  source.anchors[0].x = 9;
  source.terrain.banks[0].polygon[0].y = 50;
  source.vehicles![0] = 'car';
  source.road!.end.x = 99;
  source.pierSlots![0].cost = 0;
  source.riverbed!.points[0].x = 8;
  expect(stored.scenario).toStrictEqual(scenario());
  expect(success(store.open('s1')).level).toMatchObject(scenario());
  success(store.rename('s1', 'Copy'));
  expect(memory.read().scenario).toStrictEqual(scenario());
  expect(open().level).toMatchObject(scenario());
});

it('AC-S1-02: leaves absent optional fields out of the copy', () => {
  const { schemaVersion, name, gridSpacing, terrain, anchors, buildArea, budget } = scenario();
  const minimal = { schemaVersion, name, gridSpacing, terrain, anchors, buildArea, budget };
  expect(created({ ...minimal, id: 'small', materials: ['road'] }).stored.scenario).toStrictEqual(minimal);
});

it('AC-S1-02: hashes compact recursively sorted UTF-8 JSON with a non-ASCII name', () => {
  expect(created(level()).stored.source.levelHash).toBe(HASH);
});

it('AC-S1-02: ignores both top-level and nested object property order', () => {
  const source = level();
  source.anchors = source.anchors.map(a => ({ ...Object.fromEntries(Object.entries(a).reverse()) } as typeof a));
  const reversed = Object.fromEntries(Object.entries(source).reverse()) as LevelSpec;
  expect(created(reversed).stored.source.levelHash).toBe(HASH);
});

it('AC-S1-02: moving an anchor changes the hash', () => {
  const source = level();
  source.anchors[1].x = 10;
  expect(created(source).stored.source.levelHash).toBe('a9b0fea4');
});

it('AC-S1-02: preserves array order and leading zeroes in the eight-digit hash', () => {
  const source = level();
  source.anchors.reverse();
  source.name = 'Bend 0';
  expect(created(source).stored.source.levelHash).toBe('0584be2c');
});

for (const field of ['reference', 'hints', 'why', 'card', 'calibration', 'objectives', 'stars', 'futureAnswer']) {
  it(`AC-S1-02: changing source ${field} affects neither copy nor hash`, () => {
    const source = { ...level(), [field]: 'private marker' };
    const { stored } = created(source);
    expect(stored.scenario).toStrictEqual(scenario());
    expect(stored.source.levelHash).toBe(HASH);
  });

  it(`AC-S1-02: a forged ${field} in saved JSON never reaches the session`, () => {
    const { store, memory } = fixture(save());
    memory.json(key('s1'), { ...save(), [field]: 'private marker', scenario: { ...scenario(), [field]: 'private marker' } });
    const session = success(store.open('s1'));
    expect(session.level).not.toHaveProperty(field);
    expect(JSON.stringify(session)).not.toContain('private marker');
  });
}

for (const id of ['stone-arch', 'stone-viaduct', 'bend']) {
  it(`AC-S1-03: saves the ordered material union once for ${id} and leaves the default sandbox alone`, () => {
    const source = id === 'bend' ? level() : structuredClone(ALL_LEVELS.find(l => l.id === id)!);
    const original = structuredClone(DEFAULT_LEVEL);
    const expected = id === 'bend' ? ['road', 'wood', 'steel', 'cable'] : [...MATERIAL_IDS];
    const { store, memory, reload } = fixture();
    success(store.create({ ...remix(), level: source, packId: source.pack ?? 'local', design: { schemaVersion: 1, joints: [], members: [] } }));
    expect(memory.read().rules.materials).toStrictEqual(expected);
    source.materials.length = 0;
    success(store.rename('s1', 'Fixed'));
    const session = success(reload().open('s1'));
    expect(session.rules.materials).toStrictEqual(expected);
    expect(session.level.materials).toStrictEqual(expected);
    expect(DEFAULT_LEVEL).toStrictEqual(original);
  });
}

it('AC-S1-03: uses saved materials even if they differ from current defaults', () => {
  const s = save();
  s.rules.materials = ['road', 'masonry'];
  const { store, memory, reload } = fixture(s);
  success(store.edit('s1', design(0.5)));
  expect(memory.read().rules.materials).toEqual(['road', 'masonry']);
  expect(success(reload().open('s1')).level.materials).toEqual(['road', 'masonry']);
});

it('AC-S1-03: unlimited spending accepts a bridge over the original finite budget', () => {
  expect(designCost(design(), level().anchors)).toBeGreaterThan(level().budget);
  const { stored, open } = created(level());
  expect(stored.scenario.budget).toBe(1);
  expect(stored.rules.spending).toBe('unlimited');
  expect(open()).toMatchObject({ level: { budget: 1 }, rules: { spending: 'unlimited' }, design: design() });
});

for (const source of [...ALL_LEVELS, { ...level(), id: 'no-vehicles', vehicles: undefined }]) {
  it(`AC-S1-03: chooses the game default vehicle for ${source.id}`, () => {
    const { reference: _reference, calibration: _calibration, ...input } = source;
    const expected = vehicleChoiceOf((source.vehicles ?? []).filter(isVehicleId)) ?? 'car';
    const { store, reload } = fixture();
    const { id } = success(store.create({
      ...remix(), packId: source.pack ?? 'local', level: structuredClone(input),
      start: 'empty', design: { schemaVersion: 1, joints: [], members: [] },
    }));
    expect(success(reload().open(id))).toMatchObject({ vehicle: expected, rules: { vehicles: 'choice' } });
  });
}

for (const vehicle of VEHICLE_CHOICES) {
  it(`AC-S1-03: accepts ${vehicle} and restores it as the last choice for this save only`, () => {
    const { memory, store, reload } = fixture(save(), save('s2'));
    success(store.edit('s1', design(), vehicle === 'car' ? 'train' : 'car'));
    success(store.edit('s1', design(), vehicle));
    expect(memory.read().rules.vehicle).toBe(vehicle);
    expect(success(reload().open('s1')).vehicle).toBe(vehicle);
    expect(success(reload().open('s2')).vehicle).toBe('truck-convoy');
  });
}

it('AC-S1-03: refuses an unknown vehicle choice without replacing the save', () => {
  const { store, memory } = fixture(save());
  const before = new Map(memory.data);
  refused(store.edit('s1', design(), 'boat' as VehicleChoice), /vehicle|choice|boat/i);
  unchanged(memory, before);
});

it('AC-S1-03: completes the stored scenario and rules without the original level', () => {
  const { store } = fixture(save());
  const session = success(store.open('s1'));
  const parsed = parseLevelSpec({ ...scenario(), id: 'sandbox:s1', materials: rules().materials });
  expect(session.level).toStrictEqual({ ...parsed, vehicleChoice: true });
  expect(session.rules).toMatchObject(rules());
  expect(session.source).toStrictEqual(save().source);
});

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
it('AC-S1-03: two sessions from one source have distinct level IDs and share no mutable data', () => {
  const { store, memory } = fixture();
  const input = remix();
  success(store.create(input));
  success(store.create({ ...input, name: 'Second' }));
  const before = new Map(memory.data);
  const a = success(store.open('s1'));
  const b = success(store.open('s2'));
  expect([a.level.id, b.level.id]).toEqual(['sandbox:s1', 'sandbox:s2']);
  expect([a.source.levelId, b.source.levelId]).toEqual(['bend', 'bend']);
  const original = structuredClone(b);
  a.level.anchors[0].x = 20;
  a.rules.materials.pop();
  a.design.joints[0].x = 5;
  a.source.levelId = 'other';
  expect(b).toStrictEqual(original);
  expect(memory.data).toEqual(before);
  for (const id of ['s1', 's2']) expect(success(store.open(id))).toMatchObject({ design: design(), level: scenario(), rules: rules(), source: save().source });
});
