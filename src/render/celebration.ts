// The celebration for something earned (AC-M23-26), and in the Sandbox for a bridge that holds at Extreme (AC-S4-07, paper only): paper
// confetti and small things of what you've earned, falling once down the whole scene. What falls is worked out from the time, with no DOM; src/ui/celebration.ts runs it.
import { MATERIALS, type MaterialId } from '../core/materials';
import { CONFETTI_COLOURS, seeded } from './effects';

/** All of it is over by then. */
export const RAIN_SECONDS = 2.5;
/** The last piece starts to fall at this time; each takes the rest. */
const STARTS = 0.9;
const PIECES = 96;
/** No piece reaches further than this from its middle (px). */
export const REACH = 20;

/** Outlines round (0, 0), in px. */
const SHAPES = {
  paper: 'M-6-3.5H6V3.5H-6z',
  beam: 'M-14-8H14V-4H3V4H14V8H-14V4H-3V-4H-14z',
  bolt: 'M-7-9H7V-2H3V10H-3V-2H-7z',
  loop: 'M0-11A11 11 0 1 0 .1-11zM0-6A6 6 0 1 1-.1-6z',
  hat: 'M-14 8Q-15 4-10 4C-10-13 10-13 10 4Q15 4 14 8z',
  ribbon: 'M-5-11H5V11L0 6-5 11z',
};
const BADGE = { hat: '#f5a623', ribbon: '#5a2d82' };
export type Shape = keyof typeof SHAPES;

export interface Falling {
  shape: Shape;
  colour: string;
  x: number;
  y: number;
  /** Radians. */
  turn: number;
}

/** What falls: `paper` is only the confetti. */
export type Rain = 'badge' | 'paper' | MaterialId;

/** What's on a scene `w` by `h` px, this long after it began. */
export function rain(what: Rain, seconds: number, w: number, h: number): Falling[] {
  const own: Shape[] = what === 'badge' ? ['hat', 'ribbon'] : what === 'cable' ? ['loop'] : what === 'paper' ? ['paper'] : ['beam', 'bolt'];
  const rnd = seeded(1);
  return Array.from({ length: PIECES }, (_, i): Falling => {
    const shape = i % 3 ? 'paper' : own[i % own.length];
    const colour = i % 3 || what === 'paper' ? CONFETTI_COLOURS[i % 6] : what === 'badge' ? BADGE[shape as 'hat'] : MATERIALS[what].colour;
    const fallen = (seconds - STARTS * rnd()) / (RAIN_SECONDS - STARTS);
    const x = REACH + rnd() * (w - 2 * REACH);
    return { shape, colour, x, y: (h + 2 * REACH) * fallen - REACH, turn: rnd() * 6.28 + (rnd() * 8 - 4) * fallen };
  }).filter((p) => p.y > -REACH && p.y < h + REACH);
}

export function drawRain(ctx: CanvasRenderingContext2D, pieces: readonly Falling[], dpr: number): void {
  ctx.strokeStyle = '#1e1b2e';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  for (const { shape, colour, x, y, turn } of pieces) {
    ctx.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr);
    ctx.rotate(turn);
    const outline = new Path2D(SHAPES[shape]);
    ctx.fillStyle = colour;
    ctx.fill(outline);
    ctx.stroke(outline);
  }
}
