// Draws the build area, members, joints, anchors and builder feedback
// (preview, selection, drag, hover, mirror axis). Call after drawScene, within
// the same transform.
import type { Vec2 } from '../core/geometry';
import type { Anchor } from '../core/level';
import { MATERIALS } from '../core/materials';
import type { Game } from '../game';
import { simMemberStyle } from '../ui/test-session';
import { analysisArrows } from './analysis-arrows';
import { analysisLabels } from './analysis-labels';
import { drawOverlayLines, drawOverlayPiers, overlayShapes } from './solution-overlay';
import type { Camera } from './camera';
import { STRESS_COLOURS } from './stress-colours';

export const DESIGN_COLOURS = {
  buildArea: '#7f9cc4',
  mirrorAxis: '#9b6bd1',
  joint: '#ffffff',
  jointEdge: '#2d3748',
  anchor: '#2d3748',
  selection: '#ffb300',
  invalid: '#d32f2f',
  hover: '#3b82f6',
  snapTarget: '#10b981',
  pier: '#9ca3af',
  pierOutline: '#6b7280',
  goal: '#e53935',
  reaction: '#2e7d32',
  load: '#37474f',
  memberArrow: '#6a1b9a',
  highlight: '#ffd54f',
  labelText: '#1f2937',
  vehicle: '#1e88e5',
};

/** The layers drawn in the last frame, in order (AC-M13-11; read by the test hook). */
let lastDrawOrder: string[] = [];
export const getDrawOrder = (): string[] => [...lastDrawOrder];
const isRoad = (material: keyof typeof MATERIALS): boolean => !!MATERIALS[material].deck;

const MEMBER_WIDTH_PX = 5;
const ROAD_WIDTH_PX = 8;

export function drawDesign(ctx: CanvasRenderingContext2D, camera: Camera, game: Game): void {
  const { editor, builder } = game;
  const level = game.level;
  const design = editor.design;
  const pos = editor.positions();
  lastDrawOrder = [];
  if (builder.drag?.valid) pos.set(builder.drag.jointId, builder.drag.to);
  const s = (p: Vec2) => camera.worldToScreen(p);

  // Build area.
  const ba = level.buildArea;
  const tl = s({ x: ba.minX, y: ba.maxY });
  const br = s({ x: ba.maxX, y: ba.minY });
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = DESIGN_COLOURS.buildArea;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);

  // Mirror axis.
  if (editor.mirror && !game.test) {
    const top = s({ x: editor.mirrorAxisX, y: ba.maxY });
    const bottom = s({ x: editor.mirrorAxisX, y: ba.minY });
    ctx.strokeStyle = DESIGN_COLOURS.mirrorAxis;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bottom.x, bottom.y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.lineCap = 'round';
  drawPiersAndGoal(ctx, camera, game);
  // The solution guide (M8, decisions 14 and 17): its see-through piers go under the player's members, its dashed
  // lines and rings on top of the whole bridge, and the building feedback on top of those.
  const guide = overlayShapes(game, camera);
  if (guide) drawOverlayPiers(ctx, camera, game, guide);

  if (game.test) {
    drawSimulation(ctx, camera, game);
    return;
  }

  // Members (selection highlight underneath). In Force Analysis, coloured by force.
  const analysis = game.analysis;
  const highlight = analysis.open ? analysis.highlight() : null;
  const vehicle = analysis.open ? analysis.vehicle() : null;
  const drawBuildMember = (m: (typeof design.members)[number]): void => {
    const a = s(pos.get(m.a)!);
    const b = s(pos.get(m.b)!);
    const width = MATERIALS[m.material].deck ? ROAD_WIDTH_PX : MEMBER_WIDTH_PX;
    if (builder.selection?.kind === 'member' && builder.selection.id === m.id) {
      line(ctx, a, b, DESIGN_COLOURS.selection, width + 6);
    }
    if (highlight?.kind === 'member' && highlight.id === m.id) line(ctx, a, b, DESIGN_COLOURS.highlight, width + 10);
    const info = analysis.memberInfo(m.id);
    if (info) {
      ctx.save();
      if (info.dashed) ctx.setLineDash([7, 6]);
      line(ctx, a, b, info.colour, info.utilisation > 1 ? width + 4 : width);
      ctx.restore();
    } else {
      line(ctx, a, b, MATERIALS[m.material].colour, width);
    }
  };
  // Road members, then the vehicle, then web members, so the stress colours around a vehicle stay visible (AC-M13-11).
  lastDrawOrder.push('road-members');
  for (const m of design.members) if (isRoad(m.material)) drawBuildMember(m);
  lastDrawOrder.push('vehicles');
  // The vehicle (vehicle and worst-case load cases).
  if (vehicle) drawVehicle(ctx, camera, vehicle.wheels, analysis.loadCase === 'envelope');
  lastDrawOrder.push('web-members');
  for (const m of design.members) if (!isRoad(m.material)) drawBuildMember(m);

  // Anchors: a pin is a triangle; a roller is a triangle on two wheels over a ground line.
  const anchors = game.editor.anchors();
  for (const { id, symbol } of anchorSymbols(anchors)) {
    const p = s(anchors.find((a) => a.id === id)!);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 2);
    ctx.lineTo(p.x - 9, p.y + 12);
    ctx.lineTo(p.x + 9, p.y + 12);
    ctx.closePath();
    ctx.fillStyle = DESIGN_COLOURS.anchor;
    ctx.fill();
    if (symbol === 'roller') {
      circle(ctx, { x: p.x - 5, y: p.y + 16 }, 3.5, '#ffffff', DESIGN_COLOURS.anchor, 1.5);
      circle(ctx, { x: p.x + 5, y: p.y + 16 }, 3.5, '#ffffff', DESIGN_COLOURS.anchor, 1.5);
      line(ctx, { x: p.x - 12, y: p.y + 20.5 }, { x: p.x + 12, y: p.y + 20.5 }, DESIGN_COLOURS.anchor, 2);
    }
    if (builder.selection?.kind === 'joint' && builder.selection.id === id) circle(ctx, p, 9, null, DESIGN_COLOURS.selection, 3);
  }

  // Joints.
  for (const j of design.joints) {
    const p = s(pos.get(j.id)!);
    if (builder.selection?.kind === 'joint' && builder.selection.id === j.id) circle(ctx, p, 9, null, DESIGN_COLOURS.selection, 3);
    circle(ctx, p, 4.5, DESIGN_COLOURS.joint, DESIGN_COLOURS.jointEdge, 1.5);
  }

  // The guide's dashed members and rings, over the bridge; then what See it marks, so the guide never hides it (M9).
  if (guide) drawOverlayLines(ctx, camera, game, guide);
  drawFocus(ctx, camera, game, pos);

  // Placement preview.
  if (builder.placing && builder.preview) {
    const a = s(builder.placing.from);
    const b = s(builder.preview.to);
    ctx.save();
    if (builder.preview.valid) {
      ctx.globalAlpha = 0.55;
      line(ctx, a, b, MATERIALS[builder.material].colour, MATERIALS[builder.material].deck ? ROAD_WIDTH_PX : MEMBER_WIDTH_PX);
    } else {
      ctx.setLineDash([8, 6]);
      line(ctx, a, b, DESIGN_COLOURS.invalid, 3);
    }
    ctx.restore();
  }

  // Invalid drag target.
  if (builder.drag && !builder.drag.valid) {
    const p = s(builder.drag.to);
    circle(ctx, p, 7, null, DESIGN_COLOURS.invalid, 2);
  }

  // Placement start and snapped cursor (Build tool).
  if (builder.placing) circle(ctx, s(builder.placing.from), 6, null, DESIGN_COLOURS.hover, 2);
  if (builder.tool === 'build' && builder.hover) {
    // What the end will connect to (AC-M12-05): a ring round a joint, or a glow along a member's span.
    const t = builder.snapTarget;
    if (t?.kind === 'joint' && pos.has(t.id)) circle(ctx, s(pos.get(t.id)!), 11, null, DESIGN_COLOURS.snapTarget, 3);
    if (t?.kind === 'member') {
      const m = design.members.find((q) => q.id === t.id);
      if (m) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        line(ctx, s(pos.get(m.a)!), s(pos.get(m.b)!), DESIGN_COLOURS.snapTarget, 14);
        ctx.restore();
        circle(ctx, s(builder.hover), 7, '#ffffff', DESIGN_COLOURS.snapTarget, 2.5);
      }
    }
    circle(ctx, s(builder.hover), 4, null, DESIGN_COLOURS.hover, 1.5);
  }

  // Force Analysis: joints free to move (unstable), then force arrows.
  const result = analysis.open ? analysis.result : null;
  if (result && !result.stable) {
    for (const id of result.freeJoints) {
      const p = pos.get(id);
      if (!p) continue;
      // A white halo (2 px wider each side) first, so the ring shows against the dark road and the ground (AC-M13-25).
      circle(ctx, s(p), FREE_RING_RADIUS, null, '#ffffff', FREE_RING_WIDTH + 4);
      circle(ctx, s(p), FREE_RING_RADIUS, null, DESIGN_COLOURS.invalid, FREE_RING_WIDTH);
    }
  }
  const fbd = analysis.selectedJoint() ? analysis.freeBody(analysis.selectedJoint()!) : null;
  for (const arrow of analysisArrows(game, camera)) {
    const colour = arrow.overloaded
      ? STRESS_COLOURS.danger
      : arrow.kind === 'reaction'
        ? DESIGN_COLOURS.reaction
        : arrow.kind === 'load'
          ? DESIGN_COLOURS.load
          : DESIGN_COLOURS.memberArrow;
    if (arrow.highlighted) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      line(ctx, arrow.from, arrow.to, DESIGN_COLOURS.highlight, 14);
      ctx.restore();
    }
    drawArrow(ctx, arrow.from, arrow.to, colour, arrow.head);
    // Label free body diagram arrows with their size.
    const f = fbd?.arrows.find((a) => a.kind === arrow.kind && a.id === arrow.id);
    if (f) {
      const mag = Math.hypot(f.fx, f.fy);
      const tip = arrow.kind === 'member' ? arrow.to : arrow.from;
      label(ctx, `${mag.toFixed(1)} kN`, tip, colour);
    }
  }

  // ID labels for what the free body diagram mentions.
  for (const l of analysisLabels(game, camera)) idLabel(ctx, l.id, l.at, l.kind === 'joint');
}

/** What See it marks (M9, AC-M9-14): a halo round members, rings round anchors, joints and points, a dashed line across a gap. */
function drawFocus(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, pos: Map<string, Vec2>): void {
  const f = game.focus;
  if (!f) return;
  const s = (p: Vec2) => camera.worldToScreen(p);
  ctx.save();
  ctx.lineCap = 'round';
  if (f.kind === 'member') {
    ctx.globalAlpha = 0.6;
    for (const id of f.ids) {
      const m = game.editor.design.members.find((q) => q.id === id);
      if (!m || !pos.has(m.a) || !pos.has(m.b)) continue;
      line(ctx, s(pos.get(m.a)!), s(pos.get(m.b)!), DESIGN_COLOURS.highlight, (MATERIALS[m.material].deck ? ROAD_WIDTH_PX : MEMBER_WIDTH_PX) + 12);
    }
  } else if (f.kind === 'anchor' || f.kind === 'joints') {
    for (const id of f.ids) if (pos.has(id)) circle(ctx, s(pos.get(id)!), 13, null, DESIGN_COLOURS.highlight, 4);
  } else if (f.kind === 'gap' && f.from && f.to) {
    ctx.setLineDash([10, 6]);
    line(ctx, s(f.from), s(f.to), DESIGN_COLOURS.highlight, 5);
    ctx.setLineDash([]);
    circle(ctx, s(f.from), 8, null, DESIGN_COLOURS.highlight, 3.5);
    circle(ctx, s(f.to), 8, null, DESIGN_COLOURS.highlight, 3.5);
  } else if (f.kind === 'point' && f.from) {
    circle(ctx, s(f.from), 14, null, DESIGN_COLOURS.highlight, 4);
  }
  ctx.restore();
}

/** Width added round a member for the replay's first-failure halo (px). */
const HALO_PX = 8;

/**
 * Test mode: the simulated bridge in live stress colours, broken members, anchors and vehicles. In the replay
 * (M7), the frame shown, with the first failure haloed and the vehicles' outlines at the moment of failure.
 */
function drawSimulation(ctx: CanvasRenderingContext2D, camera: Camera, game: Game): void {
  const replay = game.replay;
  const scene = game.resultScene?.player ? game.resultScene : null;
  const sim = replay?.player.sim ?? scene?.player?.sim ?? game.test!.sim;
  const highlight = replay ? replay.highlight : (scene?.highlight ?? null);
  const design = game.editor.design;
  const s = (p: Vec2) => camera.worldToScreen(p);
  ctx.save();
  ctx.lineCap = 'round';
  const drawSimMember = (m: (typeof design.members)[number]): void => {
    const a = s(sim.position(m.a));
    const b = s(sim.position(m.b));
    const width = MATERIALS[m.material].deck ? ROAD_WIDTH_PX : MEMBER_WIDTH_PX;
    const style = simMemberStyle(sim, m.id);
    const halo = highlight?.member === m.id;
    if (style.broken) {
      // Snapped: a short stub hanging from each end.
      const stub = (from: Vec2, to: Vec2) => ({ x: from.x + (to.x - from.x) * 0.22, y: from.y + (to.y - from.y) * 0.22 });
      if (halo) {
        line(ctx, a, stub(a, b), DESIGN_COLOURS.highlight, width - 1 + HALO_PX);
        line(ctx, b, stub(b, a), DESIGN_COLOURS.highlight, width - 1 + HALO_PX);
      }
      line(ctx, a, stub(a, b), style.colour, width - 1);
      line(ctx, b, stub(b, a), style.colour, width - 1);
    } else {
      if (halo) line(ctx, a, b, DESIGN_COLOURS.highlight, width + HALO_PX);
      line(ctx, a, b, style.colour, width);
    }
  };
  // Road members, then the vehicles (ghosts included), then web members (AC-M13-11).
  lastDrawOrder.push('road-members');
  for (const m of design.members) if (isRoad(m.material)) drawSimMember(m);
  lastDrawOrder.push('vehicles');
  if (highlight) for (const g of highlight.ghost) drawVehicle(ctx, camera, g.wheels, true);
  for (const v of sim.vehicles) drawVehicle(ctx, camera, v.wheels, false, true);
  lastDrawOrder.push('web-members');
  for (const m of design.members) if (!isRoad(m.material)) drawSimMember(m);
  ctx.restore();
  for (const { id, symbol } of anchorSymbols(game.editor.anchors())) {
    const p = s(sim.position(id));
    const loose = sim.released(id);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 2);
    ctx.lineTo(p.x - 9, p.y + 12);
    ctx.lineTo(p.x + 9, p.y + 12);
    ctx.closePath();
    ctx.fillStyle = loose ? '#ffffff' : DESIGN_COLOURS.anchor;
    ctx.fill();
    if (loose) {
      ctx.strokeStyle = DESIGN_COLOURS.invalid;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (symbol === 'roller') {
      circle(ctx, { x: p.x - 5, y: p.y + 16 }, 3.5, '#ffffff', DESIGN_COLOURS.anchor, 1.5);
      circle(ctx, { x: p.x + 5, y: p.y + 16 }, 3.5, '#ffffff', DESIGN_COLOURS.anchor, 1.5);
    }
  }
  for (const j of design.joints) circle(ctx, s(sim.position(j.id)), 4, DESIGN_COLOURS.joint, DESIGN_COLOURS.jointEdge, 1.5);
  if (highlight) {
    for (const id of highlight.joints) circle(ctx, s(sim.position(id)), 10, null, DESIGN_COLOURS.highlight, 3.5);
  }
}

/** Pier slots (dashed outline with its price, or a solid pier once bought) and the goal flag (M6). */
function drawPiersAndGoal(ctx: CanvasRenderingContext2D, camera: Camera, game: Game): void {
  const s = (p: Vec2) => camera.worldToScreen(p);
  for (const slot of game.level.pierSlots ?? []) {
    const bought = game.editor.isPierBought(slot.id);
    const tl = s({ x: slot.x - 0.5, y: slot.y });
    const br = s({ x: slot.x + 0.5, y: slot.bottomY });
    ctx.save();
    if (bought) {
      ctx.fillStyle = DESIGN_COLOURS.pier;
      ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      ctx.strokeStyle = DESIGN_COLOURS.anchor;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      // The selected pier (AC-M9-24): a 3 px outline over the fill.
      const sel = game.builder.selection;
      if (!game.test && sel?.kind === 'pier' && sel.id === slot.id) {
        ctx.strokeStyle = DESIGN_COLOURS.selection;
        ctx.lineWidth = 3;
        ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      }
    } else {
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = DESIGN_COLOURS.pierOutline;
      ctx.lineWidth = 2;
      ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      ctx.setLineDash([]);
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = DESIGN_COLOURS.pierOutline;
      ctx.fillText('Pier', (tl.x + br.x) / 2, (tl.y + br.y) / 2 - 8);
      ctx.fillText(`$${slot.cost.toLocaleString('en-US')}`, (tl.x + br.x) / 2, (tl.y + br.y) / 2 + 8);
    }
    ctx.restore();
  }
  const goal = game.level.goal;
  const road = game.level.road;
  if (goal && road) {
    const base = s({ x: goal.x, y: road.end.y });
    const top = s({ x: goal.x, y: road.end.y + 1.6 });
    line(ctx, base, top, DESIGN_COLOURS.anchor, 2);
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(top.x + 22, top.y + 8);
    ctx.lineTo(top.x, top.y + 16);
    ctx.closePath();
    ctx.fillStyle = DESIGN_COLOURS.goal;
    ctx.fill();
  }
}

/** Which symbol each anchor is drawn with (AC-M4-26). */
export function anchorSymbols(anchors: readonly Anchor[]): { id: string; symbol: 'pin' | 'roller' }[] {
  return anchors.map((a) => ({ id: a.id, symbol: a.support === 'roller' ? 'roller' : 'pin' }));
}

/** A small rounded tag centred on `at`: joints in white, members in pale yellow. */
function idLabel(ctx: CanvasRenderingContext2D, text: string, at: Vec2, joint: boolean): void {
  ctx.save();
  ctx.font = '600 11px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 8;
  const h = 16;
  ctx.fillStyle = joint ? 'rgba(255,255,255,0.95)' : 'rgba(255,248,214,0.95)';
  ctx.strokeStyle = '#9ca3af';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect?.(at.x - w / 2, at.y - h / 2, w, h, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = DESIGN_COLOURS.labelText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, at.x, at.y + 0.5);
  ctx.restore();
}

/** Arrow with a white outline so it reads over coloured members, and a clear head. */
function drawArrow(ctx: CanvasRenderingContext2D, from: Vec2, to: Vec2, colour: string, head: number): void {
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  if (len === 0) return;
  const ux = (to.x - from.x) / len;
  const uy = (to.y - from.y) / len;
  const shaftEnd = { x: to.x - ux * Math.min(head * 0.7, len), y: to.y - uy * Math.min(head * 0.7, len) };
  const headPath = () => {
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(to.x - ux * head - uy * head * 0.5, to.y - uy * head + ux * head * 0.5);
    ctx.lineTo(to.x - ux * head + uy * head * 0.5, to.y - uy * head - ux * head * 0.5);
    ctx.closePath();
  };
  // Outline first.
  line(ctx, from, shaftEnd, '#ffffff', 6);
  headPath();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Then the arrow.
  line(ctx, from, shaftEnd, colour, 3);
  headPath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function label(ctx: CanvasRenderingContext2D, text: string, at: Vec2, colour: string): void {
  ctx.save();
  ctx.font = '600 12px system-ui, sans-serif';
  const w = ctx.measureText(text).width;
  const x = at.x + 6;
  const y = at.y - 8;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(x - 3, y - 11, w + 6, 15);
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** A simple side-view vehicle sitting on its wheels; translucent when it marks the worst-case position. */
export function drawVehicle(ctx: CanvasRenderingContext2D, camera: Camera, wheels: Vec2[], ghost: boolean, solid = false): void {
  if (!wheels.length) return;
  const r = 0.3; // wheel radius (m)
  const front = wheels[0];
  const rear = wheels[wheels.length - 1];
  const s = (p: Vec2) => camera.worldToScreen(p);
  ctx.save();
  // See-through in Force Analysis, so the members behind it stay readable; nearly solid in Test mode.
  ctx.globalAlpha = solid ? 0.9 : ghost ? 0.4 : 0.55;
  // Body: from 0.6 m behind the rear axle to 0.6 m ahead of the front, sitting above the wheels.
  const corners = [
    { x: rear.x - 0.6, y: rear.y + r },
    { x: front.x + 0.6, y: front.y + r },
    { x: front.x + 0.6, y: front.y + r + 0.7 },
    { x: rear.x - 0.6, y: rear.y + r + 0.7 },
  ].map(s);
  ctx.beginPath();
  corners.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)));
  ctx.closePath();
  ctx.fillStyle = DESIGN_COLOURS.vehicle;
  ctx.fill();
  if (ghost) {
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#0d47a1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const w of wheels) circle(ctx, s({ x: w.x, y: w.y + r }), r * camera.zoom, '#263238', '#000000', 1);
  ctx.restore();
}

function line(ctx: CanvasRenderingContext2D, a: Vec2, b: Vec2, colour: string, width: number): void {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

/** Rings round free joints (AC-M13-25): at least 4 px wide and 14 px in radius. */
const FREE_RING_RADIUS = 14;
const FREE_RING_WIDTH = 4;

function circle(ctx: CanvasRenderingContext2D, p: Vec2, r: number, fill: string | null, stroke: string, width: number): void {
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}
