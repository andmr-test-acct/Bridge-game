// M16b part of the test-hook contract (docs/acceptance/M16-pier-placement.md, Conventions "Test hook (M16b)").
// Kept apart from hook.ts and hook-m14.ts until the build merges it in. Types only, plus typed accessors; no production imports.
//
// What the build provides (all positions are CSS px on the main canvas, from camera.worldToScreen):
//   src/render/structure.ts   drawnStructure(game, camera).piers[i] (DrawnPier, tests/support/hook-m14.ts) gains
//                               depthTag  "1.5 m of water" on an unbought slot of a level with a riverbed; null for a bought pier and on a level without one
//                               tagBox    the tag's rectangle (null for a bought pier), tag = depthTag's box too (the two lines are one tag)
//                               box       the pier's column, from its top (slot.y) down to the bed (slot.bottomY), x ± 0.5 m, bought or not
//                               water     { y, alpha }: the water drawn again over the part below the line; y = the water line's screen y, alpha 0.6
//                                         (on a level with a riverbed; null otherwise)
//   src/testing/test-hook.ts  getPierTapAreas(): PierTapArea[]: the Build tool's tap areas at the current camera
//   scenery (the hook's getScenery().floor): `bedFacets`, present only on a level with a riverbed (as `riverbed` is): one entry per
//     stretch of the line, left to right, { x0, x1 (metres), colour '#rrggbb' } (the criteria leave the hook for the facets open;
//     this is the writer's choice, listed in the report).
//
// Meanings the tests fix (the criteria leave them open):
//   - The tag is one box holding both lines ("Pier $2,150" and "1.5 m of water"); `tag` stays the first line as in M14a.
//   - Row 1 tags have their top edge 6 px below the water line's screen y; row 2 tags 40 px lower than that.
//   - A tap area rectangle is { x, y, w, h } in screen px, y down. The tag's rectangle is reported cut back (no point in two slots' areas).
import type { Page } from '@playwright/test';
import type { Vec2 } from './hook';
import type { DrawnPier } from './hook-m14';

export interface PxBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DrawnPierM16 extends DrawnPier {
  depthTag: string | null;
  tagBox: PxBox | null;
  box: PxBox;
  water: { y: number; alpha: number } | null;
}

export interface PierTapArea {
  id: string;
  rects: PxBox[];
}

export interface BedFacet {
  x0: number;
  x1: number;
  colour: string;
}

export interface PierTapHook {
  getPierTapAreas(): PierTapArea[];
  getDrawnStructure(): { piers: DrawnPierM16[] };
}

export const drawnPiers = (page: Page): Promise<DrawnPierM16[]> =>
  page.evaluate(() => (window.__bridgeTest as unknown as PierTapHook).getDrawnStructure().piers);

export const pierTapAreas = (page: Page): Promise<PierTapArea[]> => page.evaluate(() => (window.__bridgeTest as unknown as PierTapHook).getPierTapAreas());

/** The screen point of a world point, through the hook. */
export const toScreenPoint = (page: Page, p: Vec2): Promise<Vec2> => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);

export const boxesOverlap = (a: PxBox, b: PxBox, eps = 0): boolean => a.x + a.w > b.x + eps && b.x + b.w > a.x + eps && a.y + a.h > b.y + eps && b.y + b.h > a.y + eps;
