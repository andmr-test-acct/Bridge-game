// The Stone arch walkthrough's pictures (M27, AC-M27-04), drawn on the demo card's canvas over level 1's gap: today's Stone picture, a road
// being laid, and the grid at each of its sizes. The last two go round; with Reduce Motion they're still. DOM.
import { firstAt, PART, type DemoFrame } from '../learning/demo';
import { MATERIALS } from '../core/materials';
import type { Camera } from '../render/camera';
import { GRID_SIZES } from './builder';

const INK = '#1e1b2e';
const GRAPE = '#5a2d82';
/** Seconds on each grid size. */
const EACH = 1.6;

/** What's built under the step's picture: the road is laid over and over on step 2, and stays laid on step 3. */
export function stoneFrame(page: number, seconds: number, still: boolean): DemoFrame {
  return firstAt(page === 1 && !still ? Math.min(seconds % PART, PART - 0.01) : page ? PART - 0.01 : 0);
}

/** Today's Stone card picture, drawn again here: an arch under a road, in a 100 by 74 box. */
function stonePicture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#dce9f5';
  ctx.fillRect(0, 0, w, h);
  const k = Math.min(w / 100, h / 74);
  ctx.save();
  ctx.translate((w - 100 * k) / 2, (h - 74 * k) / 2);
  ctx.scale(k, k);
  const line = (path: Path2D, width: number, colour: string, dash: number[] = []) => {
    ctx.setLineDash(dash);
    ctx.lineWidth = width;
    ctx.strokeStyle = colour;
    ctx.stroke(path);
  };
  const arch = new Path2D('M14 78A36 40 0 0 1 86 78');
  line(arch, 20, INK);
  line(arch, 16, MATERIALS.masonry.colour);
  line(arch, 16, INK, [2, 15]);
  const road = new Path2D('M-4 20H104');
  line(road, 9, INK);
  line(road, 5, MATERIALS.road.colour);
  ctx.restore();
}

/** Step 3: the grid, and View's list with the size that's showing. */
function grid(ctx: CanvasRenderingContext2D, camera: Camera, seconds: number, still: boolean, press: (x: number, y: number) => void) {
  const { clientWidth: w, clientHeight: h } = ctx.canvas as HTMLCanvasElement;
  const at = still ? GRID_SIZES.length - 1 : Math.floor(seconds / EACH) % GRID_SIZES.length;
  const from = camera.worldToScreen({ x: 0, y: 0 });
  const step = camera.worldToScreen({ x: GRID_SIZES[at], y: 0 }).x - from.x;
  ctx.strokeStyle = `${INK}66`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = ((from.x % step) + step) % step; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = ((from.y % step) + step) % step; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 2;
  const wide = Math.min(90, (w - 8) / 4);
  ['View', ...GRID_SIZES.map((s) => `${s} m`)].forEach((label, i) => {
    const x = w / 2 - 2 * wide + i * wide;
    const on = i === at + 1;
    ctx.fillStyle = on ? GRAPE : '#fff';
    ctx.fillRect(x, 12, wide - 4, 34);
    ctx.strokeStyle = i ? INK : GRAPE;
    ctx.strokeRect(x, 12, wide - 4, 34);
    ctx.fillStyle = on ? '#fff' : INK;
    ctx.fillText(label, x + wide / 2 - 2, 34);
  });
  ctx.strokeStyle = GRAPE;
  press(w / 2 - 2 * wide + (at + 2) * wide - 16, 50);
}

/** What goes over the bridge's picture on this step. */
export function stoneOverlay(ctx: CanvasRenderingContext2D, camera: Camera, page: number, seconds: number, still: boolean, press: (x: number, y: number) => void): void {
  if (page === 0) stonePicture(ctx, (ctx.canvas as HTMLCanvasElement).clientWidth, (ctx.canvas as HTMLCanvasElement).clientHeight);
  if (page === 2) grid(ctx, camera, seconds, still, press);
}
