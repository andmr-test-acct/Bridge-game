import { expect, it } from 'vitest';
import { emptyDesign } from '../../../src/core/design';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { SandboxStore } from '../../../src/sandbox/store';

const prefix = 'bridge-game.sandbox.';
const index = prefix + 'index';
const key = prefix + 'save.s1';
const input = { level: DEFAULT_LEVEL, name: 'Span', packId: 'local', start: 'empty' as const, design: emptyDesign() };

function setup() {
  const data = new Map<string, string>();
  const blocked = new Set<string>();
  const store = new SandboxStore({
    get length() { return data.size; },
    key: i => [...data.keys()][i] ?? null,
    getItem: k => data.get(k) ?? null,
    setItem(k, v) {
      if (blocked.has(k)) throw new Error();
      data.set(k, v);
    },
    removeItem: k => data.delete(k),
  }, () => new Date(0));
  return { data, store, blocked };
}

it('keeps the exact pier list and last choice through edits and a rename', () => {
  const { store } = setup();
  expect(store.create(input)).toEqual({ ok: true, id: 's1' });
  const design = { ...emptyDesign(), piers: [] };
  expect(store.edit('s1', design, 'train').ok).toBe(true);
  expect(store.edit('s1', design).ok).toBe(true);
  expect(store.rename('s1', ' Rail ').ok).toBe(true);
  expect(store.load().saves).toMatchObject([{ name: 'Rail' }]);
  expect(store.open('s1')).toMatchObject({ ok: true, vehicle: 'train', design });
  expect(store.remove('s1').ok).toBe(true);
  expect(store.open('s1').ok).toBe(false);
  expect(store.create(input)).toMatchObject({ id: 's2' });
});

it('backs up malformed entries and repairs duplicate IDs without lowering the counter', () => {
  const { store, data } = setup();
  store.create(input);
  const broken = '{"version":1,"nextId":2,"saves":[null]}';
  data.set(index, broken);
  expect(store.load().reason).toBeUndefined();
  expect(data.get(index + '.corrupt')).toBe(broken);
  const entry = JSON.parse(data.get(index)!).saves[0];
  data.set(index, JSON.stringify({ version: 1, nextId: 9, saves: [entry, entry] }));
  store.load();
  expect(JSON.parse(data.get(index)!)).toEqual({ version: 1, nextId: 9, saves: [entry] });
});

it('isolates an impossible calendar date and a future save under a newer index', () => {
  const { store, data } = setup();
  store.create(input);
  data.set(key, data.get(key)!.replace('1970-01-01', '1970-02-31'));
  data.set(prefix + 'save.s2', '{"version":2}');
  data.set(index, '{"version":3}');
  expect(store.load().saves).toMatchObject([{ status: 'unreadable' }, { status: 'newer' }]);
  expect(store.remove('s1').ok).toBe(false);
  expect(store.edit('s2', emptyDesign()).ok).toBe(false);
});

it('keeps a readable save after a blocked write and repairs a partial delete', () => {
  const { store, data, blocked } = setup();
  store.create(input);
  blocked.add(key);
  expect(store.rename('s1', 'Blocked').ok).toBe(false);
  expect(store.load().saves[0].name).toBe('Span');
  blocked.add(index);
  expect(store.remove('s1')).toMatchObject({ ok: false });
  expect(data.has(key)).toBe(false);
  expect(store.load().reason).toBeTruthy();
  blocked.delete(index);
  expect(store.load().saves).toEqual([]);
});

it('checks bought pier geometry without normalising repeated purchases', () => {
  const { store, data } = setup();
  const pier = { id: 'P', x: 1, y: -6, bottomY: -8, cost: 10 };
  const level = { ...DEFAULT_LEVEL, pierSlots: [pier] };
  const design = {
    ...emptyDesign(), joints: [{ id: 'j', x: 1, y: -5 }], piers: ['P', 'P'],
    members: [{ id: 'm', a: 'P', b: 'j', material: 'road' as const }],
  };
  expect(store.create({ ...input, level, design }).ok).toBe(true);
  const before = data.get(key);
  expect(store.edit('s1', { ...design, piers: [] }).ok).toBe(false);
  expect(store.edit('s1', { ...design, piers: ['P', 'Q'] }).ok).toBe(false);
  expect(store.edit('s1', { ...design, joints: [{ id: 'j', x: 1, y: 0 }] }).ok).toBe(false);
  expect(store.edit('s1', { ...design, joints: [{ id: 'j', x: 1, y: -7 }] }).ok).toBe(false);
  expect(store.edit('s1', { ...design, members: [{ ...design.members[0], material: 'masonry' }] }).ok).toBe(false);
  expect(data.get(key)).toBe(before);
  expect(store.open('s1')).toMatchObject({ ok: true, design });
});

it('refuses an edit that would exceed the cap before backing up a broken index', () => {
  const { store, data } = setup();
  store.create(input);
  data.set(index, '{');
  data.set(prefix + 'extra', 'x'.repeat(499_990));
  const before = new Map(data);
  expect(store.rename('s1', 'Other').ok).toBe(false);
  expect(data).toEqual(before);
  data.delete(prefix + 'extra');
  expect(store.rename('s1', 'Other').ok).toBe(true);
  expect(data.get(index + '.corrupt')).toBe('{');
});

it('reports inaccessible storage without trying to replace missing data', () => {
  const { store, data } = setup();
  data.get = () => { throw new Error(); };
  data.set(index, '{}');
  expect(store.load().reason).toMatch(/storage/i);
  expect(store.open('s1').ok).toBe(false);
  expect(store.create(input).ok).toBe(false);
  expect(data.size).toBe(1);
});
