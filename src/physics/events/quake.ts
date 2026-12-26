// An earthquake as the ground's acceleration over time (S3): six slow waves with seeded rhythms, building up and dying
// away. The same seed gives the same shake on every device: whole-number arithmetic for the seed, core/trig for the waves.
import type { EventStrength } from '../../core/event-plan';
import { sin } from '../../core/trig';
import { GRAVITY } from '../constants';

/** How long the ground shakes (s). */
export const QUAKE_SECONDS = 6;
/** How long it takes to build up, and to die away (s). */
const BUILD_SECONDS = 0.6;
const WAVES = 6;
/** Middle of the waves' rhythm (Hz). */
const RHYTHM = 2;
const TAU = 6.283185307179586;
/** Largest sideways acceleration, as a share of gravity; up and down it is half as much. */
const PEAK: Record<EventStrength, number> = { strong: 0.4, severe: 0.8, extreme: 1.2 };

/** The real ground moves only a few centimetres, too little to see, so it's drawn moving this many times as far. */
const DRAWN_TIMES = 4;

/** Both take the seconds into the shake, 0 ≤ t < QUAKE_SECONDS. */
export interface Shake {
  /** The ground's acceleration (m/s²). */
  ground(t: number): { ax: number; ay: number };
  /** How far the ground is drawn from its place (m). */
  offset(t: number): { x: number; y: number };
}

export function quake(strength: EventStrength, seed: number): Shake {
  let state = seed >>> 0;
  /** 0 to 1 (mulberry32). */
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let bits = Math.imul(state ^ (state >>> 15), state | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
  };
  const direction = (peak: number) => {
    const waves = Array.from({ length: WAVES }, (_, i) => ({
      rate: TAU * RHYTHM * (0.5 + (1.5 * (i + 0.2 + 0.6 * random())) / WAVES),
      phase: TAU * random(),
      size: 0.6 + 0.4 * random(),
    }));
    const shape = (t: number, moved = false) => {
      let sum = 0;
      // A wave's movement is its acceleration ÷ −rate²: furthest one way when pushed hardest the other way.
      for (const w of waves) sum += (moved ? -DRAWN_TIMES / (w.rate * w.rate) : 1) * w.size * sin(w.rate * t + w.phase);
      return sum * Math.max(0, Math.min(1, t / BUILD_SECONDS, (QUAKE_SECONDS - t) / BUILD_SECONDS));
    };
    // Scaled so that every seed reaches the same peak.
    let max = 1e-9;
    for (let i = 0; i <= QUAKE_SECONDS * 240; i++) max = Math.max(max, Math.abs(shape(i / 240)));
    const scale = (peak * GRAVITY) / max;
    return (t: number, moved?: boolean) => scale * shape(t, moved);
  };
  const x = direction(PEAK[strength]);
  const y = direction(PEAK[strength] * 0.5);
  return { ground: (t) => ({ ax: x(t), ay: y(t) }), offset: (t) => ({ x: x(t, true), y: y(t, true) }) };
}
