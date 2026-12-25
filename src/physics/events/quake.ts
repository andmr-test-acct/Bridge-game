// Acceleration of the supports in the ground frame, in m/s².
import type { QuakeStrength } from '../../core/event-plan';
import { sin } from '../../core/trig';
import { GRAVITY } from '../constants';

export const QUAKE_SECONDS = 6;
const TAU = 6.283185307179586;
const PGA = { Strong: 0.4, Severe: 0.8, Extreme: 1.2 };

export function earthquake(strength: QuakeStrength, seed: number) {
  let state = seed >>> 0;
  function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let bits = Math.imul(state ^ (state >>> 15), state | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
  }
  const axis = (peak: number) => {
    const waves = Array.from({ length: 6 }, (_, i) => ({
      rate: TAU * 2 * (0.5 + 1.5 * (i + 0.2 + 0.6 * random()) / 6),
      phase: TAU * random(),
      weight: 0.6 + 0.4 * random(),
    }));
    const sample = (t: number) => {
      let sum = 0;
      for (const w of waves) sum += w.weight * sin(w.rate * t + w.phase);
      return sum * Math.max(0, Math.min(1, t / 0.6, (QUAKE_SECONDS - t) / 0.6));
    };
    let max = 1e-9;
    for (let i = 0; i <= QUAKE_SECONDS * 240; i++) max = Math.max(max, Math.abs(sample(i / 240)));
    return (t: number) => peak / max * sample(t);
  };
  const x = axis(PGA[strength] * GRAVITY);
  const y = axis(PGA[strength] * GRAVITY * 0.5);
  return (t: number) => ({ x: x(t), y: y(t) });
}
