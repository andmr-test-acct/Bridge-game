// The monster, drawn in code. Lavender, so it never reads as a stress colour.
import type { EventMoment } from '../core/event-plan';
import type { Camera } from './camera';

type Pose = NonNullable<EventMoment['monster']>;
const INK = '#1e1b2e';
const FUR = '#a893dc';
const PALE = '#ece4fb';

function frame(ctx: CanvasRenderingContext2D, camera: Camera, dpr: number, x: number, y: number) {
  const p = camera.worldToScreen({ x, y });
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(p.x, p.y);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.lineJoin = ctx.lineCap = 'round';
}

function shape(ctx: CanvasRenderingContext2D, fill: string, path: () => void, width = 0.09) {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** Its body stands in the gap behind the bridge, to the side away from the aim. */
const stand = (x: number) => x <= 6 ? x + 3.2 : x - 3.2;
const ease = (u: number) => u * u * (3 - 2 * u);

export function drawMonsterBody(ctx: CanvasRenderingContext2D, camera: Camera, pose: Pose, dpr: number, clipY: number, still: boolean): void {
  const at = stand(pose.x);
  const up = still ? 1 : ease(pose.up);
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.beginPath();
  if (Number.isFinite(clipY)) { ctx.rect(0, 0, camera.viewport.width, clipY); ctx.clip(); }
  frame(ctx, camera, dpr, at, 1.3 - (1 - up) * 8);
  // A three-hair tuft.
  ctx.beginPath();
  for (const [dx, top] of [[-0.5, -2.5], [0, -2.9], [0.55, -2.4]]) { ctx.moveTo(0, -1.4); ctx.quadraticCurveTo(dx * 0.3, -2.3, dx, top); }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.13;
  ctx.stroke();
  // Pear-shaped body and belly.
  shape(ctx, FUR, () => { ctx.moveTo(-2.3, 8); ctx.bezierCurveTo(-2.7, 2.2, -1.5, -1.8, 0, -1.8); ctx.bezierCurveTo(1.5, -1.8, 2.7, 2.2, 2.3, 8); ctx.closePath(); });
  shape(ctx, PALE, () => ctx.ellipse(0, 3.2, 1.35, 1.9, 0, 0, 7), 0.06);
  // Two eyes on short stalks, looking towards the aim.
  const look = Math.sign(pose.x - at) * 0.15;
  for (const side of [-1, 1]) {
    shape(ctx, FUR, () => { ctx.moveTo(side * 0.45, -1.3); ctx.lineTo(side * 0.85, -2.05); ctx.lineTo(side * 1.15, -1.85); ctx.lineTo(side * 0.95, -1); });
    shape(ctx, '#fff', () => ctx.arc(side * 1.05, -2.25, 0.52, 0, 7));
    ctx.beginPath();
    ctx.arc(side * 1.05 + look, -2.14, 0.22, 0, 7);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  // A wide grin with two blunt teeth.
  shape(ctx, '#5a3f7a', () => { ctx.moveTo(-1.15, 0); ctx.quadraticCurveTo(0, 1.35, 1.15, 0); ctx.quadraticCurveTo(0, 0.35, -1.15, 0); });
  for (const side of [-0.55, 0.55]) shape(ctx, '#fff7e6', () => ctx.roundRect(side - 0.2, 0.12, 0.4, 0.34, 0.08), 0.06);
  ctx.restore();
  ctx.restore();
}

/** One mitten of a paw, over the top of the bridge. */
export function drawMonsterPaw(ctx: CanvasRenderingContext2D, camera: Camera, pose: Pose, dpr: number, roadY: number): void {
  if (pose.up < 0.6) return;
  const from = stand(pose.x);
  const side = Math.sign(from - pose.x);
  const y = roadY + 0.55 + pose.lift * 2.6;
  frame(ctx, camera, dpr, pose.x, y);
  const sx = (from - pose.x) - side * 1.6;
  const sy = y - (roadY - 0.3);
  for (const [colour, width] of [[INK, 0.95], [FUR, 0.78]] as const) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx * 0.7, -1.7, 0, -0.2);
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  shape(ctx, FUR, () => ctx.ellipse(0, 0, 0.82, 0.6, 0, 0, 7));
  for (const dx of [-0.46, 0, 0.46]) shape(ctx, PALE, () => ctx.ellipse(dx, 0.34, 0.19, 0.2, 0, 0, 7), 0.06);
  ctx.restore();
  if (pose.lift === 0) {
    // Impact ticks either side.
    frame(ctx, camera, dpr, pose.x, roadY);
    for (const [w, c] of [[0.2, '#fff'], [0.09, INK]] as const) {
      ctx.beginPath();
      for (const q of [-1, 1]) for (const [a, b] of [[-0.1, -0.35], [-0.55, -1]]) { ctx.moveTo(q * 1.1, a); ctx.lineTo(q * 1.6, b); }
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** The target: a ring on the road and a paw print above it. */
export function drawAim(ctx: CanvasRenderingContext2D, camera: Camera, x: number, roadY: number, dpr: number): void {
  const p = camera.worldToScreen({ x, y: roadY });
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(p.x, p.y);
  for (const [colour, width] of [[INK, 7], ['#fff', 3]] as const) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, 7);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(dx * 14, dy * 14); ctx.lineTo(dx * 29, dy * 29); }
    ctx.stroke();
  }
  ctx.translate(0, -58);
  shape(ctx, FUR, () => ctx.ellipse(0, 4, 13, 10, 0, 0, 7), 3);
  for (const [dx, dy] of [[-12, -9], [0, -13], [12, -9]]) shape(ctx, FUR, () => ctx.arc(dx, dy, 5.5, 0, 7), 3);
  ctx.restore();
}
