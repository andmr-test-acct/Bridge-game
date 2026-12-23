// HUD text model (AC-M3-11). Pure, so it can be tested without a DOM.

export function formatMoney(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

export interface HudModel {
  cost: string;
  budget: string;
  members: string;
  overBudget: boolean;
  /** What's left, within budget. */
  left: string;
  /** By how much, over it. */
  over: string;
  /** How full the budget's bar is, 0 to 100. */
  used: number;
}

export function hudModel(s: { cost: number; budget: number; members: number }): HudModel {
  return {
    cost: formatMoney(s.cost),
    budget: formatMoney(s.budget),
    members: String(s.members),
    overBudget: s.cost > s.budget,
    left: `${formatMoney(s.budget - s.cost)} left`,
    over: `Over budget by ${formatMoney(s.cost - s.budget)}`,
    used: s.cost > s.budget ? 100 : s.budget ? (100 * s.cost) / s.budget : 0,
  };
}
