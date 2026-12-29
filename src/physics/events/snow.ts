// A snowstorm (S10): snow piles up on every piece and stays until the bridge is whole again. At Extreme an avalanche also
// crosses the road and leaves more there. Loads are kN for each metre of a piece's level span. No seed, no bodies.
import type { EventStrength } from '../../core/event-plan';

/** The pile's full load at each strength, and the avalanche's on the `road`. Read on each call. */
export const SNOW = { strong: 0.2, severe: 1.5, extreme: 2.5, road: 2 };
/** How long the pile grows for, and how long it snows (s). */
export const PILE_SECONDS = 6;
export const SNOW_SECONDS = 8;
/** When the avalanche reaches the road's left end, after the call, and how long it takes to cross (s). */
export const SLIDE = { at: 1.5, seconds: 3 };

export interface Snow {
  /** On every piece but cables. */
  pile: number;
  /** Earlier avalanches' snow, on the whole road. */
  laid: number;
  /** What this avalanche adds behind its front, and how far along the road that is (0 to 1). */
  road: number;
  front: number;
}

const share = (seconds: number, of: number) => Math.max(0, Math.min(1, seconds / of));
/** A deeper load brings the road's snow up to its own; any other is added in full. */
const added = (was: number, load: number) => (was < load - 1e-9 ? load - was : load);

/** One storm on the snow already there: what lies there at each moment, in seconds since the call. `heaviest` is the
 *  heaviest storm's load so far. A heavier storm than that brings the pile up to its own load, adding at least a Strong
 *  storm's; any other adds all of its own. */
export function storm(strength: EventStrength, was: Snow | null, heaviest = 0): (since: number) => Snow {
  const from = was?.pile ?? 0;
  const laid = was ? was.laid + was.road * was.front : 0;
  const load = SNOW[strength];
  const more = load > heaviest ? Math.max(load - from, SNOW.strong) : load;
  const road = strength === 'extreme' ? added(laid, SNOW.road) : 0;
  return (since) => ({ pile: from + more * share(since, PILE_SECONDS), laid, road, front: road && share(since - SLIDE.at, SLIDE.seconds) });
}
