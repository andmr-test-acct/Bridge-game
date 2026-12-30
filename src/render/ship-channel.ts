import type { ShipChannel } from '../core/level';
import type { Camera } from './camera';
import type { SceneFloor } from './scenery';

/** A marked clearance lane and a small ship silhouette, drawn in the cached front layer. */
export function drawShipChannel(ctx: CanvasRenderingContext2D, camera: Camera, c: ShipChannel, floor: SceneFloor): void {
  const a = camera.worldToScreen({ x: c.minX, y: c.topY });
  const b = camera.worldToScreen({ x: c.maxX, y: floor.lineY });
  const w = b.x - a.x;
  const h = b.y - a.y;
  if (w <= 0 || h <= 0) return;
  ctx.save();
  ctx.fillStyle = '#78b9d32b';
  ctx.fillRect(a.x, a.y, w, h);
  ctx.strokeStyle = '#40788c';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(a.x, a.y, w, h);
  ctx.setLineDash([]);
  const x = a.x + w / 2, y = b.y;
  const unit = Math.min(w / 10, h / 3);
  ctx.strokeStyle = '#365969';
  ctx.fillStyle = '#dbe8e8';
  ctx.beginPath();
  ctx.moveTo(x - 2.6 * unit, y - 0.5 * unit);
  ctx.lineTo(x + 2.6 * unit, y - 0.5 * unit);
  ctx.lineTo(x + 1.8 * unit, y + 0.15 * unit);
  ctx.lineTo(x - 1.8 * unit, y + 0.15 * unit);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillRect(x - unit, y - 1.3 * unit, 1.5 * unit, 0.8 * unit);
  ctx.strokeRect(x - unit, y - 1.3 * unit, 1.5 * unit, 0.8 * unit);
  ctx.restore();
}
