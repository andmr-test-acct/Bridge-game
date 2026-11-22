// The solution guide as drawn (M8; AC-M8-13): the see-through reference (hint 4) or the part of it hint 3 shows.
// Positions are screen pixels; the hook reports them, and drawDesign draws them after the terrain, build area and pier
// slots and before the player's members.
import type { Vec2 } from '../core/geometry';
import { MATERIALS } from '../core/materials';
import type { Game } from '../game';
import { guideParts, referencePositions, referenceOf } from '../learning/solution';
import type { Camera } from './camera';

export const GUIDE_ALPHA = 0.4;
const GUIDE_ROAD_WIDTH_PX = 8;
const GUIDE_MEMBER_WIDTH_PX = 5;

export interface DrawnOverlayMember {
  id: string;
  material: string;
  from: Vec2;
  to: Vec2;
  /** The material's colour, '#rrggbb'. */
  colour: string;
  alpha: number;
  width: number;
}

export interface DrawnOverlay {
  kind: 'partial' | 'full';
  members: DrawnOverlayMember[];
  /** Hollow rings at the joints of the members shown. */
  joints: { id: string; at: Vec2 }[];
  /** See-through piers: the ones the members shown attach to, that the player hasn't bought. */
  piers: string[];
}

/** The guide as it is drawn now, or null whenever it isn't (guide off, Force Analysis, Test mode, result, replay). */
export function overlayShapes(game: Game, camera: Camera): DrawnOverlay | null {
  const kind = game.guideShown;
  if (kind === 'off') return null;
  const parts = guideParts(game.level, kind);
  const ref = referenceOf(game.level);
  if (!parts || !ref) return null;
  const pos = referencePositions(game.level, ref);
  const s = (id: string) => camera.worldToScreen(pos.get(id)!);
  return {
    kind,
    members: parts.members.map((m) => ({
      id: m.id,
      material: m.material,
      from: s(m.a),
      to: s(m.b),
      colour: MATERIALS[m.material].colour,
      alpha: GUIDE_ALPHA,
      width: MATERIALS[m.material].deck ? GUIDE_ROAD_WIDTH_PX : GUIDE_MEMBER_WIDTH_PX,
    })),
    joints: parts.joints.map((j) => ({ id: j.id, at: s(j.id) })),
    piers: parts.piers.filter((id) => !game.editor.isPierBought(id)),
  };
}

/** Draw the guide: see-through piers, members, then hollow joint rings. */
export function drawOverlay(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, overlay: DrawnOverlay): void {
  ctx.save();
  ctx.lineCap = 'round';
  for (const id of overlay.piers) {
    const slot = game.level.pierSlots?.find((p) => p.id === id);
    if (!slot) continue;
    const tl = camera.worldToScreen({ x: slot.x - 0.5, y: slot.y });
    const br = camera.worldToScreen({ x: slot.x + 0.5, y: slot.bottomY });
    ctx.globalAlpha = GUIDE_ALPHA;
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  }
  for (const m of overlay.members) {
    ctx.globalAlpha = m.alpha;
    ctx.strokeStyle = m.colour;
    ctx.lineWidth = m.width;
    ctx.beginPath();
    ctx.moveTo(m.from.x, m.from.y);
    ctx.lineTo(m.to.x, m.to.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  for (const j of overlay.joints) {
    ctx.beginPath();
    ctx.arc(j.at.x, j.at.y, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
