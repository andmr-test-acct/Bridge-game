import type { Tower } from '../core/level';
import type { Camera } from './camera';

/** Concrete columns in the cached front scenery, behind every bridge member and anchor. */
export function drawGivenTowers(ctx: CanvasRenderingContext2D, camera: Camera, towers: Tower[]): void {
  for (const t of towers) {
    const a = camera.worldToScreen({ x: t.x - t.width / 2, y: t.topY });
    const b = camera.worldToScreen({ x: t.x + t.width / 2, y: t.bottomY });
    ctx.fillStyle = '#a9adb0';
    ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.fillStyle = '#7f888e';
    ctx.fillRect(a.x + (b.x - a.x) * 0.7, a.y, (b.x - a.x) * 0.3, b.y - a.y);
  }
}
