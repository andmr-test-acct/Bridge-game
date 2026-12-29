import { insideTower, type Tower } from './towers';
import type { Vec2 } from './geometry';

type Err = (path: string, message: string) => void;
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const point = (p: unknown): p is Vec2 => !!p && finite((p as Vec2).x) && finite((p as Vec2).y);

export function checkTowers(raw: unknown, anchors: unknown, road: unknown, err: Err): Tower[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) { err('towers', 'must be a list'); return []; }
  const ids = new Set<string>();
  const ends = road as { start?: unknown; end?: unknown } | undefined;
  const pins = Array.isArray(anchors) ? anchors.filter(point) : [];
  return raw.filter((t, i): t is Tower => {
    const p = `towers[${i}]`;
    if (!t || typeof t !== 'object') { err(p, 'must be an object'); return false; }
    if (typeof t.id !== 'string' || !t.id || ids.has(t.id)) err(p + '.id', 'must be a unique non-empty string');
    else ids.add(t.id);
    if (!finite(t.width) || t.width < 0.5 || t.width > 2) err(p + '.width', 'must be from 0.5 to 2 m');
    if (!finite(t.x) || !finite(t.bottomY) || !finite(t.topY) || t.bottomY >= t.topY) {
      err(p, 'must have x and bottomY below topY'); return false;
    }
    if ([ends?.start, ends?.end].filter(point).some(e => t.topY <= e.y)) err(p, 'topY must be above the road');
    const contains = (a: Vec2) => Math.abs(a.x - t.x) <= t.width / 2 && a.y >= t.bottomY && a.y <= t.topY;
    if (!pins.some(contains)) err(p, 'has no anchor on it');
    if ([ends?.start, ends?.end].filter(point).some(e => insideTower({ towers: [t] }, e))) err(p, "the road's ends can't be inside a tower");
    return finite(t.width);
  });
}
