import { describe, expect, it } from 'vitest';
import { formatMoney, hudModel } from '../../../src/ui/hud';

describe('formatMoney', () => {
  it('formats whole dollars with thousands separators', () => {
    expect(formatMoney(0)).toBe('$0');
    expect(formatMoney(1000)).toBe('$1,000');
    expect(formatMoney(1234567)).toBe('$1,234,567');
  });
});

describe('hudModel', () => {
  it('reports cost, budget, members and over-budget state', () => {
    expect(hudModel({ cost: 200, budget: 1000, members: 1 })).toEqual({ cost: '$200', budget: '$1,000', members: '1', overBudget: false });
    expect(hudModel({ cost: 1000, budget: 1000, members: 3 }).overBudget).toBe(false);
    expect(hudModel({ cost: 1001, budget: 1000, members: 3 }).overBudget).toBe(true);
  });
});
