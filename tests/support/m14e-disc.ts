// M14e2 helper, pure maths with no app imports (so browser specs can use it): the gap between a disc and a rectangle (CSS px).
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The distance from the disc's edge to the rectangle (0 when they overlap): the centre's distance to the rectangle, less the radius. */
export function discGap(at: { x: number; y: number }, radius: number, r: Box): number {
  const dx = Math.max(r.x - at.x, 0, at.x - (r.x + r.width));
  const dy = Math.max(r.y - at.y, 0, at.y - (r.y + r.height));
  return Math.max(0, Math.hypot(dx, dy) - radius);
}

/** Whether the whole disc is inside the rectangle (tolerance in px). */
export const discInside = (at: { x: number; y: number }, radius: number, r: Box, tol = 0.5): boolean =>
  at.x - radius >= r.x - tol && at.x + radius <= r.x + r.width + tol && at.y - radius >= r.y - tol && at.y + radius <= r.y + r.height + tol;
