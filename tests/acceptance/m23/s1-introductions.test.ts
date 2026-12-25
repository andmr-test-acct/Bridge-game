// M23 slice 1: anything new has an introduction (AC-M23-01). Contract: support/game.ts.
//
// What a level uses is worked out here from its file, not by the game: its materials, kinds of ground, lower and high supports, pier places
// and vehicles, in the words of `Intro.introduces`.
import { describe, expect, it } from 'vitest';
import { INTROS, introOf, unlockAfter, WAITING } from '../../../src/learning/intros';
import { PACKS } from '../../../src/levels/packs';
import type { IntroInfo } from './support/game';

interface Used {
  id: string;
  materials: readonly string[];
  vehicles?: readonly string[];
  anchors: readonly { y: number; type?: string }[];
  pierSlots?: readonly unknown[];
  road?: { start: { y: number } };
}
const uses = (l: Used): string[] => {
  const road = l.road?.start.y ?? 0;
  return [
    ...new Set([
      ...l.materials.map((m) => `material:${m}`),
      ...(l.vehicles ?? ['car']).map((v) => `vehicle:${v}`),
      ...l.anchors.map((a) => `ground:${a.type ?? 'rock'}`),
      ...l.anchors.flatMap((a) => (a.y < road ? ['support:lower'] : a.y > road ? ['support:high'] : [])),
      ...(l.pierSlots?.length ? ['pier'] : []),
    ]),
  ];
};
/** Taught by the Level 1 guide. */
const GUIDE = ['material:road', 'material:wood', 'ground:rock', 'vehicle:car'];
/** What has no introduction where it's first used: "level: thing". `levels` are in play order. */
function missing(levels: readonly Used[], intros: readonly IntroInfo[], waiting: readonly string[]): string[] {
  const met = new Set([...GUIDE, ...waiting]);
  return levels.flatMap((l) => {
    for (const i of intros) if (i.level === l.id) for (const thing of i.introduces) met.add(thing);
    const early = (thing: string) => intros.some((i) => i.early?.includes(l.id) && i.introduces.includes(thing));
    return uses(l).filter((thing) => !met.has(thing) && !early(thing)).map((thing) => `${l.id}: ${thing}`);
  });
}
const intros = INTROS as readonly IntroInfo[];
const levels: readonly Used[] = PACKS.flatMap((p) => p.levels as readonly Used[]);

describe('AC-M23-01: anything new has an introduction', () => {
  it('AC-M23-01: (fixture check) what the levels use is found: every kind of thing, on the levels that have it', () => {
    const first = (thing: string) => levels.find((l) => uses(l).includes(thing))?.id;
    expect(Object.fromEntries(['material:steel', 'support:lower', 'ground:soil', 'pier', 'material:cable', 'support:high', 'vehicle:heavy-truck', 'material:masonry', 'vehicle:locomotive'].map((t) => [t, first(t)]))).toEqual({
      'material:steel': 'stronger-stuff', 'support:lower': 'first-crossing', 'ground:soil': 'soft-ground', pier: 'river-crossing', 'material:cable': 'cable-stays',
      'support:high': 'cable-stays', 'vehicle:heavy-truck': 'heavy-river', 'material:masonry': 'stone-arch', 'vehicle:locomotive': 'railway-truss',
    });
    expect(missing(levels, [], []).length, 'with no introductions, a lot is missing').toBeGreaterThan(8);
  });

  it('AC-M23-01: everything each level uses is introduced there or earlier, taught by the Level 1 guide, or waiting', () => {
    expect(missing(levels, intros, WAITING)).toEqual([]);
  });

  it('AC-M23-01: the waiting list is the truck, the locomotive and the wagon, and nothing on it has an introduction', () => {
    expect([...WAITING].sort()).toEqual(['vehicle:locomotive', 'vehicle:truck', 'vehicle:wagon']);
    expect(intros.flatMap((i) => i.introduces).filter((t) => WAITING.includes(t))).toEqual([]);
    // Each is really used, so nothing stale stays on the list.
    for (const thing of WAITING) expect(levels.some((l) => uses(l).includes(thing)), thing).toBe(true);
  });

  it('AC-M23-01: the data says that levels 1 and 2 have lower supports they don’t need; no other level is let off', () => {
    const lower = intros.find((i) => i.introduces.includes('support:lower'));
    expect(lower?.level).toBe('soft-ground');
    expect([...(lower?.early ?? [])].sort()).toEqual(['first-crossing', 'wider-gap']);
    for (const i of intros) if (i !== lower) expect(i.early ?? [], i.level).toEqual([]);
  });

  it('AC-M23-01: each entry is on a real level, one a level, and rings only supports or pier places that level has', () => {
    expect(new Set(intros.map((i) => i.level)).size).toBe(intros.length);
    for (const i of intros) {
      const level = PACKS.flatMap((p) => [...p.levels]).find((l) => l.id === i.level);
      expect(level, i.level).toBeDefined();
      const places = [...level!.anchors, ...(level!.pierSlots ?? [])].map((p) => p.id);
      for (const id of i.rings ?? []) expect(places, `${i.level}: ${id}`).toContain(id);
      if (i.unlock) expect([level!.materials as readonly string[], i.introduces], i.level).toEqual([expect.arrayContaining([i.unlock]), expect.arrayContaining([`material:${i.unlock}`])]);
    }
    const rings = (id: string) => [...(intros.find((i) => i.level === id)?.rings ?? [])].sort();
    expect(rings('soft-ground'), 'the two lower supports').toEqual(['A3', 'A4']);
    expect(rings('river-crossing'), 'every price tag').toEqual(['P1', 'P2', 'P3']); // Revised 2026-12-25 (the user's play-test: AC-M23-28); was one
    expect(rings('cable-stays'), 'the two high supports').toEqual(['H1', 'H2']);
    for (const i of intros) if (!['soft-ground', 'river-crossing', 'cable-stays'].includes(i.level)) expect(i.rings ?? [], i.level).toEqual([]);
  });

  it('AC-M23-01: a made-up material on a made-up level is reported as missing, and one entry in the data is all it needs', () => {
    const made: Used = { id: 'bamboo-bend', materials: ['road', 'bamboo'], vehicles: ['car'], anchors: [{ y: 0 }] };
    const order = [...levels, made];
    expect(missing(order, intros, WAITING)).toEqual(['bamboo-bend: material:bamboo']);
    const entry = { level: 'bamboo-bend', introduces: ['material:bamboo'], unlock: 'bamboo', title: 'Bamboo', text: 'It bends.', picture: '<svg></svg>' };
    const more = [...intros, entry] as unknown as typeof INTROS;
    expect(missing(order, more as readonly IntroInfo[], WAITING)).toEqual([]);
    expect(introOf('bamboo-bend', more)).toBe(entry);
    expect(unlockAfter('railway-truss', ['stone-arch', 'railway-truss', 'bamboo-bend'], more), 'and passing the level before unlocks it').toBe(entry);
    expect(introOf('bamboo-bend'), 'not in the game’s own data').toBeNull();
  });
});
