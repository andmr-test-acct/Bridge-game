// The monster (S5): Rumble the ape at Strong and Severe, and Rift the reptile at Extreme, drawn in code. Each is drawn in metres,
// facing left: origin on the road where it stands, y downwards, and the spot it strikes at x = -STAND. Mirroring turns it round.
// The body and resting arm go behind the bridge, the striking arm and the ring in front.
import type { MonsterLook } from '../core/event-plan';
import type { Game } from '../game';
import { MONSTER_SECONDS, THUMP_SECONDS, THUMP_TIMES } from '../physics/events/monster';
import type { Camera } from './camera';

export const MONSTER_COLOURS = {
  rumble: { body: '#724D80', light: '#D6A9E8' },
  rift: { body: '#444249', throat: '#724D80', plate: '#C496D7', eye: '#D8EDB0' },
  ink: '#1E1B2E',
  white: '#FFFFFF',
};
/** The target on the road: the ink with a white edge, so it's never read as a stress, a pick or a fault. */
export const RING = { colour: '#1e1b2e', edge: '#ffffff' };

const { rumble: R, rift: F, ink: INK, white: WHITE } = MONSTER_COLOURS;
/** How far from its spot it stands (m). */
const STAND = 3.2;
/** How long it takes to rise and to sink, how long the fist takes to fall, and when it's raised again (s). */
const RISE = 1.1, SINK = 0.8, FALL = 0.15, BACK = 0.75;
/** How far down it starts (m). */
const DEPTH = 6;

type Road = { start: { x: number; y?: number }; end: { x: number; y?: number } };
type C = CanvasRenderingContext2D;

/**
 * Where it is t seconds after the call: the fist's spot, how far it has risen (0 to 1), how high the fist is (0 on the road, 1
 * raised) and which way it faces, from over the gap.
 */
export function monsterPose(since: number, aim: number, { start, end }: Road, reduceMotion: boolean) {
  const up = reduceMotion ? 1 : Math.max(0, Math.min(1, since / RISE, (MONSTER_SECONDS - since) / SINK));
  let lift = 1;
  for (const at of THUMP_TIMES) {
    const d = since - at;
    if (d >= -FALL && d <= BACK) lift = d < 0 ? -d / FALL : d <= THUMP_SECONDS ? 0 : (d - THUMP_SECONDS) / (BACK - THUMP_SECONDS);
  }
  const facing: 'left' | 'right' = aim <= (start.x + end.x) / 2 ? 'left' : 'right';
  return { x: aim, up, lift, facing };
}

function paint(ctx: C, fill: string, path?: Path2D) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.09;
  if (path) {
    ctx.fill(path);
    ctx.stroke(path);
  } else {
    ctx.fill();
    ctx.stroke();
  }
}
const blob = (ctx: C, fill: string, path: string) => paint(ctx, fill, new Path2D(path));

function oval(ctx: C, fill: string, x: number, y: number, rx: number, ry = rx) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 7);
  paint(ctx, fill);
}

function line(ctx: C, width: number, colour: string, path: string) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(path));
}

/** An arm: an ink line with a narrower one of its own colour on top. */
function limb(ctx: C, colour: string, width: number, path: string) {
  line(ctx, width + 0.18, INK, path);
  line(ctx, width, colour, path);
}

/** Rumble's head: tiny ears, pale muzzle, crooked smile. */
function rumbleHead(ctx: C) {
  for (const x of [-1.25, 0.55]) {
    oval(ctx, R.body, x, -3.05, 0.3);
    oval(ctx, R.light, x, -3.05, 0.13);
  }
  oval(ctx, R.body, -0.35, -3, 0.92, 0.95);
  oval(ctx, R.light, -0.45, -2.6, 0.78, 0.55);
  for (const x of [-0.72, -0.12]) {
    oval(ctx, WHITE, x, -3.28, 0.27);
    oval(ctx, INK, x - 0.09, -3.2, 0.12);
  }
  for (const x of [-0.66, -0.34]) oval(ctx, INK, x, -2.75, 0.04);
  line(ctx, 0.09, INK, 'M-.9-2.42Q-.4-2.18 .08-2.55');
}

/** Rift's head: swept plates, deep muzzle, stern brow (Rift only), smirk. */
function riftHead(ctx: C) {
  blob(ctx, F.plate, 'M0-3.75C.3-4.35 .9-4.5 1.05-4.15C1.15-3.85 .8-3.55 .6-3.3');
  blob(ctx, F.plate, 'M.55-3.25C1-3.55 1.5-3.45 1.45-3.05C1.4-2.8 1-2.7 .7-2.65');
  blob(ctx, F.plate, 'M.7-2.6C1.15-2.7 1.6-2.45 1.45-2.15C1.3-1.9 .9-2 .7-2.05');
  blob(ctx, F.body, 'M-.6-3.7C0-4.05 .7-3.7 .72-3.1C.75-2.5 .8-2 .95-1.6C.4-1.4-.2-1.5-.35-1.9C-.45-2.4-.6-2.45-.95-2.45C-1.75-2.4-1.95-3.2-1.35-3.35C-.95-3.4-.9-3.6-.6-3.7');
  oval(ctx, F.eye, -0.5, -3.28, 0.27, 0.17);
  oval(ctx, INK, -0.62, -3.26, 0.09);
  blob(ctx, F.body, 'M-.95-3.4C-.9-3.95 0-3.95 .15-3.55C-.3-3.55-.6-3.35-.95-3.4');
  oval(ctx, INK, -1.55, -3.1, 0.08, 0.06);
  line(ctx, 0.09, INK, 'M-1.75-2.82Q-.75-2.5-.25-2.95');
}

/** The body with its resting arm, which hangs clear of the waist so that the broad shoulders read. */
function rumbleBody(ctx: C) {
  limb(ctx, R.body, 1, 'M2.6-2Q3.9-1 3.2 1.6');
  blob(ctx, R.body, 'M-1 6C-1.2 2-3.2 .4-3.2-1.7C-3.2-3.1-1.4-3.2-.3-3C.6-3.6 3.1-3.6 3.3-2C3.4-.4 1.2 1.5 1.2 6');
  oval(ctx, R.light, 0, -0.3, 1.25, 1.15);
  rumbleHead(ctx);
}

function riftBody(ctx: C) {
  limb(ctx, F.body, 0.8, 'M2.4-2Q3.6-.8 3 1.6');
  blob(ctx, F.body, 'M-.9 6C-1 2-2.4 0-2.2-2C-1.2-2.8 1.1-2.8 2.2-2C2.5 0 1 2 1.1 6');
  blob(ctx, F.throat, 'M-.35-1.8C-1.2-.8-.8 .6 .15 1C1.1 .6 1.4-.8 .6-1.8');
  for (const y of [-1, -0.35, 0.3]) line(ctx, 0.07, INK, `M-.7 ${y}Q.15 ${y + 0.35} 1 ${y}`);
  for (const x of [-1.9, 2.1]) oval(ctx, F.body, x, -2, 0.95);
  riftHead(ctx);
}

/** The one striking arm and its fist, the fist `lift` of the way up. */
function arm(ctx: C, look: MonsterLook, lift: number) {
  const x = -STAND, y = -0.5 - lift * 2.2;
  const skin = look === 'rift' ? F.body : R.body;
  if (look === 'rift') {
    // A raised elbow, with sky under the forearm.
    const ex = -2.25, ey = -2.45 - lift * 0.9;
    limb(ctx, skin, 0.85, `M-1.7-2Q-2-2.4 ${ex} ${ey}`);
    limb(ctx, skin, 0.68, `M${ex} ${ey}Q${x + 0.1} ${ey + 0.1} ${x} ${y - 0.2}`);
  } else limb(ctx, skin, 1.1, `M-2.2-2.2Q-3.6 ${y - 2.3} ${x} ${y - 0.2}`);
  ctx.translate(x, y);
  blob(ctx, skin, 'M-.55 .1C-.6-.6 .55-.65 .55 0C.55 .55 .25 .5 0 .48C-.3 .55-.55 .5-.55 .1');
  if (look === 'rift') for (const dx of [-0.2, 0.15]) line(ctx, 0.08, INK, `M${dx} .1Q${dx - 0.04} .3 ${dx} .45`);
  else for (const dx of [-0.34, 0, 0.34]) oval(ctx, R.light, dx, 0.3, 0.16);
}

const roadY = ({ start, end }: Road, x: number) => start.y! + ((end.y! - start.y!) * (x - start.x)) / (end.x - start.x);

/** The monster on Destroy it's frame on show, if it's there: its body, or in `front` its striking arm. */
export function drawMonster(ctx: C, camera: Camera, game: Game, reduceMotion: boolean, front: boolean): void {
  const visit = game.replay?.player.current().event?.monster;
  if (!visit) return;
  const road = game.destroy!.run.span;
  const { x, up, lift, facing } = monsterPose(visit.since, visit.aim, road, reduceMotion);
  const side = facing === 'left' ? 1 : -1;
  const at = camera.worldToScreen({ x: x + side * STAND, y: roadY(road, x) });
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(side * camera.zoom, camera.zoom);
  ctx.translate(0, (1 - up) * DEPTH);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (front) arm(ctx, visit.look, lift);
  else (visit.look === 'rift' ? riftBody : rumbleBody)(ctx);
  ctx.restore();
}

/** The ring and cross at the spot, when it's shown. */
export function drawRing(ctx: C, camera: Camera, game: Game): void {
  const { spot, span } = game.destroy!.run;
  if (!spot.shown) return;
  const p = camera.worldToScreen({ x: spot.at, y: roadY(span, spot.at) });
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, 7);
  for (const q of [-1, 1]) {
    ctx.moveTo(q * 12, 0);
    ctx.lineTo(q * 27, 0);
    ctx.moveTo(0, q * 12);
    ctx.lineTo(0, q * 27);
  }
  for (const [colour, width] of [[RING.edge, 7], [RING.colour, 3.5]] as const) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.restore();
}

/** The face on its own, for the chooser and the end card. */
export function monsterFace(look: MonsterLook, size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size * 2;
  canvas.style.width = canvas.style.height = `${size}px`;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  const rift = look === 'rift';
  const scale = size / (rift ? 1.85 : 1.3);
  ctx.translate(size, size);
  ctx.scale(scale, scale);
  ctx.translate(rift ? 0.17 : 0.35, 3.02);
  ctx.lineCap = ctx.lineJoin = 'round';
  (rift ? riftHead : rumbleHead)(ctx);
  return canvas;
}
