// The water drawn again over a pier's part below the line (M16b, AC-M16-10): a pier reaches down to the bed, and the water, at 60%,
// lies over it, so its underwater part reads as under water and not as another object. DOM-free apart from the canvas.
import type { LevelSpec } from '../core/level';
import type { Camera } from './camera';
import { sceneryFacts } from './scenery';
import { PIER_WATER_ALPHA } from './structure';

/** Draws the water over `box` (screen px, the pier's column) from the water line down to the bed. Nothing on a level without a riverbed. */
export function drawPierWater(ctx: CanvasRenderingContext2D, camera: Camera, level: LevelSpec, box: { x: number; y: number; w: number; h: number }): void {
  if (!level.riverbed) return;
  const floor = sceneryFacts(level).floor;
  if (!floor.water) return;
  const top = camera.worldToScreen({ x: 0, y: floor.lineY }).y;
  const bottom = camera.worldToScreen({ x: 0, y: floor.y }).y;
  const foot = box.y + box.h + 1;
  if (foot <= top || bottom <= top) return;
  ctx.save();
  ctx.globalAlpha = PIER_WATER_ALPHA;
  // The scenery's own gradient, so the water over the pier is the colour of the water beside it at the same depth.
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, floor.water.surface);
  g.addColorStop(1, floor.water.deep);
  ctx.fillStyle = g;
  ctx.fillRect(box.x - 2, top, box.w + 4, foot - top);
  ctx.restore();
}
