import { hypot } from '../../core/trig';
// Terrain contact for Test mode (AC-M5-25): the rock that bridge joints and
// falling vehicles can't pass through. Polygons in world metres. DOM-free.

export interface Point {
  x: number;
  y: number;
}

/** How to leave the rock from a point inside it: move `depth` along (nx, ny). */
export interface Penetration {
  depth: number;
  nx: number;
  ny: number;
}

/** Points closer to the surface than this count as on it, not inside. */
const SURFACE = 1e-9;

export class Terrain {
  private readonly polys: { pts: Point[]; minX: number; maxX: number; minY: number; maxY: number }[];

  constructor(polygons: readonly (readonly Point[])[]) {
    this.polys = polygons
      .filter((p) => p.length >= 3)
      .map((p) => ({
        pts: p.map((q) => ({ x: q.x, y: q.y })),
        minX: Math.min(...p.map((q) => q.x)),
        maxX: Math.max(...p.map((q) => q.x)),
        minY: Math.min(...p.map((q) => q.y)),
        maxY: Math.max(...p.map((q) => q.y)),
      }));
  }

  get empty(): boolean {
    return this.polys.length === 0;
  }

  /** Every corner of the rock (for contacts with a vehicle's body). */
  corners(): Point[] {
    return this.polys.flatMap((p) => p.pts);
  }

  /** The shortest way out if (x, y) is inside the rock, else null. */
  penetration(x: number, y: number): Penetration | null {
    let best: Penetration | null = null;
    for (const poly of this.polys) {
      if (x <= poly.minX || x >= poly.maxX || y <= poly.minY || y >= poly.maxY) continue;
      const pts = poly.pts;
      let inside = false;
      let nearest = Infinity;
      let px = 0;
      let py = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j];
        const b = pts[i];
        if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len2 = dx * dx + dy * dy;
        const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len2)) : 0;
        const qx = a.x + t * dx;
        const qy = a.y + t * dy;
        const d = hypot(x - qx, y - qy);
        if (d < nearest) {
          nearest = d;
          px = qx;
          py = qy;
        }
      }
      if (!inside || nearest <= SURFACE) continue;
      if (!best || nearest > best.depth) best = { depth: nearest, nx: (px - x) / nearest, ny: (py - y) / nearest };
    }
    return best;
  }
}
