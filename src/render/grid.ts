// Grid line generation. Pure: works out which lines to draw for a view.
import type { Bounds } from '../core/geometry';

export interface Grid {
  /** Distance between drawn lines in metres (a multiple of the grid spacing). */
  step: number;
  vertical: { x: number; major: boolean }[];
  horizontal: { y: number; major: boolean }[];
}

const MULTIPLES = [1, 2, 5];

/** Smallest step = spacing × (1, 2, 5, 10, 20, 50 …) that keeps lines at least minPx apart. */
function chooseStep(spacing: number, zoom: number, minPx: number): number {
  for (let scale = 1; scale < 1e9; scale *= 10) {
    for (const m of MULTIPLES) {
      const step = spacing * m * scale;
      if (step * zoom >= minPx) return step;
    }
  }
  return spacing * 1e9;
}

function linesBetween(min: number, max: number, step: number): { v: number; major: boolean }[] {
  const out: { v: number; major: boolean }[] = [];
  const first = Math.ceil(min / step - 1e-9);
  const last = Math.floor(max / step + 1e-9);
  for (let i = first; i <= last; i++) {
    // Round to remove floating-point noise such as 0.30000000000000004.
    const v = Math.round(i * step * 1e9) / 1e9;
    out.push({ v: Object.is(v, -0) ? 0 : v, major: i % 5 === 0 });
  }
  return out;
}

export function gridLines(bounds: Bounds, spacing: number, zoom: number, opts: { minPx?: number } = {}): Grid {
  if (!(spacing > 0)) throw new Error(`gridLines: spacing must be > 0 (got ${spacing})`);
  const step = chooseStep(spacing, zoom, opts.minPx ?? 8);
  return {
    step,
    vertical: linesBetween(bounds.minX, bounds.maxX, step).map(({ v, major }) => ({ x: v, major })),
    horizontal: linesBetween(bounds.minY, bounds.maxY, step).map(({ v, major }) => ({ y: v, major })),
  };
}

// ---- The drawn grid while you build (M14c, AC-M14-24) ----

/** Ink at this alpha for minor lines, and for major ones. */
export const GRID_MINOR_ALPHA = 0.12;
export const GRID_MAJOR_ALPHA = 0.2;
const GRID_STEPS = [0.25, 0.5, 1, 2, 5, 10, 20, 50];

/** The smallest step that's at least the snap size and keeps lines `minPx` apart; major lines on whole metres, or every 5th line from 1 m up. */
export function gridPlan(snap: number, zoom: number, minPx: number): { step: number; minPx: number; majorEvery: number } {
  const step = GRID_STEPS.find((s) => s >= snap - 1e-9 && s * zoom >= minPx) ?? GRID_STEPS[GRID_STEPS.length - 1];
  return { step, minPx, majorEvery: step < 1 ? Math.round(1 / step) : 5 };
}
