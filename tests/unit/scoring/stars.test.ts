import { describe, expect, it } from 'vitest';
import { starStates } from '../../../src/scoring/stars';

describe('starStates', () => {
  it('draws solid up to your own stars, semi-solid up to the stars with help, then empty', () => {
    expect(starStates(2, 3)).toEqual(['solid', 'solid', 'assisted']);
    expect(starStates(0, 2)).toEqual(['assisted', 'assisted', 'empty']);
    expect(starStates(0, 0)).toEqual(['empty', 'empty', 'empty']);
    expect(starStates(3, 3)).toEqual(['solid', 'solid', 'solid']);
  });

  it('shows nothing extra when help is below your own stars', () => {
    expect(starStates(3, 1)).toEqual(['solid', 'solid', 'solid']);
  });
});
