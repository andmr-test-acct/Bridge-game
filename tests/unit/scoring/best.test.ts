import { describe, expect, it } from 'vitest';
import { bestText } from '../../../src/scoring/best';

describe('bestText (AC-M20-32)', () => {
  it('says nothing for a pass that wasn’t saved, or a pass with help and none of your own', () => {
    expect(bestText(2100, false, 2245, 2245)).toBe('');
    expect(bestText(2100, false, null, null)).toBe('');
    expect(bestText(2100, true, null, null)).toBe('');
  });

  it('compares with the best from before the pass, to the dollar', () => {
    expect(bestText(2245, false, null, 2245)).toBe('Your best so far');
    expect(bestText(2245, false, 2640, 2245)).toBe('New best! It was $2,640');
    expect(bestText(2410, false, 2245, 2245)).toBe('Your best: $2,245');
    expect(bestText(2245.2, false, 2245.4, 2245.2)).toBe('The same as your best');
    expect(bestText(2100, true, 2245, 2245)).toBe('Your best on your own: $2,245');
  });
});
