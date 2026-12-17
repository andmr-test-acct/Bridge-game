// The solution guide as drawn (M8; AC-M8-13): hint 3's part of the reference, or hint 4's whole reference, as dashed
// lines in each member's material colour over a dark dashed outline, drawn on top of the player's bridge. A guide
// member that one of the player's members already matches (same place, same material) fades. Positions are screen
// pixels; the hook reports them, and drawDesign draws them.
import type { Vec2 } from '../core/geometry';
import { MATERIALS } from '../core/materials';
import type { Game } from '../game';
import { guideParts, referencePositions, referenceOf } from '../learning/solution';
import type { Camera } from './camera';
import { guideColour } from './looks';
import { drawPierWater } from './pier-water';

/** The dark outline under each dash, and the colour of the joint rings. */
export const GUIDE_OUTLINE = '#111827';
/** The outline is this much wider than the dash (px). */
export const GUIDE_OUTLINE_EXTRA = 2;
/** 10 px dashes with 6 px gaps. */
export const GUIDE_DASH: readonly number[] = [10, 6];
export const GUIDE_ALPHA = 0.9;
export const GUIDE_MATCHED_ALPHA = 0.25;
/** A guide member or joint is matched when yours is this close (m). */
export const GUIDE_MATCH_TOLERANCE = 0.01;

/** "Why this works" marks the members its facts name with a halo in this colour (M9, AC-M9-16). */
export const GUIDE_HIGHLIGHT = '#ffd54f';
/** The halo is this much wider than the member's dark outline (px). */
export const GUIDE_HIGHLIGHT_EXTRA = 6;
/** A soil anchor named as the highest load is ringed (px). */
export const GUIDE_HIGHLIGHT_RING_RADIUS = 11;
export const GUIDE_HIGHLIGHT_RING_WIDTH = 3.5;

const GUIDE_ROAD_WIDTH_PX = 4;
const GUIDE_MEMBER_WIDTH_PX = 3;
const RING_RADIUS_PX = 6;
const RING_WIDTH_PX = 2.5;
/** The see-through pier's fill. */
const PIER_ALPHA = 0.4;
const PIER_COLOUR = '#9ca3af';

export interface DrawnOverlayMember {
  id: string;
  material: string;
  from: Vec2;
  to: Vec2;
  /** The member's material colour, '#rrggbb'. */
  colour: string;
  /** The dark dashed outline drawn under the dash. */
  outline: { colour: string; width: number };
  /** 0.9, or 0.25 when matched. */
  alpha: number;
  /** Line width in px: 4 for road, 3 for the other materials. */
  width: number;
  dash: number[];
  /** One of your members, of the same material, has ends at this member's two end positions (either order). */
  matched: boolean;
  /** Named by an open "Why this works" fact (M9). */
  highlighted: boolean;
  /** The solid halo under a highlighted member's outline and dash; null otherwise. */
  halo: null | { colour: string; width: number };
}

export interface DrawnOverlay {
  kind: 'partial' | 'full';
  members: DrawnOverlayMember[];
  /** Hollow rings at the joints of the members shown. */
  joints: { id: string; at: Vec2; matched: boolean; colour: string }[];
  /** See-through piers: the ones the members shown attach to, that the player hasn't bought. */
  piers: string[];
  /** The soil anchors ringed as the highest load (M9). */
  anchors: string[];
}

const near = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.y - b.y) <= GUIDE_MATCH_TOLERANCE + 1e-9;

/** The guide as it is drawn now, or null whenever it isn't (guide off, Force Analysis, Test mode, result, replay). */
export function overlayShapes(game: Game, camera: Camera): DrawnOverlay | null {
  const kind = game.guideShown;
  if (kind === 'off') return null;
  const parts = guideParts(game.level, kind);
  const ref = referenceOf(game.level);
  if (!parts || !ref) return null;
  const pos = referencePositions(game.level, ref);
  const s = (id: string) => camera.worldToScreen(pos.get(id)!);

  // What the player has built: each member's end positions and material, and every joint, anchor and bought pier.
  const mine = game.editor.positions();
  const design = game.editor.design;
  const built = design.members.map((m) => ({ a: mine.get(m.a)!, b: mine.get(m.b)!, material: m.material }));
  const points = [...mine.values()];
  const named = game.whyOpen ? game.why()?.highlighted : undefined;

  return {
    kind,
    members: parts.members.map((m) => {
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      const matched = built.some((q) => q.material === m.material && ((near(q.a, a) && near(q.b, b)) || (near(q.a, b) && near(q.b, a))));
      const width = MATERIALS[m.material].deck ? GUIDE_ROAD_WIDTH_PX : GUIDE_MEMBER_WIDTH_PX;
      const highlighted = !!named?.members.includes(m.id);
      return {
        id: m.id,
        material: m.material,
        from: s(m.a),
        to: s(m.b),
        colour: guideColour(m.material),
        outline: { colour: GUIDE_OUTLINE, width: width + GUIDE_OUTLINE_EXTRA },
        // A highlighted member is always clearly visible, even one you've already built (it stays `matched`).
        alpha: matched && !highlighted ? GUIDE_MATCHED_ALPHA : GUIDE_ALPHA,
        width,
        dash: [...GUIDE_DASH],
        matched,
        highlighted,
        halo: highlighted ? { colour: GUIDE_HIGHLIGHT, width: width + GUIDE_OUTLINE_EXTRA + GUIDE_HIGHLIGHT_EXTRA } : null,
      };
    }),
    joints: parts.joints.map((j) => ({ id: j.id, at: s(j.id), matched: points.some((p) => near(p, j)), colour: GUIDE_OUTLINE })),
    piers: parts.piers.filter((id) => !game.editor.isPierBought(id)),
    anchors: (named?.anchors ?? []).filter((id) => game.level.anchors.some((a) => a.id === id)),
  };
}

/** The see-through piers: drawn before the player's members, so a filled pier never covers the bridge. */
export function drawOverlayPiers(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, overlay: DrawnOverlay): void {
  ctx.save();
  for (const id of overlay.piers) {
    const slot = game.level.pierSlots?.find((p) => p.id === id);
    if (!slot) continue;
    const tl = camera.worldToScreen({ x: slot.x - 0.5, y: slot.y });
    const br = camera.worldToScreen({ x: slot.x + 0.5, y: slot.bottomY });
    ctx.globalAlpha = PIER_ALPHA;
    ctx.fillStyle = PIER_COLOUR;
    ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
    drawPierWater(ctx, camera, game.level, { x: tl.x, y: tl.y, w: br.x - tl.x, h: br.y - tl.y });
  }
  ctx.restore();
}

/** The guide's dashed members and joint rings: drawn after the player's bridge, so it is never hidden by it. */
export function drawOverlayLines(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, overlay: DrawnOverlay): void {
  ctx.save();
  // The highlight halos first (solid, under the outline and dash), all before any of the guide's dashes.
  ctx.lineCap = 'butt';
  ctx.setLineDash([]);
  for (const m of overlay.members) {
    if (!m.halo) continue;
    ctx.globalAlpha = GUIDE_ALPHA;
    ctx.strokeStyle = m.halo.colour;
    ctx.lineWidth = m.halo.width;
    ctx.beginPath();
    ctx.moveTo(m.from.x, m.from.y);
    ctx.lineTo(m.to.x, m.to.y);
    ctx.stroke();
  }
  for (const m of overlay.members) {
    ctx.globalAlpha = m.alpha;
    ctx.setLineDash(m.dash);
    for (const [colour, width] of [
      [m.outline.colour, m.outline.width],
      [m.colour, m.width],
    ] as const) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(m.from.x, m.from.y);
      ctx.lineTo(m.to.x, m.to.y);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  for (const j of overlay.joints) {
    ctx.globalAlpha = j.matched ? GUIDE_MATCHED_ALPHA : GUIDE_ALPHA;
    ctx.strokeStyle = j.colour;
    ctx.lineWidth = RING_WIDTH_PX;
    ctx.beginPath();
    ctx.arc(j.at.x, j.at.y, RING_RADIUS_PX, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Soil anchors named as the highest load, after the joint rings.
  for (const id of overlay.anchors) {
    const a = game.level.anchors.find((q) => q.id === id);
    if (!a) continue;
    const at = camera.worldToScreen(a);
    ctx.globalAlpha = GUIDE_ALPHA;
    ctx.strokeStyle = GUIDE_HIGHLIGHT;
    ctx.lineWidth = GUIDE_HIGHLIGHT_RING_WIDTH;
    ctx.beginPath();
    ctx.arc(at.x, at.y, GUIDE_HIGHLIGHT_RING_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
