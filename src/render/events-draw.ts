import type { EventMoment } from '../core/event-plan';
import type { FrameView } from '../replay/player';
import type { DrawnStructure } from './structure';

export interface DisasterDrawing {
  sim: FrameView;
  traffic: boolean;
  mark?: { member: string | null; anchor: string | null } | null;
}

/** The ground frame speeds up and slows down. Show the movement on the recorded frame, too. */
export function groundOffset(moment: EventMoment | undefined, reducedMotion: boolean) {
  if (!moment || reducedMotion) return { x: 0, y: 0 };
  return { x: -moment.acceleration.x * 0.6, y: moment.acceleration.y * 0.6 };
}

export function drawEventOutline(ctx: CanvasRenderingContext2D, ds: DrawnStructure, mark: NonNullable<DisasterDrawing['mark']>) {
  const member = ds.members.find(m => m.id === mark.member);
  const anchor = ds.anchors.find(a => a.id === mark.anchor);
  const from = member?.from ?? anchor?.at;
  const to = member?.to ?? anchor?.at;
  if (!from || !to) return;
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const reach = member ? member.width / 2 + 8 : anchor!.size + 7;
  ctx.save();
  ctx.beginPath();
  ctx.arc(from.x, from.y, reach, angle + Math.PI / 2, angle + 3 * Math.PI / 2);
  ctx.arc(to.x, to.y, reach, angle - Math.PI / 2, angle + Math.PI / 2);
  ctx.closePath();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#7c2754';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}
