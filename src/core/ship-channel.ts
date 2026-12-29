import type { ShipChannel } from './level';
import type { Bounds, Vec2 } from './geometry';

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function checkShipChannel(raw: unknown, road: unknown, area: unknown, err: (path: string, message: string) => void): void {
  if (raw === undefined) return;
  const bad = (message: string) => err('shipChannel', message);
  const c = raw as Partial<ShipChannel> | null;
  if (!c || !finite(c.minX) || !finite(c.maxX) || !finite(c.topY)) return bad('must have numbers minX, maxX and topY');
  if (c.minX >= c.maxX) bad('minX must be less than maxX');
  const r = road as { start?: Vec2; end?: Vec2 } | undefined;
  if (r?.start && r.end && [r.start.x, r.end.x, r.start.y, r.end.y].every(finite)) {
    if (c.topY >= Math.min(r.start.y, r.end.y)) bad('topY must be below the road');
    if (c.minX < r.start.x || c.maxX > r.end.x) bad('must be over the gap');
  }
  const b = area as Bounds | undefined;
  if (b && b.maxX > c.minX && b.minX < c.maxX && b.minY < c.topY) bad('the build area reaches into the channel');
}
