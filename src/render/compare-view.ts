// Draws one pane of the compare view (M9, AC-M9-17): the level's terrain and a design in Force Analysis colours,
// with the vehicle under the load case, or plainly with its free joints ringed when the design is unstable.
import { positionsOf, type Design } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { anchorsWithPiers, type LevelSpec } from '../core/level';
import type { CompareFigures } from '../learning/compare';
import type { Camera } from './camera';
import { DESIGN_COLOURS } from './design-renderer';
import { anchorSizePx, INK, jointRadiusPx, STRUCTURE_COLOURS } from './looks';
import { drawScenery } from './scenery-draw';
import { sceneryOf } from './scenery';
import { sceneryEnv } from './scenery-env';
import { drawPierWater } from './pier-water';
import { wholeMember } from './structure';
import { drawAnchor, drawJoint, drawMember, drawPier } from './structure-draw';
import { drawVehicle } from './vehicle-draw';
import { splitLoad, vehiclesFromWheels, type DrawnVehicle } from './vehicle-looks';
import { levelVehicle } from '../physics/static/analyse';

export function drawComparePane(ctx: CanvasRenderingContext2D, camera: Camera, level: LevelSpec, design: Design, figures: CompareFigures, dpr: number, highlighted: readonly string[] = []): DrawnVehicle[] {
  // Each pane draws its own level's scenery, washed, with no grid and no crossings (AC-M14-23, 24); the main canvas's record is left alone.
  const env = sceneryEnv();
  drawScenery(ctx, camera, level, sceneryOf(level, camera, { look: 'compare', clock: env.clock, reducedMotion: env.reducedMotion, gridSize: 1, coarsePointer: env.coarsePointer }), dpr, { record: false });
  const s = (p: Vec2) => camera.worldToScreen(p);
  const anchors = anchorsWithPiers(level, design.piers);
  const pos = positionsOf(design, anchors);

  // Bought piers, as solid blocks under their tops.
  for (const slot of level.pierSlots ?? []) {
    if (!design.piers?.includes(slot.id)) continue;
    const tl = s({ x: slot.x - 0.5, y: slot.y });
    const br = s({ x: slot.x + 0.5, y: slot.bottomY });
    const box = { x: tl.x, y: tl.y, w: br.x - tl.x, h: br.y - tl.y };
    drawPier(ctx, { id: slot.id, state: 'bought', tag: null, depthTag: null, tagBox: null, box, water: null, dashed: false, fill: STRUCTURE_COLOURS.concrete, alpha: 1, outline: { colour: INK, width: 2 } }, box);
    drawPierWater(ctx, camera, level, box);
  }

  const info = new Map(figures.members.map((m) => [m.id, m]));
  const zoom = camera.zoom;
  const drawn = design.members.flatMap((m) => {
    const a = pos.get(m.a);
    const b = pos.get(m.b);
    if (!a || !b) return [];
    const i = info.get(m.id);
    return [
      wholeMember({
        id: m.id,
        material: m.material,
        look: i ? 'fa' : 'build',
        from: s(a),
        to: s(b),
        zoom,
        fill: i ? (i.dashed ? '#9e9e9e' : i.colour) : undefined,
        extra: i && i.utilisation > 1 ? 4 : 0,
        dashed: !!i?.dashed,
        utilisation: i?.utilisation,
      }),
    ];
  });
  // Members whose material differs from the solution's: a solid highlight 10 px wider than the member, under it.
  for (const m of drawn) drawMember(ctx, m, highlighted.includes(m.id ?? '') ? [{ colour: DESIGN_COLOURS.highlight, extra: 10 }] : []);

  for (const a of anchors) {
    const ground = level.anchors.some((q) => q.id === a.id) ? (a.type ?? 'rock') : 'pier';
    drawAnchor(ctx, { id: a.id, at: s(a), symbol: a.support === 'roller' ? 'roller' : 'pin', ground, size: anchorSizePx(zoom), tag: null, loose: false });
  }
  for (const j of design.joints) drawJoint(ctx, { id: j.id, at: s(j), radius: jointRadiusPx(zoom), fill: '#ffffff', ring: { colour: INK, width: 2 } });

  // Free joints, ringed, when the design can fold.
  for (const id of figures.freeJoints) {
    const p = pos.get(id);
    if (!p) continue;
    ctx.beginPath();
    ctx.arc(s(p).x, s(p).y, Math.max(11, jointRadiusPx(zoom) + 4), 0, Math.PI * 2);
    ctx.strokeStyle = DESIGN_COLOURS.invalid;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  const vehicles = figures.vehicle ? vehiclesFromWheels(splitLoad(levelVehicle(level).id, figures.vehicle.wheels), camera, 'compare') : [];
  for (const v of vehicles) drawVehicle(ctx, v);
  return vehicles;
}
