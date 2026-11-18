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
