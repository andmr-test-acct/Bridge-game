// M14e2 logic helper: the 40 framings of AC-M14-38 and AC-M14-40 (ten levels, the laptop's and the iPad's sizes, the left rail open and
// collapsed), worked out DOM-free with the app's own `layoutRects`, `sceneOfInterest` and `frameScene` (no rule is copied here: this only
// puts the app's functions together the way the criteria say). `frameScene`'s fourth argument is M14e2's (AC-M14-38), so it's called through a
// typed alias: this file compiles before and after the build.
import type { Bounds } from '../../src/core/geometry';
import type { LoadedLevel } from '../../src/core/level';
import { LEVELS } from '../../src/levels';
import { Camera, frameScene, type ScreenRect } from '../../src/render/camera';
import { sceneOfInterest } from '../../src/render/scene-of-interest';
import { layoutRects } from '../../src/ui/layout';

// Revised 2026-12-09 (flag cloth in metres, AC-M14-38): the room right of the pole depends on the zoom, so `frameScene`'s options are
// { clearRightOfX, clearPx = 30, clearM = 0, gapPx = 0 }: room(zoom) = max(clearPx, clearM x zoom + gapPx). The app passes
// the criteria's numbers (constants in ./m14e-flag); the tests do the same through `flagOpts` below. `flagRoom` is the rule as the criteria state it (room = max(30,
// flagClothPx(zoom).width + 6)), written from the constants, so the tests check the camera against the criterion and not against frameScene.
export interface FrameOpts {
  clearRightOfX?: number;
  clearPx?: number;
  clearM?: number;
  gapPx?: number;
}
/** The options the app gives frameScene for a goal flag at world x `goalX` (AC-M14-38). */
export const flagOpts = (goalX: number): FrameOpts => ({ clearRightOfX: goalX, clearPx: FLOOR_PX, clearM: CLOTH_M, gapPx: GAP_PX });
import { CLOTH_M, FLOOR_PX, GAP_PX } from './m14e-flag';
export { flagRoom } from './m14e-flag'; // the room right of the pole the criterion asks for at a zoom: max(30, cloth width + 6)
export const frame = frameScene as unknown as (camera: Camera, scene: Bounds, free: ScreenRect, opts?: FrameOpts) => ScreenRect;

/** The sizes of AC-M14-34 and 38: the top bar's height there (laptop 83.8, iPad 104). */
export const SIZES = [
  { name: 'laptop', viewport: { width: 1280, height: 800 }, topBar: 83.8 },
  { name: 'iPad', viewport: { width: 1024, height: 768 }, topBar: 104 },
] as const;
export const RAILS = ['open', 'collapsed'] as const;

export interface Framing {
  where: string;
  level: LoadedLevel;
  viewport: { width: number; height: number };
  rail: (typeof RAILS)[number];
  free: ScreenRect;
  scene: Bounds;
  /** The camera as `frameScene` leaves it with `flagOpts(goal x)`. */
  camera: Camera;
  /** The camera as `frameScene` leaves it without the option. */
  plain: Camera;
  /** The goal flag pole's screen x with each camera. */
  poleX: number;
  plainPoleX: number;
  /** The level's build area on screen with `camera`. */
  buildArea: ScreenRect;
}

export const freeRectOf = (viewport: { width: number; height: number }, topBar: number, rail: (typeof RAILS)[number]): ScreenRect =>
  layoutRects(viewport, { topBarHeight: topBar, analysisBarHeight: 0, leftRail: rail, rightRail: false, bandHeight: 0 }).freeRect;

export function framings(opts: (level: LoadedLevel) => FrameOpts = (l) => flagOpts(l.goal.x)): Framing[] {
  const out: Framing[] = [];
  for (const size of SIZES) {
    for (const rail of RAILS) {
      const free = freeRectOf(size.viewport, size.topBar, rail);
      for (const level of LEVELS) {
        const scene = sceneOfInterest(level);
        const fresh = () => new Camera({ minZoom: 5, maxZoom: 400, viewport: size.viewport });
        const camera = fresh();
        frame(camera, scene, free, opts(level));
        const plain = fresh();
        frame(plain, scene, free);
        const b = level.buildArea;
        const a = camera.worldToScreen({ x: b.minX, y: b.maxY });
        const c = camera.worldToScreen({ x: b.maxX, y: b.minY });
        out.push({
          where: `${level.id}, ${size.name}, rail ${rail}`,
          level,
          viewport: size.viewport,
          rail,
          free,
          scene,
          camera,
          plain,
          poleX: camera.worldToScreen({ x: level.goal.x, y: 0 }).x,
          plainPoleX: plain.worldToScreen({ x: level.goal.x, y: 0 }).x,
          buildArea: { x: a.x, y: a.y, width: c.x - a.x, height: c.y - a.y },
        });
      }
    }
  }
  return out;
}

export { discGap } from './m14e-disc';
