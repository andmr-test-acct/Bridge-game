// S9: draw the recorded bodies, not a second simulation. Brown rocks at Strong and Severe; Extreme's surprise meteor.
import type { Game } from '../game';
import { LANDINGS, METEOR_LANDS, ROCK, launch, SCATTER } from '../physics/events/rock';
import type { Camera } from './camera';

type C = CanvasRenderingContext2D;
export const ROCK_COLOURS = { rock: '#5e4222', meteor: '#8a76a0', trail: '#ff74c8', glow: '#fff0fa' };
export const ROCK_SIZE = { strong: 0.4, severe: 0.6, extreme: 0.7 };
const { rock, meteor, trail, glow } = ROCK_COLOURS;
const INK = '#1e1b2e';
const fall = Math.sqrt(2 * ROCK.drop / 9.81);
const radii = { strong: launch('strong', 0, 1)[0].r, severe: launch('severe', 0, 1)[0].r, extreme: launch('extreme', 0, 1)[0].r };

export function strikeLook(sinceHit: number, reduceMotion: boolean) {
  return { meteor: Math.max(0, 1 - sinceHit * 2), flash: reduceMotion ? 0 : Math.max(0, 0.75 * (1 - sinceHit * 2)) };
}

/** The same pose for drawing and the test hook, live or replaying. */
export function rockPose(game: Game) {
  const run = game.destroy?.run;
  const frame = game.replay?.player.current();
  const visit = frame?.event?.rocks;
  if (!run || !visit || game.destroy!.view === 'edit') return null;
  const strength = visit.meteor ? 'extreme' : run.strengthAt(frame!.index) === 'strong' ? 'strong' : 'severe';
  const size = ROCK_SIZE[strength];
  const { start, end } = run.span;
  const x = run.spot.at;
  const ring = { x, y: start.y + (end.y - start.y) * (x - start.x) / (end.x - start.x) };
  const warning = run.disaster !== 'quake' && visit.since < (visit.meteor ? METEOR_LANDS : LANDINGS[2]);
  const previous = visit.meteor && visit.bodies[0].hit !== null ? (game.destroy!.clip?.frames ?? run.history.frames).findLast((f) => f.index < frame!.index)?.event?.rocks?.bodies[0] : undefined;
  const stopped = previous && previous.x === visit.bodies[0].x && previous.y === visit.bodies[0].y;
  const bodies = visit.bodies.map((b, k) => ({
    x: b.x, y: b.y + size / 2 - radii[strength], size, hit: b.hit,
    shown: visit.since >= (visit.meteor ? 0 : LANDINGS[k] - fall) && b.y > -30 && (b.hit === null || b.hit <= (stopped ? 0.5 : 2)),
  }));
  return { meteor: visit.meteor, ring, warning, bodies };
}

function stone(ctx: C, r: number, fill: string, spin: number) {
  ctx.rotate(spin);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, d = r * (0.82 + 0.18 * ((i * 5) % 3) / 2);
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** Shadow on the highest unbroken piece at the target, from the frame on show. */
function topAt(game: Game, x: number) {
  const { sim } = game.destroy!.run;
  const frame = game.replay!.player.current();
  let top = -Infinity;
  game.editor.design.members.forEach((m, i) => {
    if (frame.broken[i]) return;
    const a = sim.nodes.indexOf(m.a) * 2, b = sim.nodes.indexOf(m.b) * 2;
    const ax = frame.joints[a], bx = frame.joints[b], u = (x - ax) / (bx - ax);
    if (u >= 0 && u <= 1) top = Math.max(top, frame.joints[a + 1] * (1 - u) + frame.joints[b + 1] * u);
  });
  return top;
}

export function drawRocks(ctx: C, camera: Camera, game: Game, reduced: boolean) {
  const pose = rockPose(game);
  if (!pose) return;
  const visit = game.replay!.player.current().event!.rocks!;
  const z = camera.zoom;
  pose.bodies.forEach((b, i) => {
    const target = visit.aim + (pose.meteor ? 0 : SCATTER[i]);
    const top = pose.warning ? topAt(game, target) : -Infinity;
    const p = camera.worldToScreen(b);
    const at = camera.worldToScreen({ x: target, y: Number.isFinite(top) ? top : pose.ring.y });
    const r = b.size * z / 2;
    ctx.save();
    if (pose.warning && b.hit === null && visit.since < (pose.meteor ? METEOR_LANDS : LANDINGS[i])) {
      const k = Math.max(0, 1 - ((pose.meteor ? METEOR_LANDS : LANDINGS[i]) - visit.since) / 1.6);
      if (Number.isFinite(top)) {
        ctx.beginPath();
        ctx.ellipse(at.x, at.y, (0.3 + 0.35 * k) * z, 0.1 * z, 0, 0, 7);
        ctx.fillStyle = `rgba(30,27,46,${0.15 + 0.35 * k})`;
        ctx.fill();
      }
      if (!reduced) {
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(at.x, at.y - 8);
        ctx.lineTo(p.x, b.shown ? p.y : at.y - ROCK.drop * z);
        for (const [colour, width] of [['#fff', 5], [pose.meteor ? trail : INK, 2.5]] as const) {
          ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }
    if (b.shown) {
      ctx.translate(p.x, p.y);
      if (pose.meteor && !reduced && b.hit === null) {
        const angle = Math.atan2(p.y - at.y, p.x - at.x);
        const x = Math.cos(angle) * 7 * z, y = Math.sin(angle) * 7 * z;
        const g = ctx.createLinearGradient(0, 0, x, y);
        g.addColorStop(0, glow); g.addColorStop(0.25, trail); g.addColorStop(1, 'rgba(255,116,200,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-y * r / (7 * z), x * r / (7 * z)); ctx.lineTo(x, y);
        ctx.lineTo(y * r / (7 * z), -x * r / (7 * z)); ctx.fill();
      }
      if (pose.meteor && b.hit !== null) {
        const look = strikeLook(b.hit, reduced);
        if (look.flash) {
          ctx.globalAlpha = look.flash;
          ctx.beginPath(); ctx.arc(0, 0, (0.6 + b.hit * 4) * z, 0, 7);
          ctx.fillStyle = glow; ctx.fill(); ctx.strokeStyle = trail; ctx.lineWidth = 6; ctx.stroke();
          ctx.globalAlpha = 1;
        }
        // A stopped meteor lingers briefly on the piece rather than vanishing in the flash.
        if (b.hit <= 0.5) ctx.globalAlpha = Math.max(look.meteor, 0.5);
      }
      stone(ctx, r, pose.meteor ? meteor : rock, visit.bodies[i].spin);
    }
    ctx.restore();
  });
}

/** The chooser never reveals the meteor; the result card can. */
export function rockIcon(isMeteor: boolean, size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size * 2;
  canvas.style.width = canvas.style.height = size + 'px';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  ctx.scale(size / 20, size / 20);
  const one = (x: number, y: number, r: number, fill: string, spin: number) => {
    ctx.save(); ctx.translate(x, y); stone(ctx, r, fill, spin); ctx.restore();
  };
  if (isMeteor) {
    ctx.fillStyle = trail;
    ctx.beginPath(); ctx.moveTo(3, 3); ctx.lineTo(32, 18); ctx.lineTo(18, 32); ctx.fill();
    one(25, 25, 10, meteor, 0.3);
  } else {
    one(13, 11, 7, rock, 0.2); one(27, 18, 6, rock, 1.1); one(16, 29, 8, rock, 2);
  }
  return canvas;
}
