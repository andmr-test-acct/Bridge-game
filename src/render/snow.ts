// S10: the snow of the frame on show: caps on the pieces, falling flakes, a greyer sky and, after Extreme, the
// avalanche's bank on the road and heap by the flag. Drawing only: no simulation here.
import { MATERIALS } from '../core/materials';
import type { Game } from '../game';
import type { ReplayFrame } from '../replay/frame';
import { PILE_SECONDS, SNOW, SNOW_SECONDS } from '../physics/events/snow';
import type { Camera } from './camera';
import type { DrawnMember } from './structure';

type C = CanvasRenderingContext2D;
type Recorded = NonNullable<NonNullable<ReplayFrame['event']>['snow']>;
export const SNOW_COLOURS = { snow: '#ffffff', edge: '#8fa6c8', fold: '#c4d2ea', sky: '#7887a5' };
const { snow, edge, fold, sky } = SNOW_COLOURS;

/** How a recorded frame's snow looks. Flakes and the grey sky fade in over the storm's first second and out over its last. */
export function snowLook({ since, pile, laid, road, front }: Recorded, reduceMotion: boolean) {
  const falling = since === null ? 0 : Math.max(0, Math.min(1, since, SNOW_SECONDS - since));
  // The heap grows for a second once the avalanche has crossed.
  const heap = laid ? 1 : road && front >= 1 ? Math.max(0, Math.min(1, ((since ?? SNOW_SECONDS) - 4.5) / 0.99)) : 0;
  return { sky: falling, flakes: reduceMotion ? 0 : Math.round(250 * falling), depth: Math.min(0.6, 0.335 * pile ** 0.3), heap };
}

const near = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y) < 0.3;

/** The road of the frame on show: its unbroken pieces left to right, and where the first gap is, if it's cut. */
function roadNow(game: Game, frame: ReplayFrame) {
  const { sim, span: { start, end } } = game.destroy!.run;
  const built = game.editor.positions();
  const at = (id: string) => {
    const i = sim.nodes.indexOf(id) * 2;
    return { x: frame.joints[i], y: frame.joints[i + 1], id, up: built.get(id)!.y - frame.joints[i + 1] < 1 };
  };
  const pieces = game.editor.design.members
    .filter((m, i) => MATERIALS[m.material].deck && !frame.broken[i])
    .map((m) => [at(m.a), at(m.b)].sort((p, q) => p.x - q.x))
    .sort((p, q) => p[0].x - q[0].x);
  const ends = pieces.flat();
  const reached = new Set(ends.filter((p) => near(p, start)).map((p) => p.id));
  for (let before = -1; reached.size !== before; ) {
    before = reached.size;
    for (const [a, b] of pieces) if (reached.has(a.id) || reached.has(b.id)) reached.add(a.id).add(b.id);
  }
  const cut = !ends.some((p) => reached.has(p.id) && near(p, end));
  const up = pieces.filter(([a, b]) => a.up && b.up);
  const gap = cut ? Math.max(start.x, ...up.filter(([a]) => reached.has(a.id)).map(([, b]) => b.x)) : Infinity;
  return { up, gap };
}

/** What is drawn on the frame on show, and for the test hook; null with no snow, and in Edit. */
export function snowPose(game: Game) {
  const frame = game.replay?.player.current();
  const visit = frame?.event?.snow;
  if (!visit || !game.destroy || game.destroy.view === 'edit') return null;
  const { start, end } = game.destroy.run.span;
  const look = snowLook(visit, game.reducedMotion());
  const { since, pile } = visit;
  // On a bare bridge the flakes fall first: no caps for 0.6 s, then they catch up by 1.8 s. A pile above what this storm alone
  // has dropped means there was snow already, and that never shrinks.
  if (since !== null && since < 1.8 && pile <= (SNOW[game.destroy.run.strengthAt(frame!.index)] * since) / PILE_SECONDS + 1e-6) {
    look.depth *= Math.max(0, since - 0.6) / 1.2;
  }
  const on = visit.laid || (visit.road && visit.front);
  // With the road cut, the front stops at the first gap and no heap grows.
  const gap = on ? roadNow(game, frame!).gap : Infinity;
  const x = visit.road ? start.x + (end.x - start.x) * visit.front : end.x;
  return { ...look, heap: gap < Infinity ? 0 : look.heap, front: on ? Math.min(x, gap) : null };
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
  // Under a pixel there's nothing to see.
  if (!(flat > 0.3 && depth >= 1)) return;
  const h = depth * flat * flat;
  // Up from the piece's line.
  const nx = dy / length, ny = -dx / length;
  const at = (u: number, off: number): [number, number] => [a.x + dx * u + nx * off, a.y + dy * u + ny * off];
  const n = Math.max(2, Math.round(length / Math.max(6, h * 2.5)));
  const top: [number, number][] = [];
  for (let i = 0; i <= n; i++) top.push(at(i / n, width / 2 + h * (i % n ? 0.75 : 0.35)));
  mound(ctx, top, [at(1, width / 2), at(0, width / 2)], h * 0.45);
}

/** The avalanche: rolling in along the left bank, lying deep on the road that's still up, and heaped by the flag. */
function avalanche(ctx: C, camera: Camera, game: Game, visit: Recorded, heap: number): void {
  const { start, end } = game.destroy!.run.span;
  const { since, laid, road, front } = visit;
  const z = camera.zoom;
  const to = (x: number, y: number): [number, number] => {
    const p = camera.worldToScreen({ x, y });
    return [p.x, p.y];
  };
  const { up, gap } = roadNow(game, game.replay!.player.current());
  const head = road ? start.x + (end.x - start.x) * front : start.x;
  // An earlier avalanche's snow lies on all the road; this one's reaches its front, or the first gap.
  const reach = laid ? Infinity : Math.min(head, gap);
  // The lumpy top of a bank about 1.2 m deep, from x0 to x1 over the line y(x).
  const lumps = (x0: number, x1: number, y: (x: number) => number) => {
    const n = Math.ceil((x1 - x0) / 0.7);
    return Array.from({ length: n + 1 }, (_, i) => {
      const x = x0 + ((x1 - x0) * i) / n;
      return to(x, y(x) + 1.2 + 0.15 * Math.sin(x * 4));
    });
  };
  let top: [number, number][] = [], base: [number, number][] = [], last = { x: NaN, y: NaN }, lip = start.y;
  const close = () => {
    if (top.length) mound(ctx, top, base.reverse(), 0.2 * z);
    top = [];
  };
  for (const [a, b] of up) {
    const x1 = Math.min(b.x, reach);
    if (x1 <= a.x) continue;
    const y = (x: number) => a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1);
    const points = lumps(a.x, x1, y);
    if (near(a, last)) top.push(...points.slice(1));
    else {
      close();
      top = points;
      base = [to(a.x, a.y)];
    }
    last = { x: x1, y: y(x1) };
    base.push(to(x1, last.y));
    if (x1 === gap) lip = last.y;
  }
  close();
  // It rolls in from the view's left edge from 0.5 s, and what it leaves on the bank stays. (A stopped storm's null is under 0.5.)
  const banked = laid || (road && (front || since! > 0.5));
  // At the gap it pours over the edge.
  if (banked && gap < Infinity && (laid || head >= gap)) {
    mound(ctx, [to(gap, lip + 1.1), to(gap + 0.6, lip + 0.4), to(gap + 0.7, lip - 0.9)], [to(gap + 0.2, lip - 0.9), to(gap, lip)], 0.2 * z);
  }
  // Past the view's edge however far it's panned.
  const left = Math.min(camera.screenToWorld({ x: 0, y: 0 }).x, start.x) - 1;
  const nose = laid || front ? start.x : start.x - (start.x - left) * Math.max(0, 1.5 - since!);
  if (banked) {
    mound(ctx, lumps(left, nose, () => start.y), [to(nose, start.y), to(left, start.y)], 0.2 * z);
  }
  if (road && since! > 0.5 && since! < 4.5) {
    const x = since! < 1.5 ? nose : head;
    if (!game.reducedMotion() && x < gap) {
      for (let i = 0; i < 4; i++) {
        const turn = since! * 7 + i * 1.7;
        ctx.beginPath();
        ctx.arc(...to(x + 0.3 + 0.2 * i + 0.15 * Math.cos(turn), start.y + 0.3 + 0.35 * i + 0.25 * Math.sin(turn)), (0.24 - 0.03 * i) * z, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  if (heap) {
    const c = (game.level.goal?.x ?? end.x + 1) - 0.9;
    const t = 2.9 * heap;
    mound(
      ctx,
      [[-2.6, 0.3], [-1.7, 0.7], [-0.9, 0.92], [0, 1], [0.8, 0.94], [1.4, 0.6], [1.75, 0.1]].map(([dx, k]) => to(c + dx, end.y + t * k)),
      [to(c + 1.8, end.y), to(c - 2.6, end.y)],
      0.2 * z,
    );
    ctx.strokeStyle = fold;
    ctx.lineWidth = 4;
    for (const [dx, k] of [[-1.5, 0.45], [-0.3, 0.6], [0.4, 0.3]]) {
      const [x, y] = to(c + dx, end.y + k * t);
      ctx.beginPath();
      ctx.arc(x, y + 0.6 * z, 0.6 * z, 4, 5.4);
      ctx.stroke();
    }
  }
}

/** The snow in front of the bridge and vehicle. True when some is drawn. */
export function drawSnow(ctx: C, camera: Camera, game: Game, members: readonly DrawnMember[]): boolean {
  const pose = snowPose(game);
  if (!pose) return false;
  const visit = game.replay!.player.current().event!.snow!;
  const { since } = visit;
  const { width, height } = camera.viewport;
  ctx.save();
  ctx.lineJoin = 'round';
  for (const m of members) if (m.material !== 'cable' && m.look !== 'broken') cap(ctx, m, pose.depth * camera.zoom);
  avalanche(ctx, camera, game, visit, pose.heap);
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
