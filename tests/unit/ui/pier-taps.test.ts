// Pier tap areas (M16b, AC-M16-11): the geometry on its own, on the two bundled rivers.
import { describe, expect, it } from 'vitest';
import { waterLineOf } from '../../../src/core/moods';
import { LEVELS } from '../../../src/levels';
import { COLUMN_HALF_M, pierSelectAt, pierTapAreas, pierTapAt, tapHalfWidth } from '../../../src/ui/pier-taps';
import { byId } from '../../support/level-ids';

const heavy = byId(LEVELS, 'heavy-river');
const crossing = byId(LEVELS, 'river-crossing');
const IPAD = 1 / 25.7544;
const slot = (id: string) => heavy.pierSlots!.find((s) => s.id === id)!;

describe('tapHalfWidth', () => {
  it('is 22 px wide each side, at least 0.5 m, at most 0.45 of the way to the nearest slot', () => {
    expect(tapHalfWidth(heavy, slot('P2'), IPAD)).toBeCloseTo(22 * IPAD, 6);
    expect(tapHalfWidth(heavy, slot('P2'), 1 / 50)).toBe(COLUMN_HALF_M);
    expect(tapHalfWidth(heavy, slot('P2'), 1 / 10)).toBeCloseTo(0.9, 9);
  });
  it('has no cap on a level with one slot', () => {
    const one = { ...heavy, pierSlots: [slot('P2')] };
    expect(tapHalfWidth(one, slot('P2'), 1 / 5)).toBeCloseTo(4.4, 9);
  });
});

describe('pierTapAreas', () => {
  it('gives every slot a column from the build area’s bottom to its bed, and no two areas overlap', () => {
    const areas = pierTapAreas(heavy, waterLineOf(heavy), IPAD);
    expect(areas.map((a) => a.id)).toEqual(['P1', 'P2', 'P3', 'P4', 'P5']);
    const p2 = areas.find((a) => a.id === 'P2')!.rects[0];
    expect([p2.maxY, p2.minY]).toEqual([heavy.buildArea.minY, slot('P2').bottomY]);
    const rects = areas.flatMap((a) => a.rects.map((r) => [a.id, r] as const));
    for (const [i, [a, r]] of rects.entries())
      for (const [b, q] of rects.slice(i + 1)) if (a !== b) expect(r.minX < q.maxX && q.minX < r.maxX && r.minY < q.maxY && q.minY < r.maxY, `${a} and ${b}`).toBe(false);
  });
  it('leaves out the tags when there is no water line (a level without a riverbed)', () => {
    const areas = pierTapAreas(heavy, null, IPAD);
    expect(areas.every((a) => a.rects.length === 1)).toBe(true);
  });
  it('gives a bought pier no tag area: the tag is gone, so a tap where it was buys nothing and sells nothing', () => {
    const line = waterLineOf(heavy);
    const onTag = { x: 6 - 30 * IPAD, y: -4.4 - 20 * IPAD };
    expect(pierTapAt(heavy, line, onTag, IPAD, (id) => id === 'P2')).toBeNull();
    expect(pierTapAreas(heavy, line, IPAD, (id) => id === 'P2').find((a) => a.id === 'P2')!.rects).toHaveLength(1);
  });
  it('has no area for a slot whose bed isn’t below the build area', () => {
    const shallow = { ...crossing, buildArea: { ...crossing.buildArea, minY: -9 } };
    expect(pierTapAreas(shallow, null, IPAD).every((a) => a.rects.length === 0)).toBe(true);
  });
});

describe('pierTapAt', () => {
  const line = waterLineOf(heavy);
  it('is only below the build area’s bottom edge', () => {
    expect(pierTapAt(heavy, line, { x: 6, y: -4 }, IPAD)).toBeNull();
    expect(pierTapAt(heavy, line, { x: 6, y: -4.01 }, IPAD)).toBe('P2');
  });
  it('finds a slot on its tag when tags count, and not otherwise', () => {
    const onTag = { x: 6 - 30 * IPAD, y: -4.4 - 20 * IPAD };
    expect(pierTapAt(heavy, line, onTag, IPAD)).toBe('P2');
    expect(pierTapAt(heavy, null, onTag, IPAD)).toBeNull();
  });
});

describe('pierSelectAt', () => {
  const bought = (id: string) => id === 'P2';
  it('selects a bought pier within 0.5 m of its axis from its top to the bed, and not an unbought one', () => {
    expect(pierSelectAt(heavy, bought, { x: 6.4, y: -2 }, IPAD)).toBe('P2');
    expect(pierSelectAt(heavy, bought, { x: 6.6, y: -2 }, IPAD)).toBeNull();
    expect(pierSelectAt(heavy, bought, { x: 8, y: -2 }, IPAD)).toBeNull();
    expect(pierSelectAt(heavy, bought, { x: 0, y: 3 }, IPAD)).toBeNull();
  });
  it('uses the wider area below the build area', () => {
    expect(pierSelectAt(heavy, bought, { x: 6.8, y: -4.7 }, IPAD)).toBe('P2');
    expect(pierSelectAt(heavy, bought, { x: 6.9, y: -4.7 }, IPAD)).toBeNull();
  });
});
