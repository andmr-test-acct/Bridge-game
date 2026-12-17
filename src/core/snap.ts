// Snapping a world point to existing joints/anchors or to the grid.
import type { Vec2 } from './geometry';
import { hypot } from './trig';

export interface SnapTarget extends Vec2 {
  id: string;
  anchor: boolean;
}

export interface SnapResult {
  point: Vec2;
  /** The joint or anchor the point snapped to, if any. */
  target: SnapTarget | null;
}

/** Round away floating-point noise and normalise -0 to 0. */
export function clean(n: number): number {
  const r = Math.round(n * 1e9) / 1e9;
  return r === 0 ? 0 : r;
}

export function snapToGrid(p: Vec2, grid: number): Vec2 {
  return { x: clean(Math.round(p.x / grid) * grid), y: clean(Math.round(p.y / grid) * grid) };
}

/** Nearest target within `radius` (world units) wins; otherwise the nearest grid point. */
export function snapPoint(p: Vec2, grid: number, targets: readonly SnapTarget[], radius: number): SnapResult {
  let best: SnapTarget | null = null;
  let bestDist = radius;
  for (const t of targets) {
    const d = hypot(t.x - p.x, t.y - p.y);
    if (d <= bestDist) {
      best = t;
      bestDist = d;
    }
  }
  if (best) return { point: { x: best.x, y: best.y }, target: best };
  const g = snapToGrid(p, grid);
  const onTarget = targets.find((t) => Math.abs(t.x - g.x) < 1e-9 && Math.abs(t.y - g.y) < 1e-9) ?? null;
  return { point: g, target: onTarget };
}
