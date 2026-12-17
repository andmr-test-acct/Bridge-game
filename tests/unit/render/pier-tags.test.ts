// The pier tags' layout (M16b, AC-M16-09): lines, widths and rows, without a canvas (a character is 6.45 px wide).
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../src/levels';
import { tagLines, tagPlaces, tagTextWidth, tagTopBelowLine, tagWidth, TAG_SIZE } from '../../../src/render/pier-tags';
import { byId } from '../../support/level-ids';

const heavy = byId(LEVELS, 'heavy-river');
const crossing = byId(LEVELS, 'river-crossing');

describe('tagLines', () => {
  it('has the price, and on a riverbed the water to 0.1 m', () => {
    expect(tagLines(crossing.pierSlots![0])).toEqual(['Pier $3,400', '4 m of water']);
    expect(tagLines(crossing.pierSlots![1])).toEqual(['Pier $2,150', '1.5 m of water']);
    const { water: _w, ...dry } = crossing.pierSlots![0];
    expect(tagLines(dry)).toEqual(['Pier $3,400']);
  });
});

describe('tagWidth', () => {
  it('is the widest line plus 8 px, and the same each time', () => {
    expect(tagTextWidth('abc')).toBe(tagTextWidth('abc'));
    expect(tagWidth(['abcd', 'ab'])).toBeCloseTo(tagTextWidth('abcd') + TAG_SIZE.padding, 9);
  });
});

describe('tagPlaces', () => {
  it('keeps River crossing in one row at the iPad zoom, and staggers it when zoomed out', () => {
    expect(new Set(tagPlaces(crossing, 31.7).map((p) => p.row))).toEqual(new Set([0]));
    expect(tagPlaces(crossing, 15).map((p) => [p.id, p.row])).toEqual([['P1', 1], ['P2', 0], ['P3', 0]]);
  });
  it('alternates Heavy river’s rows from the left', () => {
    const rows = Object.fromEntries(tagPlaces(heavy, 25.75).map((p) => [p.id, p.row]));
    expect(rows).toEqual({ P1: 0, P2: 0, P3: 1, P4: 1, P5: 0 });
  });
  it('has none on a level without a riverbed', () => {
    const { riverbed: _r, ...dry } = heavy;
    expect(tagPlaces(dry, 25.75)).toEqual([]);
  });
  it('puts the second row 40 px under the first, which is 6 px under the line', () => {
    expect([tagTopBelowLine(0), tagTopBelowLine(1)]).toEqual([6, 46]);
  });
});
