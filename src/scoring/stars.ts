// How a level's three stars are drawn (M8, decision 10). DOM-free.
import { money } from './best';

/** Solid: earned on your own. Assisted (semi-solid): earned only with help. Empty: not earned. */
export type StarState = 'solid' | 'assisted' | 'empty';

/** Star k is solid if k ≤ own, assisted if own < k ≤ withHelp, empty otherwise. */
export function starStates(own: number, withHelp: number): StarState[] {
  return [1, 2, 3].map((k) => (k <= own ? 'solid' : k <= withHelp ? 'assisted' : 'empty'));
}

/** The next star's target, and what's left to save (AC-M23-58): one goal, or none. `own` is the most stars you've earned on your own. */
export function goalText(cost: number, stars: number, assisted: boolean, own: number, at: { two: number; three: number } | undefined): string {
  const have = assisted ? own : stars;
  if (!at || !stars || own > 2 || have > 2) return '';
  const target = have === 2 ? at.three : at.two;
  const goal = `${have === 2 ? '★★★' : '★★'} at ${money(target)} or less`;
  return assisted ? goal : `${goal}: ${money(Math.max(1, Math.round(cost) - Math.round(target)))} to save`;
}
