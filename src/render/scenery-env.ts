// What the scenery reads from the page (M14c): the clock clouds and water move on, and the two media queries.
// The game never checks for an automated browser; the test hook may fix the clock (AC-M14-21, decision P1).
let fixed: number | null = null;

/** Fix the motion clock at `seconds`, or null to let it run on the page's clock. */
export const setSceneryClock = (seconds: number | null): void => {
  fixed = seconds;
};
export const sceneryClockIsFixed = (): boolean => fixed !== null;

const query = (q: string): MediaQueryList | null => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(q) : null);
let reduced: MediaQueryList | null | undefined;
let coarse: MediaQueryList | null | undefined;

export interface SceneryEnv {
  clock: number;
  reducedMotion: boolean;
  coarsePointer: boolean;
}

/** The clock in seconds, whether reduced motion is asked for, and whether a coarse pointer is present (the same query as the stylesheet, M12). */
export function sceneryEnv(): SceneryEnv {
  if (reduced === undefined) reduced = query('(prefers-reduced-motion: reduce)');
  if (coarse === undefined) coarse = query('(any-pointer: coarse)');
  return {
    clock: fixed ?? (typeof performance !== 'undefined' ? performance.now() / 1000 : 0),
    reducedMotion: reduced?.matches ?? false,
    coarsePointer: coarse?.matches ?? false,
  };
}

/** Call `cb` when the reduced-motion setting changes; returns a function that stops listening. */
export function onReducedMotionChange(cb: () => void): () => void {
  if (reduced === undefined) reduced = query('(prefers-reduced-motion: reduce)');
  reduced?.addEventListener?.('change', cb);
  return () => reduced?.removeEventListener?.('change', cb);
}
