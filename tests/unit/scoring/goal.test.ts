// The result's one star target (M23, AC-M23-58).
import { describe, expect, it } from 'vitest';
import { goalText } from '../../../src/scoring/stars';

const at = { two: 4760, three: 3970 };

describe('goalText', () => {
  it('names the next star and what is left to save', () => {
    expect(goalText(4900, 1, false, 1, at)).toBe('★★ at $4,760 or less: $140 to save');
    expect(goalText(4110, 2, false, 2, at)).toBe('★★★ at $3,970 or less: $140 to save');
  });

  it('with help, names what is left to earn on your own', () => {
    expect(goalText(3900, 3, true, 1, at)).toBe('★★ at $4,760 or less');
  });

  it('says nothing with three stars, a failed run or no targets', () => {
    expect(goalText(3900, 3, false, 3, at)).toBe('');
    expect(goalText(4900, 1, false, 3, at)).toBe('');
    expect(goalText(4900, 0, false, 0, at)).toBe('');
    expect(goalText(4900, 1, false, 1, undefined)).toBe('');
  });
});
