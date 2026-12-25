// Where the label of the piece you're placing goes (M23, AC-M23-56): it covers neither end of the piece. DOM.
import type { Vec2 } from '../core/geometry';

/** Screen pixels. */
export interface LabelArea {
  x: number;
  y: number;
  right: number;
  bottom: number;
}

const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(v, max));

/**
 * The top left corner for a label of this size: beside `at`, above and to the left of a finger (AC-M12-02), else the first place in the
 * area that covers neither end.
 */
export function besidePiece(w: number, h: number, at: Vec2, from: Vec2, touch: boolean, area: LabelArea): Vec2 {
  const gap = touch ? 24 : 14;
  const [left, right, above, below] = [at.x - gap - w, at.x + gap, at.y - gap - h, at.y + gap];
  const corners = touch ? [[left, above], [right, above], [left, below], [right, below]] : [[right, below], [left, below], [right, above], [left, above]];
  // Past the piece's ends, if no corner will do.
  const [cx, cy] = [clamp(at.x - w / 2, area.x, area.right - w), clamp(at.y - h / 2, area.y, area.bottom - h)];
  const past = [
    [Math.min(at.x, from.x) - gap - w, cy],
    [Math.max(at.x, from.x) + gap, cy],
    [cx, Math.min(at.y, from.y) - gap - h],
    [cx, Math.max(at.y, from.y) + gap],
  ];
  const fits = ([x, y]: number[]) =>
    x! >= area.x && y! >= area.y && x! + w <= area.right && y! + h <= area.bottom && [at, from].every((p) => p.x < x! - 8 || p.x > x! + w + 8 || p.y < y! - 8 || p.y > y! + h + 8);
  const [x, y] = [...corners, ...past].find(fits) ?? corners[0]!;
  return { x: x!, y: y! };
}

/** Move the label there. It must be showing, so that it has a size. */
export function placeLabel(label: HTMLElement, at: Vec2, from: Vec2, touch: boolean, area: LabelArea): void {
  const { x, y } = besidePiece(label.offsetWidth, label.offsetHeight, at, from, touch, area);
  label.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
