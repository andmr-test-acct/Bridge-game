// The monster's visit (S5): three thumps of its paw on one spot of the road, each push rising and falling as a half sine.
import type { EventStrength } from '../../core/event-plan';
import { sin } from '../../core/trig';

/** From the call until it has gone (s). */
export const MONSTER_SECONDS = 5.5;
/** When each thump starts, after the call (s). */
export const THUMP_TIMES = [1.6, 2.6, 3.6];
export const THUMP_SECONDS = 0.3;
/** The push at the hardest moment of a thump (kN). */
export const THUMP: Record<EventStrength, number> = { strong: 6, severe: 20, extreme: 48 };
/** The paw is 1 m wide: these places, from the spot (m), share its push equally. */
const PAW = [-0.5, 0, 0.5];
const PI = 3.141592653589793;

/** The pushes t seconds into the visit: where along the road (m), and how hard (kN, y up). None between thumps. */
export function thumpLoads(strength: EventStrength, aim: number, t: number): { x: number; fy: number }[] {
  for (const start of THUMP_TIMES) {
    const u = (t - start) / THUMP_SECONDS;
    if (u > 0 && u < 1) {
      const fy = (-THUMP[strength] * sin(PI * u)) / PAW.length;
      return PAW.map((dx) => ({ x: aim + dx, fy }));
    }
  }
  return [];
}
