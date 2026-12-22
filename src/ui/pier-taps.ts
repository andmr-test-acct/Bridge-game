// Where a press buys or sells a pier, or selects a bought one (M16b, AC-M16-11). World units, y up, no DOM: the Builder asks it,
// and the test hook reports the same areas in screen px.
//
// With the Build tool a press inside the build area never touches a pier (it starts a member, as anywhere else there). Below the
// build area a slot's tap area is its column, from the build area's bottom to the bed, x ± a half-width that is at least 22 px wide
// each side, and its tag (below the water line). A column wins over a neighbour's tag, so no point is in two slots' areas.
import type { Vec2 } from '../core/geometry';
import type { LevelSpec, PierSlot } from '../core/level';
import { tagPlaces, tagTopBelowLine } from '../render/pier-tags';

export interface WorldRect {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}
export interface PierTapArea {
  id: string;
  rects: WorldRect[];
}

/** A touch target's half-width: 22 px, which is 44 px across. */
export const TAP_HALF_PX = 22;
/** Inside the build area a pier's column is this far either side of its axis (AC-M9-24). */
export const COLUMN_HALF_M = 0.5;
/** The half-width never reaches further than this share of the way to the nearest other slot. */
const TAP_CAP = 0.45;

type Slots = Pick<LevelSpec, 'pierSlots' | 'buildArea' | 'riverbed'>;

/** max(0.5 m, 22 px), at most 0.45 × the distance to the nearest other slot. */
export function tapHalfWidth(level: Slots, slot: PierSlot, pxToWorld: number): number {
  let half = Math.max(COLUMN_HALF_M, TAP_HALF_PX * pxToWorld);
  for (const other of level.pierSlots ?? []) if (other.id !== slot.id) half = Math.min(half, TAP_CAP * Math.hypot(other.x - slot.x, other.y - slot.y));
  return half;
}

/**
 * A slot's column, below the build area. A second-row tag's own column that is under 44 px tall reaches down past its tag
 * (M18b3, AC-M18-53), because the neighbouring columns cut that tag back to a sliver; the bought pier keeps the same area to be selected.
 */
function slotColumn(level: Slots, slot: PierSlot, lineY: number | null, pxToWorld: number): WorldRect | null {
  const c = columnBelow(level, slot, pxToWorld);
  const place = lineY === null ? undefined : tagPlaces(level, 1 / pxToWorld).find((p) => p.id === slot.id);
  if (!place || lineY === null || place.row !== 1 || (c && (c.maxY - c.minY) / pxToWorld >= 44)) return c;
  const minY = lineY - (tagTopBelowLine(1) + place.h) * pxToWorld;
  const half = tapHalfWidth(level, slot, pxToWorld);
  return c ? { ...c, minY: Math.min(c.minY, minY) } : { minX: slot.x - half, maxX: slot.x + half, minY, maxY: Math.min(slot.y, level.buildArea.minY) };
}

/** The part of a slot's column below the build area, or null when the slot's bed isn't below it. */
function columnBelow(level: Slots, slot: PierSlot, pxToWorld: number): WorldRect | null {
  const top = Math.min(slot.y, level.buildArea.minY);
  if (!(slot.bottomY < top)) return null;
  const half = tapHalfWidth(level, slot, pxToWorld);
  return { minX: slot.x - half, maxX: slot.x + half, minY: slot.bottomY, maxY: top };
}

const overlaps = (a: WorldRect, b: WorldRect) => a.minX < b.maxX && b.minX < a.maxX && a.minY < b.maxY && b.minY < a.maxY;

/** `r` cut back to the left and right of `c`, where they overlap (a tag keeps its whole height: a thin strip of it is lost at worst). */
const without = (r: WorldRect, c: WorldRect): WorldRect[] =>
  overlaps(r, c) ? [{ ...r, maxX: c.minX }, { ...r, minX: c.maxX }].filter((q) => q.minX < q.maxX) : [r];

/**
 * Every slot's Build-tool tap areas, with `pxToWorld` metres per px and `lineY` the water line's height (the tags hang from it).
 * The column is first; the tag (unless the pier is bought), cut back wherever another slot's column (or an earlier slot's tag) is.
 */
export function pierTapAreas(level: Slots, lineY: number | null, pxToWorld: number, bought: (id: string) => boolean = () => false): PierTapArea[] {
  const slots = level.pierSlots ?? [];
  const places = lineY === null ? [] : tagPlaces(level, 1 / pxToWorld);
  const columns = new Map(slots.map((s) => [s.id, slotColumn(level, s, lineY, pxToWorld)]));
  const taken: { id: string; rects: WorldRect[] }[] = [];
  return slots.map((slot) => {
    const rects: WorldRect[] = [];
    const column = columns.get(slot.id);
    if (column) rects.push(column);
    const place = bought(slot.id) ? undefined : places.find((p) => p.id === slot.id); // a bought pier has no tag
    if (place && lineY !== null) {
      const top = lineY - tagTopBelowLine(place.row) * pxToWorld;
      let pieces: WorldRect[] = [{ minX: slot.x - (place.w / 2) * pxToWorld, maxX: slot.x + (place.w / 2) * pxToWorld, minY: top - place.h * pxToWorld, maxY: top }];
      for (const [id, c] of columns) if (id !== slot.id && c) pieces = pieces.flatMap((r) => without(r, c));
      for (const t of taken) for (const r of t.rects) pieces = pieces.flatMap((q) => without(q, r));
      rects.push(...pieces);
    }
    taken.push({ id: slot.id, rects });
    return { id: slot.id, rects };
  });
}

const inside = (p: Vec2, r: WorldRect) => p.x >= r.minX && p.x <= r.maxX && p.y >= r.minY && p.y <= r.maxY;

/** The slot whose tap area holds the press, or null. Only below the build area: a press at or above its bottom edge isn't a pier press. */
export function pierTapAt(level: Slots, lineY: number | null, p: Vec2, pxToWorld: number, bought?: (id: string) => boolean): string | null {
  if (!(p.y < level.buildArea.minY)) return null;
  return pierTapAreas(level, lineY, pxToWorld, bought).find((a) => a.rects.some((r) => inside(p, r)))?.id ?? null;
}

/**
 * The bought pier a Select-tool press is on: anywhere in its column, x ± 0.5 m from its top to the bed, and below the build area
 * in its wider area (the column's, not the tag's: a bought pier has no tag).
 */
export function pierSelectAt(level: Slots, bought: (id: string) => boolean, p: Vec2, pxToWorld: number, lineY: number | null = null): string | null {
  for (const slot of level.pierSlots ?? []) {
    if (!bought(slot.id)) continue;
    if (p.y < level.buildArea.minY) {
      const c = slotColumn(level, slot, lineY, pxToWorld);
      if (c && inside(p, c)) return slot.id;
    } else if (Math.abs(p.x - slot.x) <= COLUMN_HALF_M && p.y >= slot.bottomY && p.y <= slot.y) return slot.id;
  }
  return null;
}
