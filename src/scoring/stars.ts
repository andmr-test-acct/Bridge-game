// How a level's three stars are drawn (M8, decision 10). DOM-free.

/** Solid: earned on your own. Assisted (semi-solid): earned only with help. Empty: not earned. */
export type StarState = 'solid' | 'assisted' | 'empty';

/** Star k is solid if k ≤ own, assisted if own < k ≤ withHelp, empty otherwise. */
export function starStates(own: number, withHelp: number): StarState[] {
  return [1, 2, 3].map((k) => (k <= own ? 'solid' : k <= withHelp ? 'assisted' : 'empty'));
}
