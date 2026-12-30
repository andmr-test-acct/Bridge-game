import type { Camera } from './camera';
import { drawGivenTowers } from './given-towers';
import type { SceneFloor } from './scenery';

// Drawing only, not towers that restrict building. The feet meet at the middle tower's visible foot.
const PIERS = [4, 24].map(x => ({ id: `pier-${x}`, x, width: 0.5, topY: -1.5, bottomY: -6 }));

export function drawSeaLinkPiers(ctx: CanvasRenderingContext2D, camera: Camera, floor: SceneFloor): void {
  drawGivenTowers(ctx, camera, PIERS, floor);
  ctx.fillStyle = '#d8b1b8';
  for (const { x } of PIERS) {
    const p = camera.worldToScreen({ x: x - 0.4, y: -6 });
    ctx.fillRect(p.x, p.y, camera.zoom * 0.8, 1);
  }
}
