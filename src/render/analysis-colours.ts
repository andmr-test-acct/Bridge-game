// Force Analysis colours (AC-M4-12, AC-M4-21): tension blue, compression red,
// slack grey. Colour gets darker as utilisation rises. Shades are scaled to the
// most-used member in view (`maxUtilisation`), so a lightly loaded bridge still
// shows clear contrast; members above 100% use an even darker "overloaded" range.
import type { MemberState } from '../physics/static/solver';

export const SLACK_COLOUR = '#9e9e9e';

type RGB = [number, number, number];
const RAMPS: Record<'tension' | 'compression', { from: RGB; to: RGB; over: RGB }> = {
  tension: { from: [189, 215, 238], to: [8, 69, 148], over: [3, 25, 70] },
  compression: { from: [252, 187, 161], to: [165, 15, 21], over: [80, 0, 5] },
};

const hex = (c: RGB) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

export function analysisColour(state: MemberState, utilisation: number, maxUtilisation = 1): string {
  if (state === 'slack') return SLACK_COLOUR;
  const ramp = RAMPS[state];
  const u = Number.isFinite(utilisation) ? Math.max(0, utilisation) : utilisation > 0 ? Infinity : 0;
  if (u > 1) {
    // Beyond capacity: continue towards the "over" colour, reaching it at 150%.
    const t = Math.min(1, (u - 1) / 0.5);
    return hex(ramp.to.map((v, i) => v + (ramp.over[i] - v) * t) as RGB);
  }
  // Scale to the darkest member in view (never beyond 100%), with a square-root
  // ramp so small differences at low loads are still visible.
  const scale = Math.min(1, Math.max(maxUtilisation, 1e-9));
  const t = Math.sqrt(Math.min(1, u / scale));
  return hex(ramp.from.map((v, i) => v + (ramp.to[i] - v) * t) as RGB);
}
