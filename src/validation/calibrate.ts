// Calibration (AC-M10-11): a level's budget and star thresholds from the cheapest design that has been checked and the
// level's difficulty. DOM-free.

export interface Calibrated {
  budget: number;
  stars: { two: number; three: number };
}

/** The budget's multiple of the best cost: 1.5 at difficulty 1, down to 1.3 at difficulty 10. */
export const budgetFactor = (difficulty: number): number => 1.5 - (0.2 * (difficulty - 1)) / 9;

// Floating-point noise must not tip a value that is exactly on a rounding step to the next one.
const EPS = 1e-9;

/**
 * - budget: c × f, rounded up to $50;
 * - ★★★: c × 1.05, rounded down to $10, but never below c;
 * - ★★: halfway between ★★★ and the budget, rounded to $10.
 */
export function calibrate(bestCost: number, difficulty: number | undefined): Calibrated {
  if (difficulty === undefined) throw new Error('difficulty: needed to calibrate the budget (1 easiest to 10 hardest)');
  const budget = Math.ceil((bestCost * budgetFactor(difficulty)) / 50 - EPS) * 50;
  const three = Math.max(bestCost, Math.floor((bestCost * 1.05) / 10 + EPS) * 10);
  const two = Math.round((three + budget) / 2 / 10) * 10;
  return { budget, stars: { two, three } };
}
