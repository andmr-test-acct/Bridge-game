// The four hint tiers and the texts around them (M8; docs/acceptance/M08-hints-solution.md). DOM-free.

export const HINT_COUNT = 4;

/** Hint 1 and 2 are text; hint 3 shows part of the solution as a see-through guide; hint 4 shows all of it. */
export const HINT_TITLES = ['Getting started', 'The core idea', 'Part of the solution', 'The full solution'] as const;

/** The Hint button's label: how many hints are left, then "No more hints". */
export function hintButtonLabel(revealed: number, hidden = false): string {
  const left = HINT_COUNT - revealed;
  return left > 0 ? `Hint (${left} left)` : hidden ? 'Show hints' : 'No more hints';
}

/** The Hint button's title: the next hint, or why it can't be pressed. */
export function hintButtonTitle(revealed: number, hidden = false): string {
  if (revealed >= HINT_COUNT && hidden) return 'Show your hints again';
  return revealed < HINT_COUNT ? `Next: ${HINT_TITLES[revealed]}` : 'All four hints are revealed';
}

export type GuideKind = 'partial' | 'full';

export const confirmTitle = (kind: GuideKind): string => (kind === 'partial' ? 'Show part of the solution?' : 'Show the full solution?');

export const confirmBody = (kind: GuideKind): string =>
  `You'll see ${kind === 'partial' ? "part of this level's solution" : "this level's full solution"} as a see-through guide. From now until you leave this level, every pass counts as assisted, even if you build the bridge yourself.`;

export const partialLine = (shown: number, total: number): string => `${shown} of the solution's ${total} members, as a see-through guide.`;

export const NO_HINTS_TITLE = 'This level has no hints';

export const LOADED_MESSAGE = 'Solution loaded. Undo brings your design back. Passes with it count as assisted until it has no members left.';

export const CLEAR_TITLE = 'Clear the bridge?';
export const CLEAR_BODY = 'Undo brings it back.';
export const CLEAR_STRUCTURE_MESSAGE = 'Structure cleared; the road is kept. Undo brings it back.';
export const CLEARED_MESSAGE = 'Bridge cleared. Undo brings it back.';

export const ASSIST_NOTE_VISIT = "You've seen the solution on this visit, so passes count as assisted. Leave the level and come back to build on your own.";
export const ASSIST_NOTE_ORIGIN = 'Your design came from the solution, so passes count as assisted until it has no members left.';

/** The hint panel's note on why a pass will be assisted: the visit's line first, then the design's origin, else none. */
export function assistNote(visitAssisted: boolean, origin: 'player' | 'solution'): string | null {
  if (visitAssisted) return ASSIST_NOTE_VISIT;
  return origin === 'solution' ? ASSIST_NOTE_ORIGIN : null;
}

/** The result panel's Assisted line (AC-M8-08); `outlined` when at least one star is semi-solid. */
export function assistedLine(visitAssisted: boolean, outlined: boolean): string {
  const why = visitAssisted ? 'Assisted: you saw the solution on this visit.' : 'Assisted: your design came from the solution.';
  return outlined ? `${why} Stars earned with help stay outlined until you earn them with your own design.` : why;
}

/** The stars' accessible label (AC-M8-16): "2 of 3 stars, 1 more earned with help". */
export function starsLabel(own: number, withHelp: number): string {
  return `${own} of 3 stars${withHelp > own ? `, ${withHelp - own} more earned with help` : ''}`;
}
