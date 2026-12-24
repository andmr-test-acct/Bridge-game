// The win panel's line about your best cost (M20b, AC-M20-32). DOM-free.

// Its own formatting: src/scoring may not import from src/ui.
export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/**
 * `before` and `after` are the saved best cost just before and just after this pass, or null. Only your own passes are saved
 * as a best, so a pass with help is compared with yours; and a cheaper pass that wasn't saved (fewer stars) says nothing.
 */
export function bestText(cost: number, assisted: boolean, before: number | null, after: number | null): string {
  if (assisted) return before === null ? '' : `Your best on your own: ${money(before)}`;
  if (after === null) return '';
  if (before === null) return 'Your best so far';
  if (Math.round(cost) === Math.round(before)) return 'The same as your best';
  if (cost > before) return `Your best: ${money(before)}`;
  return after < before ? `New best! It was ${money(before)}` : '';
}
