// S17: the recorded funnel and the purely visual flight of a vehicle.
import type { EventStrength } from '../core/event-plan';
import type { Game } from '../game';
import type { Camera } from './camera';

export const TORNADO_COLOURS = { funnel: '#706a8a', light: '#eeeafa', dark: '#342e4c', sky: '#26223a', dust: '#cec4b6', planks: '#c98a4b', leaves: '#2f5a3a', arrows: '#ffffff' };
const c = TORNADO_COLOURS;
export function tornadoLook(since: number, strength: EventStrength, reduceMotion: boolean) {
  const shown = Math.max(0, Math.min(1, since, 8 - since));
  return { shown, sky: shown * { strong: 0.2, severe: 0.32, extreme: 0.45 }[strength], turn: reduceMotion ? 0 : since, arrows: since >= 1.5 && since <= 7, rubbish: reduceMotion ? 0 : 18 * shown };
}

export function flightPose(taken: { x: number; y: number; heading: number }, seconds: number, funnel: number) {
  const u = Math.min(1, seconds / 0.9), blend = u * u * (3 - 2 * u);
  const rise = Math.min(1, seconds / 2);
  const exit = Math.max(0, seconds - 2);
  return {
    x: taken.x * (1 - blend) + blend * (funnel + Math.sin(seconds * 5) * 1.4 - 7 * exit),
    y: taken.y + 5 * rise * rise * (3 - 2 * rise) + exit * (2 - 4 * exit),
    heading: taken.heading + blend * Math.sin(seconds * 4.2),
  };
}

/** The frame on display, not the run's current time (including replay stills). */
export function tornadoFrame(game: Game) {
  const room = game.destroy;
  if (!room || room.view === 'edit' || game.analysis.open) return null;
  const frame = room.frame;
  const visit = frame.event?.tornado;
  const reduced = game.reducedMotion();
  if (!visit && !room.run.taken.length) return null;
  const { start, end } = room.run.span;
  const x = visit?.x ?? start.x - 3 - (end.x - start.x + 6) / 5.5;
  const flying = reduced ? [] : room.run.taken.flatMap((t) => {
    const age = (frame.index - t.frame) / 60;
    return age >= 0 && age < 3 ? [{ vehicle: t.vehicle, ...flightPose(t, age, x) }] : [];
  });
  return visit || flying.length ? { ...tornadoLook(visit?.since ?? 8, visit?.strength ?? 'strong', reduced), x, flying, strength: visit?.strength } : null;
}
export function tornadoPose(game: Game) {
  const p = tornadoFrame(game);
  if (!p) return null;
  const { shown, sky, turn, arrows, rubbish, x, flying } = p;
  return { shown, sky, turn, arrows, rubbish, x, flying: flying.map(({ x, y, heading }) => ({ x, y, heading })) };
}

/** Trial 7's widening funnel, climbing bands, lift arrows and swirling debris, split around the bridge. */
export function drawTornado(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, front: boolean, floor?: number): boolean {
  const p = tornadoFrame(game);
  if (!p?.shown) return false;
  const { x, shown, turn, sky, arrows, rubbish, strength } = p;
  const z = camera.zoom;
  const deck = camera.worldToScreen({ x, y: game.destroy!.run.span.start.y });
  const bottom = Number.isFinite(floor) ? floor! : deck.y + 3 * z;
  const height = Math.max(z, bottom);
  const depth = Math.max(z, bottom - deck.y);
  // A curve: narrow rounded tip, 6 m wide at the road, flaring into the cloud.
  const half = (y: number) => {
    const u = (bottom - y) / depth;
    return z * (u < 1 ? 0.35 + 2.65 * u ** 1.7 : 3 + 2.2 * (1 - Math.exp(-(u - 1) * 2)));
  };
  // It leans from side to side about the road: a straight lean, so both edges keep their curve.
  const centre = (y: number) => deck.x + Math.sin(turn * 2.6) * 0.25 * z * ((bottom - y) / depth - 1);
  ctx.save();
  ctx.globalAlpha = shown;
  if (!front) {
    ctx.globalAlpha = sky;
    ctx.fillStyle = c.sky;
    ctx.fillRect(0, 0, camera.viewport.width, camera.viewport.height);
    ctx.globalAlpha = shown * 0.85;
    ctx.beginPath();
    for (const side of [-1, 1]) for (let i = 0; i <= 48; i++) {
      const y = bottom - height * (side === -1 ? i : 48 - i) / 48;
      ctx.lineTo(centre(y) + side * half(y), y);
    }
    ctx.quadraticCurveTo(centre(bottom), bottom + half(bottom) * 1.6, centre(bottom) - half(bottom), bottom);
    ctx.closePath();
    ctx.fillStyle = c.funnel;
    ctx.fill();
    ctx.strokeStyle = c.funnel;
    ctx.globalAlpha = shown * 0.3;
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    for (let i = 0; i < 15; i++) {
      const y = bottom - ((i / 15 + turn * 0.22) % 1) * height;
      const h = half(y);
      ctx.beginPath();
      ctx.ellipse(centre(y), y, h, Math.max(3, h * 0.2), 0, 0.12, Math.PI - 0.12);
      ctx.strokeStyle = i % 2 ? c.light : c.dark;
      ctx.lineWidth = 3;
      ctx.globalAlpha = shown * 0.65;
      ctx.stroke();
    }
    if (arrows) for (let i = 0; i < 7; i++) {
      const u = (i * 0.37 + turn * 1.5) % 1;
      const ax = deck.x + (i / 6 - 0.5) * 5 * z, ay = deck.y + (1.3 - u * 3.4) * z;
      ctx.globalAlpha = shown * (0.25 + 0.75 * Math.sin(u * Math.PI));
      ctx.beginPath();
      ctx.moveTo(ax, ay + z * 0.75); ctx.lineTo(ax, ay); ctx.lineTo(ax - 6, ay + 9);
      ctx.moveTo(ax, ay); ctx.lineTo(ax + 6, ay + 9);
      ctx.strokeStyle = c.dark; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = c.arrows; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.globalAlpha = shown;
    if (rubbish) {
      for (let i = 0; i < 18; i++) {
        const y = bottom - ((i * 0.37 + turn * 0.24) % 1) * height, a = turn * 6 + i * 2.1;
        ctx.save();
        ctx.translate(centre(y) + Math.cos(a) * half(y), y + Math.sin(a) * half(y) * 0.24);
        ctx.rotate(a);
        ctx.fillStyle = i % 3 ? c.planks : c.leaves;
        ctx.fillRect(-8, -3, 16, 6);
        ctx.strokeStyle = c.dark; ctx.lineWidth = 1; ctx.strokeRect(-8, -3, 16, 6);
        ctx.restore();
      }
      ctx.fillStyle = c.dust;
      ctx.globalAlpha = shown * 0.7;
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(deck.x + Math.cos(turn * 4 + i) * z * 1.5, bottom - 6 + Math.sin(turn * 4 + i) * 6, z * 0.4, 0, 7);
        ctx.fill();
      }
      if (strength === 'extreme' && turn > 3 && turn < 5) {
        const a = (turn - 3) * Math.PI;
        ctx.globalAlpha = shown;
        ctx.font = `${Math.max(24, z * 1.3)}px sans-serif`;
        ctx.fillText('🐄', deck.x + Math.cos(a) * z * 3, deck.y - (turn - 2) * z);
      }
    }
  }
  ctx.restore();
  return true;
}
