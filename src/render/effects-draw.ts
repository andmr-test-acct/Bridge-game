// Draws the effects of one frame (M14b): from the parts `effectsAt` and `snapEffects` worked out, so what is drawn is what the hook
// reports. The list is in priority order (a break first), so it is drawn in reverse: a break on top, confetti underneath.
import { partsOf, type Effect } from './effects';

export function drawEffects(ctx: CanvasRenderingContext2D, list: readonly Effect[]): void {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = list.length - 1; i >= 0; i--) {
    for (const p of partsOf(list[i])) {
      if (p.alpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.alpha);
      if (p.k === 'dot') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.colour;
        ctx.fill();
      } else if (p.k === 'line') {
        ctx.beginPath();
        ctx.moveTo(p.x1, p.y1);
        ctx.lineTo(p.x2, p.y2);
        ctx.strokeStyle = p.colour;
        ctx.lineWidth = p.w;
        ctx.stroke();
      } else if (p.k === 'rect') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.colour;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.k === 'arc') {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = p.colour;
        ctx.lineWidth = p.w;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = p.colour;
        ctx.lineWidth = p.w;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}
