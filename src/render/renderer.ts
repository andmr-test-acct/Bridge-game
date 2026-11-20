// Draws the scene onto a 2D canvas context.
import type { Scene } from '../core/scene';
import type { Camera } from './camera';
import { gridLines } from './grid';

export const COLOURS = {
  sky: '#f3f5f9',
  gridMinor: '#dde3ec',
  gridMajor: '#c3ccd9',
  axis: '#a9b4c4',
  earth: '#9a7b5f',
  earthEdge: '#6f5641',
  grass: '#7aa35a',
};

export function drawScene(ctx: CanvasRenderingContext2D, camera: Camera, scene: Scene, dpr: number): void {
  const { width, height } = camera.viewport;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = COLOURS.sky;
  ctx.fillRect(0, 0, width, height);

  drawGrid(ctx, camera, scene.gridSpacing);

  for (const bank of scene.banks) {
    ctx.beginPath();
    bank.polygon.forEach((v, i) => {
      const s = camera.worldToScreen(v);
      if (i === 0) ctx.moveTo(s.x, s.y);
      else ctx.lineTo(s.x, s.y);
    });
    ctx.closePath();
    ctx.fillStyle = COLOURS.earth;
    ctx.fill();
    ctx.strokeStyle = COLOURS.earthEdge;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Grass on the top edge (the polygon's highest vertices).
    const top = Math.max(...bank.polygon.map((v) => v.y));
    const topPts = bank.polygon.filter((v) => Math.abs(v.y - top) < 1e-9).sort((a, b) => a.x - b.x);
    if (topPts.length >= 2) {
      const a = camera.worldToScreen(topPts[0]);
      const b = camera.worldToScreen(topPts[topPts.length - 1]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = COLOURS.grass;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, camera: Camera, spacing: number): void {
  const { width, height } = camera.viewport;
  const grid = gridLines(camera.visibleBounds(), spacing, camera.zoom);
  ctx.lineWidth = 1;
  for (const line of grid.vertical) {
    const x = Math.round(camera.worldToScreen({ x: line.x, y: 0 }).x) + 0.5;
    ctx.strokeStyle = line.x === 0 ? COLOURS.axis : line.major ? COLOURS.gridMajor : COLOURS.gridMinor;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (const line of grid.horizontal) {
    const y = Math.round(camera.worldToScreen({ x: 0, y: line.y }).y) + 0.5;
    ctx.strokeStyle = line.y === 0 ? COLOURS.axis : line.major ? COLOURS.gridMajor : COLOURS.gridMinor;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}
