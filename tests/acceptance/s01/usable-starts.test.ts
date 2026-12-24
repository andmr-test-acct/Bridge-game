import { expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { fixture, INDEX, index, key, refused, success, unchanged } from './fixtures';
import { available, beam, requests, road, unavailable } from './starts';

const stone = beam('masonry');
const missing = { ...stone, members: [{ ...stone.members[0], b: 'gone' }] };
const outside = [{ id: 'tip', x: 20, y: 0 }];
const faults: [string, Design, RegExp][] = [
  ['duplicate ID before missing endpoint', { ...missing, joints: [...missing.joints, ...missing.joints] }, /duplicate|same id|twice/i],
  ['missing endpoint before bad pier', { ...missing, piers: ['P1'] }, /missing|unknown joint|end|connect/i],
  ['non-existent pier before Stone', { ...stone, piers: ['P1'] }, /pier|slot/i],
  ['unavailable Stone before geometry', { ...stone, joints: outside }, /stone/i],
  ['unavailable Stone alone', stone, /stone/i],
  ['outside the build area', { ...beam(), joints: outside }, /area|outside/i],
  ['overlong Wood', { ...beam(), joints: [{ id: 'tip', x: 3, y: 0 }] }, /long|length/i],
];

for (const [label, bad, reason] of faults) {
  for (const start of ['best', 'last']) {
    it(`AC-S1-13: reports ${label} for ${start} alone without replacement`, () => {
      const input = structuredClone(bad);
      const good = beam('steel'); // First crossing gains Steel from the sandbox.
      const choices = requests('first-crossing', start === 'best' ? input : good, start === 'last' ? input : good)();
      expect(choices.map(c => c.start)).toEqual(['empty', 'road', 'best', 'last']);
      unavailable(choices[start === 'best' ? 2 : 3], reason);
      expect(input).toStrictEqual(bad);
      expect(available(choices[0]).design).toStrictEqual({ schemaVersion: 1, joints: [], members: [] });
      expect(available(choices[1]).design).toStrictEqual(road([2, 4, 6]));
      expect(available(choices[start === 'best' ? 3 : 2]).design).toStrictEqual(beam('steel'));
    });
  }
}

it('AC-S1-13: Stone stays available on Stone arch alongside sandbox Steel', () => {
  const choices = requests('stone-arch', beam('masonry'), beam('steel'))();
  expect(available(choices[2]).design).toStrictEqual(beam('masonry'));
  expect(available(choices[3]).design).toStrictEqual(beam('steel'));
});

for (const [i, start] of ['empty', 'road', 'best', 'last'].entries()) {
  it(`AC-S1-13: choosing ${start} gives the store its matching design and original source without saving`, () => {
    const { memory, store } = fixture();
    const before = new Map(memory.data);
    const expected = [{ schemaVersion: 1, joints: [], members: [] }, road([2, 4, 6, 8, 10]), beam('masonry'), beam('wood')];
    const source = ALL_LEVELS.find(l => l.id === 'stone-arch')!;
    const choices = requests(source.id, beam('masonry'), beam('wood'))();
    expect(choices.map(c => c.start)).toEqual(['empty', 'road', 'best', 'last']);
    const input = available(choices[i]);
    expect(input.packId).toBe('world');
    expect(input.level.id).toBe(source.id);
    expect(input.level.anchors).toEqual(source.anchors);
    expect(input.level.materials).toEqual(['road', 'masonry']);
    expect(input.design).toStrictEqual(expected[i]);
    unchanged(memory, before);
    const { id } = success(store.create({ ...input, name: 'My arch' }));
    expect(id).toBe('s1');
    expect(memory.read(id)).toMatchObject({
      source: { packId: 'world', levelId: 'stone-arch' }, start, name: 'My arch',
    });
    expect(success(store.open(id)).design).toStrictEqual(expected[i]);
  });
}

it('AC-S1-13: only creation checks the actual key and name at 25,000 and 25,001 characters', () => {
  const source = ALL_LEVELS.find(l => l.id === 'first-crossing')!;
  const name = 'n'.repeat(39);
  const design = beam();
  // Measure fixed metadata in an independent store. Grow only a valid member ID.
  const probe = fixture();
  probe.memory.json(INDEX, index(10));
  success(probe.store.create({ level: source, packId: 'main', start: 'best', name, design }));
  const k = key('s10');
  design.members[0].id += 'x'.repeat(25_000 - k.length - probe.memory.getItem(k)!.length);
  expect(JSON.stringify(design).length).toBeLessThan(25_000);

  const { memory, store } = fixture();
  memory.json(INDEX, index(10));
  const before = new Map(memory.data);
  const request = requests(source.id, structuredClone(design));
  const input = available(request()[2]);
  expect(input.design).toStrictEqual(design);
  expect(input.packId).toBe('main');
  expect(input.level.id).toBe(source.id);
  expect(input.start).toBe('best');
  unchanged(memory, before);
  refused(store.create({ ...input, name: name + 'x' }), /25,?000|character|limit|size/i);
  unchanged(memory, before);
  expect(available(request()[2]).design).toStrictEqual(design);
  expect(success(store.create({ ...input, name })).id).toBe('s10');
  expect(k.length + memory.getItem(k)!.length).toBe(25_000);
  expect(memory.read('s10').design).toStrictEqual(design);
});

it('AC-S1-13: even a design over the save limit is offered intact until creation', () => {
  const design = beam();
  design.members[0].id = 'x'.repeat(25_001);
  const input = available(requests('first-crossing', null, structuredClone(design))()[3]);
  expect(input.design).toStrictEqual(design);
  const { memory, store } = fixture();
  const before = new Map(memory.data);
  refused(store.create({ ...input, name: 'A' }), /25,?000|character|limit|size/i);
  unchanged(memory, before);
});
