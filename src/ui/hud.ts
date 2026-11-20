// HUD text model (AC-M3-11). Pure, so it can be tested without a DOM.

export function formatMoney(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

export interface HudModel {
  cost: string;
  budget: string;
  members: string;
  overBudget: boolean;
}

export function hudModel(s: { cost: number; budget: number; members: number }): HudModel {
  return {
    cost: formatMoney(s.cost),
    budget: formatMoney(s.budget),
    members: String(s.members),
    overBudget: s.cost > s.budget,
  };
}
