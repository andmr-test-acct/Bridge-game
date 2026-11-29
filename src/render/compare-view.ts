// Draws one pane of the compare view (M9, AC-M9-17): the level's terrain and a design in Force Analysis colours,
// with the vehicle under the load case, or plainly with its free joints ringed when the design is unstable.
import { positionsOf, type Design } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { anchorsWithPiers, sceneOf, type LevelSpec } from '../core/level';
import { MATERIALS } from '../core/materials';
import type { CompareFigures } from '../learning/compare';
import type { Camera } from './camera';
import { DESIGN_COLOURS, drawVehicle } from './design-renderer';
import { drawScene } from './renderer';

const MEMBER_WIDTH_PX = 5;
const ROAD_WIDTH_PX = 8;

export function drawComparePane(ctx: CanvasRenderingContext2D, camera: Camera, level: LevelSpec, design: Design, figures: CompareFigures, dpr: number, highlighted: readonly string[] = []): void {
  drawScene(ctx, camera, sceneOf(level), dpr);
  const s = (p: Vec2) => camera.worldToScreen(p);
  const anchors = anchorsWithPiers(level, design.piers);
  const pos = positionsOf(design, anchors);

  // Bought piers, as solid blocks under their tops.
  for (const slot of level.pierSlots ?? []) {
    if (!design.piers?.includes(slot.id)) continue;
    const tl = s({ x: slot.x - 0.5, y: slot.y });
    const br = s({ x: slot.x + 0.5, y: slot.bottomY });
    ctx.fillStyle = DESIGN_COLOURS.pier;
    ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
    ctx.strokeStyle = DESIGN_COLOURS.anchor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  }

  const info = new Map(figures.members.map((m) => [m.id, m]));
  ctx.save();
  ctx.lineCap = 'round';
  // Members whose material differs from the solution's: a solid highlight 10 px wider than the member, under it.
  for (const m of design.members) {
    const a = pos.get(m.a);
    const b = pos.get(m.b);
    if (!a || !b || !highlighted.includes(m.id)) continue;
    ctx.strokeStyle = DESIGN_COLOURS.highlight;
    ctx.lineWidth = (MATERIALS[m.material].deck ? ROAD_WIDTH_PX : MEMBER_WIDTH_PX) + 10;
    ctx.beginPath();
    ctx.moveTo(s(a).x, s(a).y);
    ctx.lineTo(s(b).x, s(b).y);
    ctx.stroke();
  }
  for (const m of design.members) {
    const a = pos.get(m.a);
    const b = pos.get(m.b);
    if (!a || !b) continue;
    const width = MATERIALS[m.material].deck ? ROAD_WIDTH_PX : MEMBER_WIDTH_PX;
    const i = info.get(m.id);
    ctx.save();
    if (i?.dashed) ctx.setLineDash([7, 6]);
    ctx.strokeStyle = i ? i.colour : MATERIALS[m.material].colour;
    ctx.lineWidth = i && i.utilisation > 1 ? width + 4 : width;
    ctx.beginPath();
    ctx.moveTo(s(a).x, s(a).y);
    ctx.lineTo(s(b).x, s(b).y);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  for (const a of anchors) {
    const p = s(a);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 2);
    ctx.lineTo(p.x - 9, p.y + 12);
    ctx.lineTo(p.x + 9, p.y + 12);
    ctx.closePath();
    ctx.fillStyle = DESIGN_COLOURS.anchor;
    ctx.fill();
  }
  for (const j of design.joints) {
    const p = s(j);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = DESIGN_COLOURS.joint;
    ctx.fill();
    ctx.strokeStyle = DESIGN_COLOURS.jointEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Free joints, ringed, when the design can fold.
  for (const id of figures.freeJoints) {
    const p = pos.get(id);
    if (!p) continue;
    ctx.beginPath();
    ctx.arc(s(p).x, s(p).y, 11, 0, Math.PI * 2);
    ctx.strokeStyle = DESIGN_COLOURS.invalid;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (figures.vehicle) drawVehicle(ctx, camera, figures.vehicle.wheels, false);
}
