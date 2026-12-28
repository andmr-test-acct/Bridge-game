// The engineer's badge, and the win panel's line about the engineer's cost (M17a, AC-M17-35, 36). DOM-free.
import { money } from './best';

/** The line for the pass that earns it. */
export const BADGE_EARNED = "Engineer's badge earned!";

/** Worked out from the saved best, so nothing new is saved. Costs are compared in whole dollars, as the player sees them. */
export const hasBadge = (engineerCost: number | undefined, bestCost: number | null): boolean =>
  engineerCost !== undefined && bestCost !== null && Math.round(bestCost) <= engineerCost;

/**
 * `stars` are this pass's; `before` and `after` are the saved best cost just before and just after it, as in `bestText`.
 * The gap is from your best, not from this pass, which cost `cost`:
 * when that was dearer, the line says so.
 */
export function engineerText(engineerCost: number | undefined, stars: number, assisted: boolean, before: number | null, after: number | null, cost?: number): string {
  if (engineerCost === undefined || after === null || assisted || stars < 3) return '';
  if (hasBadge(engineerCost, before)) return "Engineer's badge";
  if (hasBadge(engineerCost, after)) return BADGE_EARNED;
  const best = Math.round(cost ?? after) > Math.round(after) ? 'Your best is ' : '';
  return `${best}${money(Math.round(after) - engineerCost)} more than our engineer's bridge. Match it to earn the engineer's badge.`;
}
