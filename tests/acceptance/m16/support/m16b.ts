// Helpers for M16b's logic tests (docs/acceptance/M16-pier-placement.md, "M16b: what you see and touch"). In this folder, not
// tests/support/, because the type check skips it until the build exists. Node only.
// The cameras are the zooms the app's default framing gave in Chromium at 1024 x 768 and 1280 x 800 (measured 2026-12-16 on the
// M16a build; the browser tests read the real ones). Here they only make a realistic spacing between slots.
import { MOODS, moodOf } from '../../../../src/core/moods';
import type { LevelSpec } from '../../../../src/core/level';
import { riverbedYAt } from '../../../../src/core/level';
import { Game } from '../../../../src/game';
import { LEVELS } from '../../../../src/levels';
import { Camera } from '../../../../src/render/camera';
import { floorOf } from '../../../../src/render/scenery';
import { drawnStructure } from '../../../../src/render/structure';
import type { DrawnPierM16 } from '../../../support/hook-m16';
import { byId } from '../../../support/level-ids';

export type RiverId = 'river-crossing' | 'heavy-river';
export const river = (id: RiverId): LevelSpec => byId(LEVELS, id) as LevelSpec;
export const gameOn = (id: RiverId): Game => new Game(river(id));

/** Measured default zooms (px per metre): River crossing 31.7 (iPad) and 40.8 (laptop); Heavy river 25.8 and 33.1. */
export const ZOOMS = { 'river-crossing': { ipad: 31.7155, laptop: 40.7531 }, 'heavy-river': { ipad: 25.7544, laptop: 33.1293 } } as const;

/** A camera whose road is at screen y = 436 and whose view is 1024 x 768 (iPad) or 1280 x 800 (laptop). */
export function cameraFor(id: RiverId, view: 'ipad' | 'laptop', zoom: number = ZOOMS[id][view]): Camera {
  const viewport = view === 'ipad' ? { width: 1024, height: 768 } : { width: 1280, height: 800 };
  const l = river(id);
  return new Camera({ center: { x: (l.buildArea.minX + l.buildArea.maxX) / 2, y: 2 }, zoom, viewport });
}

export const piersOf = (game: Game, camera: Camera): DrawnPierM16[] => drawnStructure(game, camera).piers as unknown as DrawnPierM16[];
export const lineScreenY = (level: LevelSpec, camera: Camera): number => camera.worldToScreen({ x: 0, y: floorOf(level, MOODS[moodOf(level).id]).lineY }).y;
export const bedAt = (level: LevelSpec, x: number): number => riverbedYAt(level.riverbed!.points, x);
