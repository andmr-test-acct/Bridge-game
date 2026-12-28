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
    expect(hudModel({ cost: 200, budget: 1000, members: 1 })).toMatchObject({ cost: '$200', budget: '$1,000', members: '1', overBudget: false }); // M20a revision: more fields
    expect(hudModel({ cost: 1000, budget: 1000, members: 3 }).overBudget).toBe(false);
    expect(hudModel({ cost: 1001, budget: 1000, members: 3 }).overBudget).toBe(true);
  });
});

describe('hudModel: the budget bar (M20a)', () => {
  it('says what is left, or by how much you are over, and how full the bar is', () => {
    expect(hudModel({ cost: 250, budget: 1000, members: 2 })).toMatchObject({ left: '$750 left', used: 25 });
    expect(hudModel({ cost: 1200, budget: 1000, members: 2 })).toMatchObject({ over: 'Over by $200' /* M23 revision (AC-M23-87) */, used: 100 });
    expect(hudModel({ cost: 0, budget: 0, members: 0 }).used).toBe(0);
  });
});

describe('direction words for free body diagram rows', async () => {
  const { direction } = await import('../../../src/ui/analysis-panel');
  it('names the main directions and combinations', () => {
    expect(direction(0, -5)).toBe('down');
    expect(direction(0, 5)).toBe('up');
    expect(direction(-3, 0)).toBe('to the left');
    expect(direction(3, 3)).toBe('up and to the right');
    expect(direction(-3, -3)).toBe('down and to the left');
    expect(direction(0, 0)).toBe('nowhere');
  });
});
