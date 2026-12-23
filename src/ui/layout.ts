// Where every panel goes (M13, AC-M13-01): the top bar, the Force Analysis bar, the left and right rails and the
// bottom band, and the free scene rectangle that is left for the scene. `layoutRects` is DOM-free; the DOM panels
// are placed from it by `applyLayout` (src/ui/layout-dom.ts).

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RegionId = 'top-bar' | 'analysis-bar' | 'left-rail' | 'right-rail' | 'bottom-band';
export const REGION_IDS: readonly RegionId[] = ['top-bar', 'analysis-bar', 'left-rail', 'right-rail', 'bottom-band'];

export interface OpenState {
  /** The top bar's natural height (px); clamped to its largest. */
  topBarHeight: number;
  /** The Force Analysis bar's natural height, or 0 while it's closed. */
  analysisBarHeight: number;
  leftRail: 'closed' | 'open' | 'collapsed';
  rightRail: boolean;
  /** The bottom band's natural height, or 0 while nothing is in it. */
  bandHeight: number;
}

export interface Layout {
  regions: { id: RegionId; rect: Rect; open: boolean }[];
  freeRect: Rect;
}

export interface Sizes {
  topBar: number;
  analysisBar: number;
  leftRail: number;
  rightRail: number;
  band: number;
}

/** The collapsed left rail's tab width (px). */
export const RAIL_TAB = 44;

/** Laptop sizes from 1200 px wide, iPad sizes below (decision 9). The top bar is 84 px with 32 px rows and 104 with 44 px ones
 *  (M20a, AC-M20-19); under 1000 px wide its rows wrap and it grows. */
export function sizesFor(viewport: { width: number; height: number }): Sizes {
  return viewport.width >= 1200
    ? { topBar: 104, analysisBar: 72, leftRail: 300, rightRail: 340, band: 200 }
    : { topBar: viewport.width < 1000 ? Infinity : 104, analysisBar: 72, leftRail: 260, rightRail: 300, band: 180 };
}

export function layoutRects(viewport: { width: number; height: number }, open: OpenState): Layout {
  const s = sizesFor(viewport);
  const { width: W, height: H } = viewport;
  const topH = Math.min(s.topBar, Math.max(0, open.topBarHeight));
  const anaH = open.analysisBarHeight > 0 ? Math.min(s.analysisBar, open.analysisBarHeight) : 0;
  const top = topH + anaH;
  const leftW = open.leftRail === 'closed' ? 0 : open.leftRail === 'collapsed' ? RAIL_TAB : s.leftRail;
  const rightW = open.rightRail ? s.rightRail : 0;
  const bandH = open.bandHeight > 0 ? Math.min(s.band, open.bandHeight) : 0;
  const midW = Math.max(0, W - leftW - rightW);
  const railH = Math.max(0, H - top);
  const regions: Layout['regions'] = [
    { id: 'top-bar', rect: { x: 0, y: 0, width: W, height: topH }, open: true },
    { id: 'analysis-bar', rect: { x: 0, y: topH, width: W, height: anaH }, open: anaH > 0 },
    { id: 'left-rail', rect: { x: 0, y: top, width: leftW, height: railH }, open: leftW > 0 },
    { id: 'right-rail', rect: { x: W - rightW, y: top, width: rightW, height: railH }, open: rightW > 0 },
    { id: 'bottom-band', rect: { x: leftW, y: H - bandH, width: midW, height: bandH }, open: bandH > 0 },
  ];
  return { regions, freeRect: { x: leftW, y: top, width: midW, height: Math.max(0, H - top - bandH) } };
}
