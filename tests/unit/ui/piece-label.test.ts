// Where the label of the piece you're placing goes (M23, AC-M23-56).
import { describe, expect, it } from 'vitest';
import { besidePiece } from '../../../src/ui/piece-label';

const area = { x: 4, y: 100, right: 1020, bottom: 700 };
const at = { x: 500, y: 400 };
const from = { x: 440, y: 400 };

describe('besidePiece', () => {
  it('goes below and to the right of a mouse, above and to the left of a finger', () => {
    expect(besidePiece(160, 40, at, from, false, area)).toEqual({ x: 514, y: 414 });
    expect(besidePiece(160, 40, at, from, true, area)).toEqual({ x: 316, y: 336 });
  });

  it('takes another corner near an edge, so that it stays whole', () => {
    expect(besidePiece(160, 40, { x: 1010, y: 690 }, from, false, area)).toEqual({ x: 836, y: 636 });
  });

  it('goes past the ends of the piece if no corner is clear', () => {
    const { x, y } = besidePiece(400, 40, { x: 200, y: 110 }, { x: 320, y: 200 }, false, { x: 4, y: 100, right: 430, bottom: 700 });
    expect({ x, y }).toEqual({ x: 4, y: 214 });
  });
});
