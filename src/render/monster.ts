// The monster (S5): Rumble the ape at Strong and Severe, and Rift the reptile at Extreme, drawn in code.
// The drawing faces left. Mirroring turns it round at the target.
// The body and resting arm go behind the bridge, the striking arm and the ring in front.
import type { MonsterLook } from '../core/event-plan';
import type { TerrainBank } from '../core/scene';
import type { Game } from '../game';
import { MONSTER_SECONDS, THUMP_SECONDS, THUMP_TIMES } from '../physics/events/monster';
import type { Camera } from './camera';
import { drawnBanks } from './scene-of-interest';

export const MONSTER_COLOURS = {
  rumble: { body: '#724D80', light: '#D6A9E8' },
  rift: { body: '#444249', throat: '#724D80', plate: '#C496D7', eye: '#D8EDB0' },
  ink: '#1E1B2E',
  white: '#FFFFFF',
};
/** The target on the road: the ink with a white edge, so it's never read as a stress, a pick or a fault. */
export const RING = { colour: '#1e1b2e', edge: '#ffffff' };

const { rumble: R, rift: F, ink: INK, white: WHITE } = MONSTER_COLOURS;
/** How long it takes to rise and to sink, how long the fist takes to fall, and when it's raised again (s). */
const RISE = 1.1, SINK = 0.8, FALL = 0.15, BACK = 0.75;
/** How far down it starts (m). */
const DEPTH = 11.5;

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

// The approved drawings use 60 units per metre, with (0, 0) at the hit.
// Face paths have their own local origin for the small canvases.
const UNITS = 60;
function artist(c: C) {
  const { body: plum, light: lilac } = R;
  const { body: graphite, plate: mauve, eye } = F;
  function shape(fill: string | null, d: string, width = 5) {
    const a = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(a);
    }
    if (width) {
      c.strokeStyle = INK;
      c.lineWidth = width;
      c.stroke(a);
    }
  }
  function oval(fill: string, x: number, y: number, r: number, h = r, width = 5) {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, 7);
    c.fillStyle = fill;
    c.fill();
    if (width) {
      c.lineWidth = width;
      c.strokeStyle = INK;
      c.stroke();
    }
  }
  const line = (d: string, width = 4) => shape(null, d, width);
  function fist(fill: string) {
    shape(fill, 'M-72-32C-72-72-43-91-6-86C38-93 75-72 73-34C73 1 39 10 24-10C15 5-15 7-26-10C-42 9-72 0-72-32Z');
    line('M-26-10Q-31-19-26-31M24-10Q19-18 24-34', 5);
  }
  const skull = 'M-94 18C-97-39-63-94 1-94C63-94 102-37 94 24C85 106-92 103-94 18Z';
  function rumbleHead() {
    for (const x of [-95, 95]) oval(lilac, x, -21, 24, 23);
    shape(plum, skull);
    shape(lilac, 'M-89 20C-80-19 49-25 79 8C126 77-50 114-85 56Q-94 40-89 20Z');
    for (const x of [-40, 15]) {
      oval(WHITE, x, -34, 28, 29);
      oval(INK, x - 10, -23, 10, 11, 0);
    }
    for (const x of [-22, -1]) oval(INK, x, 13, 5, 5, 0);
    line('M-2 53Q51 52 59 21', 6);
  }
  function rumble() {
    shape(plum, 'M116 5C76 52 41 147 57 247L68 358H195L205 202Q231 146 272 199L311 358H422C415 206 450 140 369 13Z');
    shape(
      plum,
      'M162-268C306-331 442-237 465-100C488 37 444 128 384 165Q336 184 312 141C252 172 155 147 117 66C75-25 92-190 162-268Z',
    );
    shape(lilac, 'M145-50C143-166 319-185 342-64C370 98 207 143 155 37Q145 7 145-50', 0);
    line('M359-170C401-84 377 30 349 64', 5);
    c.save();
    c.translate(383, 164);
    c.rotate(0.25);
    c.scale(0.81, 0.85);
    fist(plum);
    c.restore();
    c.translate(253, -258);
    c.rotate(0.06);
    rumbleHead();
  }
  function riftHead() {
    for (const [x, y] of [
      [39, -61],
      [88, -26],
      [113, 16],
    ]) {
      c.save();
      c.translate(x, y);
      shape(mauve, 'M-23-10C4-41 81-42 58-7L30 23Z');
      c.restore();
    }
    shape(graphite, 'M-57-44C-10-99 96-92 133 71L85 91Q60 61 49 35C25 89-108 84-132 38C-156-13-118-54-57-44Z');
    oval(eye, -12, -24, 24, 23);
    oval(INK, -24, -13, 8, 9, 0);
    shape(graphite, 'M-65-44C-55-90 47-100 58-54Q28-55-19-31Q-64-9-65-44Z', 5);
    oval(INK, -111, -11, 7, 5, 0);
    line('M-134 31C-105 47-92 16-33 31Q12 39 22 10M49 35Q56 22 53 8', 5);
  }
  function rift() {
    c.translate(-19, 0);
    c.scale(1.07, 1);
    // Tail, torso, segmented chest and near knee.
    shape(graphite, 'M214 126C390 222 483 200 498 65Q506 47 518 69C543 200 452 307 295 316L192 290Z');
    for (const [x, y] of [
      [431, 169],
      [471, 139],
      [496, 99],
    ]) {
      c.save();
      c.translate(x, y);
      shape(mauve, 'M-4 26Q-26-32-5-19L29 9Z', 4);
      c.restore();
    }
    shape(
      graphite,
      'M179-192Q213-199 213-282L302-286C380-197 405-24 391 98Q380 187 315 231L335 372H194L158 248L129 245L77 372H-51Q-7 277-34 238C-66 161-3 106 30 92Q43-79 179-192Z',
    );
    shape(plum, 'M197-224Q257-195 290-260C297-180 307-52 259 62C229 134 167 198 92 177C-13 140 28-95 197-224Z');
    for (const d of [
      'M140-169Q200-101 292-161',
      'M91-98Q167-22 286-90',
      'M54-20Q124 53 272-19',
      'M44 56Q111 127 248 52',
      'M64 143Q112 176 201 128',
    ])
      line(d);
    shape(graphite, 'M333 80C267 37 183 81 181 161Q179 221 194 267L187 367H338Q297 295 354 215C397 153 382 113 333 80', 0);
    line(
      'M337 85C267 37 183 81 181 161Q179 219 194 267L187 367M338 367Q297 295 354 215M194 267Q240 274 269 243M-24 225Q10 249 48 238',
      5,
    );
    // Plates and resting arm.
    for (const [x, y] of [
      [354, -194],
      [380, -145],
      [389, -94],
      [396, -48],
      [396, 3],
    ]) {
      c.save();
      c.translate(x, y);
      shape(mauve, 'M-27-13Q60-69 47-23Q34 4-8 22Z');
      c.restore();
    }
    shape(
      graphite,
      'M333-120C303-206 409-256 453-175Q473-142 462-105C497-9 444 75 382 106Q340 110 333 75C376 27 366-36 361-65Q340-77 333-120Z',
    );
    line('M361-65Q360-91 390-117');
    c.save();
    c.translate(368, 122);
    c.rotate(0.45);
    c.scale(0.88, 0.93);
    fist(graphite);
    c.restore();
    c.translate(235, -274);
    c.rotate(-0.08);
    c.scale(1.08, 0.94);
    riftHead();
  }
  function arm(look: MonsterLook, lift: number) {
    const y = -133 * lift;
    if (look === 'rift') {
      shape(
        graphite,
        `M-50 ${y - 45} Q-62 ${y - 97} 28 ${-142 - 48 * lift} C58-221 194-201 183-106 C179-60 142-49 101-81 Q81 ${-64 - 62 * lift} 54 ${y - 39}Z`,
      );
      line('M101-81Q117-97 104-128');
      c.translate(0, y);
      c.scale(1.14, 1.07);
      fist(graphite);
    } else {
      // Mask the shoulder where it tucks behind the cheek. The bridge remains behind the striking arm.
      c.translate(253, -258);
      c.rotate(0.06);
      c.clip(new Path2D('M-600-600H600V600H-600Z' + skull), 'evenodd');
      c.rotate(-0.06);
      c.translate(-253, 258);
      const outer = `M-53 ${y - 53} C-66 ${y - 163 + lift * 53} 24 -296 191 -271`;
      shape(plum, outer + ` L180-191 C110-178 54 ${y - 124 + lift * 62} 53 ${y - 43}Z`, 0);
      line(outer + ` M53 ${y - 43} C54 ${y - 124 + lift * 62} 110-178 150-186`, 5);
      c.translate(0, y);
      fist(lilac);
    }
  }
  return { rumble, rift, rumbleHead, riftHead, arm };
}
const roadY = ({ start, end }: Road, x: number) => start.y! + ((end.y! - start.y!) * (x - start.x)) / (end.x - start.x);

/** Below the road, the body shows only in the gap, so near a bank it stands behind it, down the bank's own outline. */
function clipToGap(ctx: C, camera: Camera, { start, end }: Road, banks: TerrainBank[]) {
  const a = camera.worldToScreen({ x: start.x, y: start.y! }), b = camera.worldToScreen({ x: end.x, y: end.y! });
  const far = 1e5;
  ctx.beginPath();
  ctx.moveTo(-far, -far);
  for (const [x, y] of [[far, -far], [far, b.y], [b.x, b.y], [b.x, far], [a.x, far], [a.x, a.y], [-far, a.y]]) ctx.lineTo(x, y);
  ctx.clip();
  // Where a wall slopes into the gap. Rock above the road doesn't hide it, so each point is capped at the road.
  ctx.beginPath();
  ctx.rect(-far, -far, 2 * far, 2 * far);
  for (const { polygon } of banks) {
    polygon.forEach((p, i) => {
      const q = camera.worldToScreen({ x: p.x, y: Math.min(p.y, start.y!) });
      if (i) ctx.lineTo(q.x, q.y);
      else ctx.moveTo(q.x, q.y);
    });
    ctx.closePath();
  }
  ctx.clip('evenodd');
}

/** The monster on Destroy it's frame on show, if it's there: its body, or in `front` its striking arm. */
export function drawMonster(ctx: C, camera: Camera, game: Game, reduceMotion: boolean, front: boolean): void {
  const visit = game.replay?.player.current().event?.monster;
  if (!visit) return;
  const road = game.destroy!.run.span;
  const { x, up, lift, facing } = monsterPose(visit.since, visit.aim, road, reduceMotion);
  const side = facing === 'left' ? 1 : -1;
  const at = camera.worldToScreen({ x, y: roadY(road, x) });
  ctx.save();
  if (!front) clipToGap(ctx, camera, road, drawnBanks(game.level));
  ctx.translate(at.x, at.y);
  ctx.scale(side * camera.zoom, camera.zoom);
  ctx.translate(0, (1 - up) * DEPTH);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.scale(1 / UNITS, 1 / UNITS);
  const brush = artist(ctx);
  if (front) brush.arm(visit.look, lift);
  else if (visit.look === 'rift') brush.rift();
  else brush.rumble();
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
  const scale = size / (rift ? 168 : 126);
  ctx.translate(size, size);
  ctx.scale(scale, scale);
  if (rift) ctx.scale(1, 0.94 / 1.08);
  // Rift's head and plates sit right of its origin: shift it, or the back plate is cut off.
  if (rift) ctx.translate(-18, 0);
  ctx.lineCap = ctx.lineJoin = 'round';
  const brush = artist(ctx);
  if (rift) brush.riftHead();
  else brush.rumbleHead();
  return canvas;
}
