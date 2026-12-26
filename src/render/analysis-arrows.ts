// Screen geometry of Force Analysis arrows (reactions, and the free body diagram
// of the selected joint). Pure, so the renderer and the test hook agree exactly.
import type { Vec2 } from '../core/geometry';
import type { Game } from '../game';
import type { Camera } from './camera';

export interface DrawnArrow {
  kind: 'member' | 'load' | 'reaction';
  id: string;
  from: Vec2;
  to: Vec2;
  /** Arrowhead length in px, drawn at `to`. */
  head: number;
  /** Drawn highlighted (hovered row or member, AC-M4-24). */
  highlighted: boolean;
  /** A soil anchor's reaction above its pull-out capacity: drawn in the danger colour (AC-M5-28). */
  overloaded: boolean;
}

/** Longest arrow in each group, in CSS px. */
const FBD_MAX_PX = 80;
const REACTION_MAX_PX = 55;
const MIN_PX = 6;
/** Arrowheads: large enough to read the direction at a glance (AC-M4-22). */
export const FBD_HEAD_PX = 13;
export const REACTION_HEAD_PX = 11;

function scaled(vx: number, vy: number, k: number): { dx: number; dy: number } {
  const mag = Math.hypot(vx, vy);
  if (mag === 0) return { dx: 0, dy: 0 };
  const len = Math.max(MIN_PX, mag * k);
  return { dx: (vx / mag) * len, dy: (-vy / mag) * len }; // screen y points down
}

export function analysisArrows(game: Game, camera: Camera): DrawnArrow[] {
  const view = game.analysis;
  const r = view.stableResult;
  if (!r || view.simple) return []; // the first two views have none (AC-M23-65)
  const pos = game.editor.positions();
  const selected = view.selectedJoint();
  const hl = view.highlight();
  const isHl = (kind: DrawnArrow['kind'], id: string) => !!hl && hl.kind === kind && hl.id === id;
  const out: DrawnArrow[] = [];

  const reactions = Object.entries(r.reactions).filter(([id]) => id !== selected);
  const maxR = Math.max(0, ...reactions.map(([, v]) => Math.hypot(v.fx, v.fy)));
  for (const [id, v] of reactions) {
    if (maxR === 0 || (v.fx === 0 && v.fy === 0)) continue;
    const to = camera.worldToScreen(pos.get(id)!);
    const { dx, dy } = scaled(v.fx, v.fy, REACTION_MAX_PX / maxR);
    out.push({ kind: 'reaction', id, from: { x: to.x - dx, y: to.y - dy }, to, head: REACTION_HEAD_PX, highlighted: false, overloaded: (v.utilisation ?? 0) > 1 });
  }

  const fbd = selected ? view.freeBody(selected) : null;
  if (fbd) {
    const at = camera.worldToScreen(pos.get(fbd.joint)!);
    const maxF = Math.max(0, ...fbd.arrows.map((a) => Math.hypot(a.fx, a.fy)));
    for (const a of fbd.arrows) {
      if (maxF === 0 || (a.fx === 0 && a.fy === 0)) continue;
      const { dx, dy } = scaled(a.fx, a.fy, FBD_MAX_PX / maxF);
      const overloaded = a.kind === 'reaction' && (r.reactions[a.id]?.utilisation ?? 0) > 1;
      // Member forces start at the joint; loads and reactions point into it.
      out.push(
        a.kind === 'member'
          ? { kind: a.kind, id: a.id, from: at, to: { x: at.x + dx, y: at.y + dy }, head: FBD_HEAD_PX, highlighted: isHl(a.kind, a.id), overloaded: false }
          : { kind: a.kind, id: a.id, from: { x: at.x - dx, y: at.y - dy }, to: at, head: FBD_HEAD_PX, highlighted: isHl(a.kind, a.id), overloaded },
      );
    }
  }
  return out;
}
