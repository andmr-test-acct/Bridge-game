// M20a acceptance: the budget's words and how full its bar is (AC-M20-21, the logic half).
//
// Contract (docs/acceptance/M20a-toolbar.md, "Conventions (M20a)"): `hudModel({ cost, budget, members })` in src/ui/hud.ts returns what it
// did before (cost, budget, members, overBudget) plus `left` ("$929 left"), `over` ("Over by $1", M23 revision, AC-M23-87) and `used` (0 to 100, how much of
// the bar is filled). `left` is shown while the design is within budget and `over` when it isn't.
import { describe, expect, it } from 'vitest';
import * as hud from '../../../src/ui/hud';

interface Model {
  cost: string;
  budget: string;
  members: string;
  overBudget: boolean;
  left: string;
  over: string;
  used: number;
}
const hudModel = hud.hudModel as unknown as (s: { cost: number; budget: number; members: number }) => Model;

describe('AC-M20-21: the budget model', () => {
  for (const [cost, budget, members, left, used] of [
    [0, 2750, 0, '$2,750 left', 0],
    [1821, 2750, 15, '$929 left', 66.2],
    [2750, 2750, 1, '$0 left', 100],
    [0, 0, 0, '$0 left', 0],
  ] as const) {
    it(`AC-M20-21: ${cost} of ${budget} with ${members} members is within budget: "${left}", the bar ${used}% full`, () => {
      const m = hudModel({ cost, budget, members });
      expect(m.overBudget).toBe(false);
      expect(m.left).toBe(left);
      expect(m.used).toBeCloseTo(used, 1);
      expect(m.members).toBe(String(members));
    });
  }

  for (const [cost, budget, members, over] of [
    [2751, 2750, 26, 'Over by $1'] /* M23 revision (AC-M23-87) */,
    [99_999, 88_888, 999, 'Over by $11,111'],
  ] as const) {
    it(`AC-M20-21: ${cost} of ${budget} with ${members} members: "${over}", the bar full`, () => {
      const m = hudModel({ cost, budget, members });
      expect(m.overBudget).toBe(true);
      expect(m.over).toBe(over);
      expect(m.used).toBe(100);
    });
  }
});
