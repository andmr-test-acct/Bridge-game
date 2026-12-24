import { expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { available, beam, requests, road, unavailable } from './starts';

it('AC-S1-11: Empty is a fresh schema 1 design without piers or a solution mark', () => {
  const request = requests('first-crossing');
  const [empty, deck] = request();
  expect(empty.start).toBe('empty');
  const design = available(empty).design;
  expect(design).toStrictEqual({ schemaVersion: 1, joints: [], members: [] });
  design.joints.push({ id: 'added', x: 1, y: 1 });
  design.members.push(...beam().members);
  expect(available(deck).design).toStrictEqual(road([2, 4, 6]));
  expect(available(request()[0]).design).toStrictEqual({ schemaVersion: 1, joints: [], members: [] });
});

for (const [id, xs] of Object.entries({ 'first-crossing': [2, 4, 6], 'stone-arch': [2, 4, 6, 8, 10] })) {
  it(`AC-S1-11: Road joins A1 to A2 with only equal Road pieces on a copy of ${id}`, () => {
    const request = requests(id);
    const deck = request()[1];
    expect(deck.start).toBe('road');
    const design = available(deck).design;
    expect(design).toStrictEqual(road(xs));
    design.members.pop();
    design.joints[0].x++;
    expect(available(request()[1]).design).toStrictEqual(road(xs));
  });
}

it('AC-S1-11: a failure part-way across leaves Road unavailable and explains why', () => {
  // Only the first intermediate point fits. A2 is still an allowed anchor.
  const level = ALL_LEVELS.find(l => l.id === 'first-crossing')!;
  const before = level.buildArea;
  try {
    level.buildArea = { ...before, maxX: 3 };
    const choices = requests(level.id, beam(), beam())();
    unavailable(choices[1], /area|outside|road|lay/i);
    expect(choices.map(c => c.ok)).toEqual([true, false, true, true]);
  } finally {
    level.buildArea = before;
  }
});

function pierBridge(): Design {
  return {
    schemaVersion: 1, piers: ['P2', 'P1'],
    joints: [{ id: 'joint-23', x: 5, y: 0 }],
    members: [{ id: 'piece-42', a: 'P2', b: 'joint-23', material: 'wood' }],
  };
}

for (const [label, best, last] of [
  ['Best missing', null, pierBridge()],
  ['Last missing (including a solution filtered by M22)', pierBridge(), null],
  ['both missing', null, null],
  ['different bridges', pierBridge(), beam()],
  ['equal bridges', pierBridge(), pierBridge()],
] as const) {
  it(`AC-S1-12: keeps Best and Last separate with ${label}`, () => {
    const expected = structuredClone([best, last]);
    const choices = requests('river-crossing', best, last)();
    expect(choices.map(c => c.start)).toEqual(['empty', 'road', 'best', 'last']);
    expect(choices.slice(0, 2).map(c => c.ok)).toEqual([true, true]);
    expected.forEach((design, i) => {
      const choice = choices[i + 2];
      if (design) expect(available(choice).design).toStrictEqual(design);
      else unavailable(choice, /best|last|design|bridge|save|available|attempt/i);
    });
    expect([best, last]).toStrictEqual(expected);
  });
}

for (const start of ['best', 'last']) {
  it(`AC-S1-12: editing ${start} cannot affect the view, source, other choices or next request`, () => {
    const source = ALL_LEVELS.find(l => l.id === 'river-crossing')!;
    const original = structuredClone(source);
    const shared = pierBridge();
    const request = requests(source.id, shared, shared);
    const choices = request();
    const before = structuredClone(choices);
    const index = start === 'best' ? 2 : 3;
    const design = available(choices[index]).design;
    expect(design).toStrictEqual(pierBridge());
    design.joints[0].x++;
    design.members[0].a = 'A1';
    design.piers!.pop();
    expect(shared).toStrictEqual(pierBridge());
    expect(source).toStrictEqual(original);
    choices.forEach((choice, i) => {
      if (i !== index) expect(choice).toStrictEqual(before[i]);
    });
    expect(request()).toStrictEqual(before);
  });
}
