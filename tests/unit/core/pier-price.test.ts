// M16: the pier price rule, the riverbed's interpolation, the floor and the level note for several slots.
import { describe, expect, it } from 'vitest';
import { pierPrice, riverbedYAt, waterText, type LevelSpec } from '../../../src/core/level';
import { floorOf } from '../../../src/core/ground';
import { MOODS } from '../../../src/core/moods';
import { levelNoteText } from '../../../src/ui/toolbar';

const BED = [
  { x: 0, y: -5.4 },
  { x: 4, y: -5.9 },
  { x: 8, y: -8.4 },
  { x: 12, y: -5.9 },
  { x: 16, y: -5.4 },
];

describe('pierPrice', () => {
  it('is $1,400 plus $500 a metre, to the nearest $50, halves up', () => {
    expect([0, 1, 1.5, 2.5, 4].map(pierPrice)).toEqual([1400, 1900, 2150, 2650, 3400]);
    expect(pierPrice(1.05)).toBe(1950);
    expect(pierPrice(1.04)).toBe(1900);
    expect(pierPrice(2.75)).toBe(2800);
  });
  it('never charges for less than no water', () => {
    expect(pierPrice(-1)).toBe(1400);
  });
});

describe('riverbedYAt', () => {
  it('is exact at a point, straight between points, and flat past the ends', () => {
    expect(BED.map((p) => riverbedYAt(BED, p.x))).toEqual(BED.map((p) => p.y));
    expect(riverbedYAt(BED, 6)).toBeCloseTo(-7.15, 9);
    expect(riverbedYAt(BED, 10)).toBeCloseTo(-7.15, 9);
    expect(riverbedYAt(BED, -1)).toBe(-5.4);
    expect(riverbedYAt(BED, 17)).toBe(-5.4);
  });
});

describe('floorOf with a riverbed', () => {
  const level = {
    road: { start: { x: 0, y: 0 }, end: { x: 16, y: 0 } },
    buildArea: { minX: -1, minY: -4, maxX: 17, maxY: 6 },
    anchors: [{ id: 'A1', x: 0, y: 0 }],
    terrain: { banks: [] },
    riverbed: { points: BED },
  } as unknown as LevelSpec;
  it('keeps the line, puts the floor at the lowest point, and is never lowered', () => {
    const f = floorOf(level, MOODS['river-morning']);
    expect(f.lineY).toBeCloseTo(-4.4, 9);
    expect(f.y).toBe(-8.4);
    expect(f.depth).toBeCloseTo(4, 9);
    expect(f.lowered).toBe(false);
    expect(f.riverbed).toEqual(BED);
  });
  it('without one, riverbed is null', () => {
    expect(floorOf({ ...level, riverbed: undefined }, MOODS['river-morning']).riverbed).toBeNull();
  });
});

describe('levelNoteText', () => {
  it('one slot without a riverbed: today\'s sentence', () => {
    expect(levelNoteText({ description: 'D.', pierSlots: [{ cost: 1500 }] })).toContain('To buy the pier ($1,500), tap or click its dashed outline.');
  });
  it('several slots priced by depth: the depth sentence', () => {
    const t = levelNoteText({ description: 'D.', riverbed: {}, pierSlots: [{ cost: 3400, priced: 'depth' }, { cost: 2150, priced: 'depth' }] });
    expect(t.startsWith('D. Piers cost more in deeper water: $1,400, plus $500 for each metre of water. To buy a pier,')).toBe(true);
  });
  it('several slots with their own costs: the price is on its tag', () => {
    const t = levelNoteText({ pierSlots: [{ cost: 1000 }, { cost: 2000 }] });
    expect(t.startsWith("Each pier's price is on its tag. To buy a pier,")).toBe(true);
  });
  it('no slots: only the description', () => {
    expect(levelNoteText({ description: 'D.' })).toBe('D.');
  });
});

describe('waterText', () => {
  it('is metres to the nearest 0.1, a plain decimal', () => {
    expect([4, 1.5, 2.5, 1, 0, 2.75, 7.15].map(waterText)).toEqual(['4', '1.5', '2.5', '1', '0', '2.8', '7.2']);
  });
});
