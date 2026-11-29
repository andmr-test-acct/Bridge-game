import { describe, expect, it } from 'vitest';
import { capital, kn, listAnd, num, pct, pctAcross } from '../../../src/learning/format';

describe('card number formats', () => {
  it('gives kN to one decimal place without a sign', () => {
    expect(kn(41.26)).toBe('41.3');
    expect(kn(-12)).toBe('12.0');
  });
  it('rounds percentages to whole numbers and clamps a position over the road to 0 to 100', () => {
    expect(pct(0.913)).toBe(91);
    expect(pctAcross(1.4)).toBe(100);
    expect(pctAcross(-0.2)).toBe(0);
    expect(pctAcross(0.456)).toBe(46);
  });
  it('gives metres to at most 2 decimal places, dropping trailing zeros and negative zero', () => {
    expect([2.6667, 4, 0.25, -0.001].map(num)).toEqual(['2.67', '4', '0.25', '0']);
  });
  it('lists ids with "and"', () => {
    expect([[], ['J1'], ['J1', 'J2'], ['J1', 'J2', 'J3']].map((l) => listAnd(l))).toEqual(['', 'J1', 'J1 and J2', 'J1, J2 and J3']);
  });
  it('capitalises the first letter', () => {
    expect(capital('wood')).toBe('Wood');
  });
});
