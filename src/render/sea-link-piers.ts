import type { LevelSpec } from '../core/level';
import type { Camera } from './camera';
import { drawGivenTowers } from './given-towers';
import type { SceneFloor } from './scenery';

// Drawing only, not towers that restrict building. A column stands under anchors that would otherwise seem to float.
// Found by where those anchors are, not by the level's id, so that a Sandbox copy of the bridge has them too (B-093).

// The Sea Link's two piers. Their feet meet the middle tower's visible foot.
const PIERS = [4, 24].map(x => ({ id: `pier-${x}`, x, width: 0.5, topY: -1.5, bottomY: -6 }));
// The Golden Gate's pylon, down to the ground under the fort arch. In Discover its own drawing shows it.
const PYLON = [{ id: 'pylon', x: 34, width: 0.5, topY: 0, bottomY: -3 }];

const has = (level: LevelSpec, ...at: [number, number][]) => at.every(([x, y]) => level.anchors.some(a => a.x === x && a.y === y));

export function drawDiscoverPiers(ctx: CanvasRenderingContext2D, camera: Camera, level: LevelSpec, floor: SceneFloor): void {
  if (level.id !== 'discover-golden-gate' && has(level, [34, 0], [34, -3], [40, -3])) drawGivenTowers(ctx, camera, PYLON, floor);
  if (!has(level, [4, -1.5], [24, -1.5], [14, 0])) return;
  drawGivenTowers(ctx, camera, PIERS, floor);
  ctx.fillStyle = '#d8b1b8';
  for (const { x } of PIERS) {
    const p = camera.worldToScreen({ x: x - 0.4, y: -6 });
    ctx.fillRect(p.x, p.y, camera.zoom * 0.8, 1);
  }
}
