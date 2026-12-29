// S10: the snow of the frame on show: caps on the pieces, falling flakes and a greyer sky. Drawing only: no simulation here.
import type { Game } from '../game';
import type { ReplayFrame } from '../replay/frame';
import { SNOW_SECONDS } from '../physics/events/snow';
import type { Camera } from './camera';
import type { DrawnMember } from './structure';

type C = CanvasRenderingContext2D;
type Recorded = NonNullable<NonNullable<ReplayFrame['event']>['snow']>;
export const SNOW_COLOURS = { snow: '#ffffff', edge: '#8fa6c8', fold: '#c4d2ea', sky: '#7887a5' };
const { snow, edge, sky } = SNOW_COLOURS;

/** How a recorded frame's snow looks. Flakes and the grey sky fade in over the storm's first second and out over its last. */
export function snowLook({ since, pile }: Recorded, reduceMotion: boolean) {
  const falling = since === null ? 0 : Math.max(0, Math.min(1, since, SNOW_SECONDS - since));
  return { sky: falling, flakes: reduceMotion ? 0 : Math.round(250 * falling), depth: Math.min(0.6, 0.335 * pile ** 0.3), heap: 0 };
}

/** What is drawn on the frame on show, and for the test hook; null with no snow, and in Edit. */
export function snowPose(game: Game) {
  const visit = game.replay?.player.current().event?.snow;
  if (!visit || !game.destroy || game.destroy.view === 'edit') return null;
  return { ...snowLook(visit, game.reducedMotion()), front: null as number | null };
}

/** The sky turns grey behind the bridge and the vehicle. */
export function drawSnowSky(ctx: C, camera: Camera, game: Game): void {
  const pose = snowPose(game);
  if (!pose?.sky) return;
  ctx.save();
  ctx.globalAlpha = 0.55 * pose.sky;
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, camera.viewport.width, camera.viewport.height);
  ctx.restore();
}

/** A lumpy white shape: a bumpy line along `top`, closed through `base`. */
function mound(ctx: C, top: [number, number][], base: [number, number][], bump: number): void {
  ctx.beginPath();
  ctx.moveTo(...top[0]);
  for (let i = 1; i < top.length; i++) {
    const [x, y] = top[i], [px, py] = top[i - 1];
    ctx.quadraticCurveTo((px + x) / 2, Math.min(py, y) - bump, x, y);
  }
  for (const p of base) ctx.lineTo(...p);
  ctx.closePath();
  ctx.fillStyle = snow;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
}

/** A cap along the top of a piece, thinner the steeper it is. It sits above the piece, so the stress colour shows. */
function cap(ctx: C, { from, to, width }: DrawnMember, depth: number): void {
  const [a, b] = from.x < to.x ? [from, to] : [to, from];
  const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy), flat = dx / length;
  if (!(flat > 0.3)) return;
  const h = depth * flat * flat;
  // Up from the piece's line.
  const nx = dy / length, ny = -dx / length;
  const at = (u: number, off: number): [number, number] => [a.x + dx * u + nx * off, a.y + dy * u + ny * off];
  const n = Math.max(2, Math.round(length / (h * 2.5)));
  const top: [number, number][] = [];
  for (let i = 0; i <= n; i++) top.push(at(i / n, width / 2 + h * (i % n ? 0.75 : 0.35)));
  mound(ctx, top, [at(1, width / 2), at(0, width / 2)], h * 0.45);
}

/** The snow in front of the bridge and vehicle. True when some is drawn. */
export function drawSnow(ctx: C, camera: Camera, game: Game, members: readonly DrawnMember[]): boolean {
  const pose = snowPose(game);
  if (!pose) return false;
  const { since } = game.replay!.player.current().event!.snow!;
  const { width, height } = camera.viewport;
  ctx.save();
  ctx.lineJoin = 'round';
  for (const m of members) if (m.material !== 'cable' && m.look !== 'broken') cap(ctx, m, pose.depth * camera.zoom);
  ctx.fillStyle = snow;
  ctx.globalAlpha = 0.9 * pose.sky;
  ctx.beginPath();
  for (let i = 1; i <= pose.flakes; i++) {
    // Placed by number and time alone, so a frame always shows the same flakes.
    const part = (k: number) => (i * k) % 1;
    const x = part(0.618) * width + Math.sin(since! + i) * 12, y = (part(0.4142) * height + since! * (40 + 60 * part(0.732))) % height;
    ctx.moveTo(x, y);
    ctx.arc(x, y, 1.5 + 2.5 * part(0.236), 0, 7);
  }
  ctx.fill();
  ctx.restore();
  return true;
}
