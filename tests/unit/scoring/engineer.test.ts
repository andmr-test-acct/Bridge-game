import { describe, expect, it } from 'vitest';
import { engineerText, hasBadge } from '../../../src/scoring/engineer';

describe('hasBadge (AC-M17-35)', () => {
  it('compares your best with the figure in whole dollars', () => {
    expect([6211, 6212, 6212.4, 6212.6, 6213].map((best) => hasBadge(6212, best))).toEqual([true, true, true, false, false]);
  });
  it('needs a figure and a best of your own', () => {
    expect(hasBadge(undefined, 1)).toBe(false);
    expect(hasBadge(6212, null)).toBe(false);
  });
});

describe('engineerText (AC-M17-36)', () => {
  it('gives the gap from your best, then the badge earned, then the badge', () => {
    // M23 revision (Clear and honest): when this pass isn't your best, it says so (AC-M23-59).
    expect(engineerText(6212, 3, false, 6392, 6392, 6500)).toBe("Your best is $180 more than our engineer's bridge. Match it to earn the engineer's badge.");
    expect(engineerText(6212, 3, false, 6392, 6392, 6392)).toBe("$180 more than our engineer's bridge. Match it to earn the engineer's badge.");
    expect(engineerText(6212, 3, false, 6392, 6212)).toBe("Engineer's badge earned!");
    expect(engineerText(6212, 3, false, 6212, 6212)).toBe("Engineer's badge");
  });
  it('says nothing with fewer than three stars, with help, with no best, or on a level with no figure', () => {
    expect(engineerText(6212, 2, false, 6212, 6212)).toBe('');
    expect(engineerText(6212, 3, true, 6212, 6212)).toBe('');
    expect(engineerText(6212, 3, false, null, null)).toBe('');
    expect(engineerText(undefined, 3, false, null, 100)).toBe('');
  });
});
