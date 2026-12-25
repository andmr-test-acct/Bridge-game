// The tag over each pier slot on a level with a riverbed (M16b, AC-M16-09): two lines, "Pier $2,150" ("Buy $2,150" in Build, AC-M23-07) and "1.5 m of water", in a
// box centred on the slot, just below the water line, in one row or staggered in two. Pure geometry: the renderer draws from it,
// the test hook reports it, and the Builder's tap areas (src/ui/pier-taps.ts) use the same boxes. All sizes are CSS px.
import { waterText, type LevelSpec, type PierSlot } from '../core/level';

export const TAG_FONT = '600 11px system-ui, sans-serif';
export const TAG_SIZE = {
  /** Total horizontal padding: 4 px each side. */
  padding: 8,
  lineHeight: 14,
  /** Two lines and a little air. */
  height: 36,
  /** The first row's top edge is this far below the water line. */
  belowLine: 6,
  /** The second row is this much lower than the first. */
  rowPitch: 40,
  /** Neighbouring tags closer than this stagger. */
  minGap: 8,
} as const;

const thousands = (n: number) => n.toLocaleString('en-US');

/** The tag's lines: the price, and on a level with a riverbed the water ("1.5 m of water"). Its box is measured on "Pier", which is as wide as "Buy" or wider. */
export function tagLines(slot: PierSlot, verb = 'Pier'): string[] {
  const price = `${verb} $${thousands(slot.cost)}`;
  return slot.water === undefined ? [price] : [price, `${waterText(slot.water)} m of water`];
}

let measurer: CanvasRenderingContext2D | null | undefined;
const widths = new Map<string, number>();

/** The width of one line of tag text, in the tag font. Measured in a browser; about 6.45 px a character (the pinned font) without one. */
export function tagTextWidth(text: string): number {
  let width = widths.get(text);
  if (width === undefined) {
    if (measurer === undefined) {
      measurer = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
      if (measurer) measurer.font = TAG_FONT;
    }
    width = measurer ? measurer.measureText(text).width : text.length * 6.45;
    widths.set(text, width);
  }
  return width;
}

/** A tag's width: its widest line plus the padding. */
export const tagWidth = (lines: readonly string[]): number => Math.max(...lines.map(tagTextWidth)) + TAG_SIZE.padding;

export interface TagPlace {
  id: string;
  /** 0 = just below the water line, 1 = a row lower. */
  row: 0 | 1;
  w: number;
  h: number;
}

/**
 * Where each slot's tag sits, at `zoom` px per metre: all in the first row, unless any two neighbours (by x) would have less than
 * 8 px between them, and then they alternate from the left, 1st, 3rd, 5th in the first row. Every slot counts, bought or not, so
 * buying a pier never moves another slot's tag. Empty on a level without a riverbed (its tag stays where it was).
 */
export function tagPlaces(level: Pick<LevelSpec, 'pierSlots' | 'riverbed'>, zoom: number): TagPlace[] {
  const slots = (level.pierSlots ?? []).filter((s) => s.water !== undefined);
  if (!level.riverbed || !slots.length) return [];
  const sorted = [...slots].sort((a, b) => a.x - b.x);
  const sizes = sorted.map((s) => tagWidth(tagLines(s)));
  const tight = sorted.some((s, i) => i > 0 && (s.x - sorted[i - 1].x) * zoom - (sizes[i] + sizes[i - 1]) / 2 < TAG_SIZE.minGap);
  const places = sorted.map((s, i): TagPlace => ({ id: s.id, row: tight ? ((i % 2) as 0 | 1) : 0, w: sizes[i], h: TAG_SIZE.height }));
  return (level.pierSlots ?? []).flatMap((s) => places.filter((p) => p.id === s.id));
}

/** A tag's top edge, in px below the water line. */
export const tagTopBelowLine = (row: 0 | 1): number => TAG_SIZE.belowLine + row * TAG_SIZE.rowPitch;
