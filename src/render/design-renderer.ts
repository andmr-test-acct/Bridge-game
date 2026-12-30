import { drawTornado } from './tornado';
// Draws the build area, members, joints, anchors and builder feedback
// (preview, selection, drag, hover, mirror axis). Call after drawScene, within
// the same transform. What the bridge itself looks like comes from drawnStructure (M14a).
import type { Vec2 } from '../core/geometry';
import type { Anchor } from '../core/level';
import { MATERIALS } from '../core/materials';
import type { Game } from '../game';
import type { Focus } from '../learning/diagnosis';
import type { GuideMark } from '../learning/guide';
import { analysisArrows } from './analysis-arrows';
import { analysisLabels, type DrawnLabel } from './analysis-labels';
import { getSceneryLayers } from './scenery-draw';
import { drawOverlayLines, drawOverlayPiers, overlayShapes } from './solution-overlay';
import { flagClothPx, type Camera } from './camera';
import { INK, jointRadiusPx, OUTLINE_PX } from './looks';
import { STRESS_COLOURS } from './stress-colours';
import { drawnStructure, SELECTION_COLOUR, type DrawnMember, type DrawnStructure } from './structure';
import { drawPierWater } from './pier-water';
import { drawAnchor, drawFlag, drawJoint, drawMember, drawPier, drawPierTag, type Under } from './structure-draw';
import { drawEffects } from './effects-draw';
import { flagWave, type Effect } from './effects';
import { groundCamera } from './ground-shift';
import { frameEffects, type FxContext } from './effects-frame';
import { drawMonster, drawRing } from './monster';
import { drawRocks } from './rocks';
import { drawSnow, drawSnowSky } from './snow';
import { drawVehicle } from './vehicle-draw';
import { drawnVehicles, type DrawnVehicle } from './vehicle-looks';

export const DESIGN_COLOURS = {
  buildArea: '#7f9cc4',
  mirrorAxis: '#9b6bd1',
  joint: '#ffffff',
  jointEdge: '#2d3748',
  anchor: '#2d3748',
  selection: SELECTION_COLOUR,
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
};

/** The layers drawn in the last frame, in order (AC-M13-11; read by the test hook). */
let lastDrawOrder: string[] = [];
export const getDrawOrder = (): string[] => [...lastDrawOrder];
const isRoad = (material: keyof typeof MATERIALS): boolean => !!MATERIALS[material].deck;

/** What the last frame drew on the main canvas (AC-M14-02 to 07; read by the test hook). */
let lastStructure: DrawnStructure | null = null;
export const getDrawnStructure = (): DrawnStructure => lastStructure ?? drawnStructureEmpty();
const drawnStructureEmpty = (): DrawnStructure => ({ members: [], joints: [], anchors: [], piers: [], goal: null, buildArea: { colour: '', alpha: 0, width: 0, dash: [] } });

/** What the last frame drew on the main canvas as vehicles and effects (AC-M14-10 to 16; read by the test hook). */
let lastVehicles: DrawnVehicle[] = [];
let lastEffects: Effect[] = [];
export const getDrawnVehicles = (): DrawnVehicle[] => structuredClone(lastVehicles);
export const getEffects = (): Effect[] => structuredClone(lastEffects);

/** The guided First crossing's numbered marks on the last frame (M19b2, AC-M19-18; read by the test hook). */
let lastMarks: GuideMark[] = [];
export const getTourMarks = (): GuideMark[] => structuredClone(lastMarks);
/** A mark's outer radius in px, rings included: the next one is bigger and has a second ring, not only another colour. */
export const markRadiusPx = (state: GuideMark['state']): number => (state === 'next' ? 28 : 18);
const MARK_COLOUR = '#b34f00';
let markColour = MARK_COLOUR;

/** What the last frame outlined for Help me fix it's Where (M23, AC-M23-45; read by the test hook). Screen pixels. */
export interface DrawnFixMark {
  kind: Focus['kind'];
  id: string | null;
  from: Vec2;
  to: Vec2;
  /** How far from the piece's line, or the point, the outline runs. */
  reach: number;
  colour: string;
  edge: string;
}
let lastFixMarks: Omit<DrawnFixMark, 'colour' | 'edge'>[] = [];
export const getFixMarks = (): DrawnFixMark[] => structuredClone(lastFixMarks).map((m) => ({ ...m, colour: markColour, edge: '#ffffff' }));

/** The reach circle on the last frame, or null (M23, AC-M23-55; read by the test hook). Screen pixels. */
let lastReach: { at: Vec2; radius: number; area: { x: number; y: number; width: number; height: number } } | null = null;
export const getReach = () => structuredClone(lastReach);

/** The camera the last frame drew the ground and the bridge through (AC-S3-09; read by the test hook). */
let lastGround: Camera | null = null;
export const getGroundCamera = (): Camera | null => lastGround;

/** The width of a drawn member with its outline (px). */
const outlinedWidth = (m: DrawnMember): number => m.width + (m.outline ? OUTLINE_PX * 2 : 0);

/**
 * Draws the design over the scenery. `clipY` (CSS px, from `Scenery.floor.clipY`) hides everything below the water line, so a pier
 * stands in the river and wreckage disappears at the surface (AC-M14-20); the hook still reports where everything is.
 */
export function drawDesign(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, clipY?: number, fx?: FxContext): void {
  const scenery = [...getSceneryLayers()];
  ctx.save();
  // Everything below the water line is hidden, except the piers of a level with a riverbed, which reach down to the bed with the
  // water drawn over them (M16b): those are drawn before the clip is applied.
  const clip = (): void => {
    if (clipY === undefined || !Number.isFinite(clipY)) return;
    ctx.beginPath();
    ctx.rect(0, 0, camera.viewport.width, Math.max(0, clipY));
    ctx.clip();
  };
  drawDesignLayers(ctx, camera, game, scenery, clip, fx, clipY);
  ctx.restore();
}

function drawDesignLayers(ctx: CanvasRenderingContext2D, still: Camera, game: Game, scenery: string[], clip: () => void, fx?: FxContext, floor?: number): void {
  const camera = groundCamera(still, game);
  const { editor, builder } = game;
  const level = game.level;
  const design = editor.shown;
  const pos = editor.positions();
  lastGround = camera;
  lastDrawOrder = scenery;
  lastVehicles = [];
  lastMarks = [];
  lastFixMarks = [];
  lastReach = null;
  const effects = frameEffects(game, camera, fx, still);
  lastEffects = effects;
  if (builder.drag?.valid) pos.set(builder.drag.jointId, builder.drag.to);
  const s = (p: Vec2) => camera.worldToScreen(p);
  const ds = drawnStructure(game, camera);
  lastStructure = ds;
  const joints = new Map(ds.joints.map((j) => [j.id, j]));
  const jointR = jointRadiusPx(camera.zoom);
  const drawnMember = (id: string) => ds.members.find((m) => m.id === id);

  // Build area.
  const ba = level.buildArea;
  const tl = s({ x: ba.minX, y: ba.maxY });
  const br = s({ x: ba.maxX, y: ba.minY });
  ctx.save();
  ctx.setLineDash(ds.buildArea.dash);
  ctx.globalAlpha = ds.buildArea.alpha;
  ctx.strokeStyle = ds.buildArea.colour;
  ctx.lineWidth = ds.buildArea.width;
  ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  ctx.restore();

  // Mirror axis.
  if (editor.mirror && !game.test) {
    const top = s({ x: editor.mirrorAxisX, y: ba.maxY });
    const bottom = s({ x: editor.mirrorAxisX, y: ba.minY });
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = DESIGN_COLOURS.mirrorAxis;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bottom.x, bottom.y);
    ctx.stroke();
    ctx.restore();
  }

  ctx.lineCap = 'round';
  // A level without a riverbed hides its piers below the water line; one with a riverbed draws them down to the bed first (M16b).
  const underwater = !!level.riverbed;
  // Destroy it's monster (S5): its body and resting arm stand behind the whole bridge.
  if (game.destroy) {
    drawSnowSky(ctx, camera, game);
    if (drawTornado(ctx, camera, game, false, floor)) lastDrawOrder.push('tornado-body');
    ctx.save();
    clip();
    drawMonster(ctx, camera, game, !!fx?.reducedMotion, false);
    ctx.restore();
  }
  if (!underwater) clip();
  drawPiersAndGoal(ctx, camera, game, ds, effects);
  // The solution guide (M8, decisions 14 and 17): its see-through piers go under the player's members, its dashed
  // lines and rings on top of the whole bridge, and the building feedback on top of those.
  const guide = overlayShapes(game, camera);
  if (guide) drawOverlayPiers(ctx, camera, game, guide);
  // The tags come last of the piers, over the water drawn on them (AC-M16-10).
  for (const p of ds.piers) drawPierTag(ctx, p);
  if (underwater) clip();

  if (game.test) {
    drawSimulation(ctx, camera, game, ds, effects, !!fx?.reducedMotion, floor);
    return;
  }

  // Members (selection and highlight underneath). In Force Analysis, coloured by force.
  const analysis = game.analysis;
  const highlight = analysis.open ? analysis.highlight() : null;
  const drawBuildMember = (m: DrawnMember): void => {
    const under: Under[] = [];
    if (m.selected || (analysis.open && analysis.simple && analysis.pick?.kind === 'member' && analysis.pick.id === m.id)) under.push({ colour: '#ffffff', extra: 14 }, { colour: '#5a2d82', extra: 10 }, { colour: '#ffffff', extra: 3 });
    if (highlight?.kind === 'member' && highlight.id === m.id) under.push({ colour: DESIGN_COLOURS.highlight, extra: 10 });
    drawMember(ctx, m, under);
  };
  const placed = ds.members.filter((m) => m.id !== null);
  const materialOf = (m: DrawnMember) => m.material;
  // Road members, then the vehicle, then web members, so the stress colours around a vehicle stay visible (AC-M13-11).
  lastDrawOrder.push('road-members');
  for (const m of placed) if (isRoad(materialOf(m))) drawBuildMember(m);
  lastDrawOrder.push('vehicles');
  // The vehicle (vehicle and worst-case load cases).
  const faVehicles = drawnVehicles(game, camera, 'fa');
  lastVehicles = faVehicles;
  for (const v of faVehicles) drawVehicle(ctx, v);
  lastDrawOrder.push('web-members');
  for (const m of placed) if (!isRoad(materialOf(m))) drawBuildMember(m);

  // Anchors: a pin is a triangle; a roller is a triangle on two wheels; rock and soil sit on footings.
  lastDrawOrder.push('anchors');
  for (const a of ds.anchors) {
    drawAnchor(ctx, a);
    if (builder.selection?.kind === 'joint' && builder.selection.id === a.id) circle(ctx, a.at, jointR + 4, null, "#5a2d82", 3);
  }

  // Joints.
  lastDrawOrder.push('joints');
  for (const j of ds.joints) {
    if (builder.selection?.kind === 'joint' && builder.selection.id === j.id) circle(ctx, j.at, j.radius + 4, null, "#5a2d82", 3);
    drawJoint(ctx, j);
  }
  // The ring that fills while a joint is held with Erase (AC-M19-01).
  const h = ds.hold;
  if (h) {
    circle(ctx, h.at, h.radius, null, '#ffffff', 7);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(h.at.x, h.at.y, h.radius, -Math.PI / 2, Math.PI * (2 * h.progress - 0.5));
    ctx.stroke();
  }

  drawEffectsLayer(ctx, effects);
  drawFixMarks(ctx, camera, game, ds);

  // The guide's dashed members and rings, over the bridge; then what See it marks, so the guide never hides it (M9).
  if (guide) drawOverlayLines(ctx, camera, game, guide);
  drawFocus(ctx, camera, game, pos, (id) => {
    const m = drawnMember(id);
    return m ? outlinedWidth(m) : 0;
  });
  for (const m of (lastMarks = game.tourShown ? game.tourStep().marks : [])) drawMark(ctx, s(m), m);

  // Placement preview.
  for (const m of ds.members) if (m.id === null) drawMember(ctx, m);
  // How far the material reaches from your start: an outline, inside the build area (AC-M23-55).
  const { reach } = builder;
  lastReach = reach && { at: s(reach.at), radius: reach.radius * camera.zoom, area: { x: tl.x, y: tl.y, width: br.x - tl.x, height: br.y - tl.y } };
  if (reach) {
    const { at, radius, area } = lastReach!;
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.x, area.y, area.width, area.height);
    ctx.clip();
    circle(ctx, at, radius, null, '#ffffff', 5);
    ctx.setLineDash([8, 6]);
    circle(ctx, at, radius, null, INK, 2.5);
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
    if (t?.kind === 'joint' && pos.has(t.id)) circle(ctx, s(pos.get(t.id)!), (joints.get(t.id)?.radius ?? jointR) + 4, null, DESIGN_COLOURS.snapTarget, 3);
    if (t?.kind === 'member') {
      const m = design.members.find((q) => q.id === t.id);
      const dm = m ? drawnMember(m.id) : undefined;
      if (m && dm) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        line(ctx, s(pos.get(m.a)!), s(pos.get(m.b)!), DESIGN_COLOURS.snapTarget, Math.max(14, outlinedWidth(dm) + 6));
        ctx.restore();
        circle(ctx, s(builder.hover), 7, '#ffffff', DESIGN_COLOURS.snapTarget, 2.5);
      }
    }
    circle(ctx, s(builder.hover), 4, null, DESIGN_COLOURS.hover, 1.5);
  }

  // Force Analysis: joints free to move (unstable), then force arrows.
  const result = analysis.open && !(analysis.simple && analysis.moment) ? analysis.result : null;
  if (result && !result.stable) {
    for (const id of result.freeJoints) {
      const p = pos.get(id);
      if (!p || lastMarks.some((m) => m.x === p.x && m.y === p.y)) continue; // the guide's number stays readable
      // A white halo (2 px wider each side) first, so the ring shows against the dark road and the ground (AC-M13-25).
      const r = Math.max(FREE_RING_RADIUS, jointR + 4);
      circle(ctx, s(p), r, null, '#ffffff', FREE_RING_WIDTH + 4);
      circle(ctx, s(p), r, null, DESIGN_COLOURS.invalid, FREE_RING_WIDTH);
    }
  }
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
  }

  // ID labels for what the free body diagram mentions.
  for (const l of analysisLabels(game, camera)) {
    if (l.kind === 'force') forceLabel(ctx, l, l.overloaded ? STRESS_COLOURS.danger : l.arrowKind === 'reaction' ? DESIGN_COLOURS.reaction : l.arrowKind === 'load' ? DESIGN_COLOURS.load : DESIGN_COLOURS.memberArrow);
    else idLabel(ctx, l.id, l.at, l.kind === 'joint');
  }
}

/** A numbered mark: an ink ring and a white halo, so it reads over anything; a tick once done. */
function drawMark(ctx: CanvasRenderingContext2D, p: Vec2, m: GuideMark): void {
  const next = m.state === 'next';
  const r = next ? 17 : 14;
  if (next) {
    circle(ctx, p, 25, null, '#fff', 6);
    circle(ctx, p, 25, null, MARK_COLOUR, 3);
  }
  circle(ctx, p, r + 2, null, '#fff', 4);
  circle(ctx, p, r, next ? MARK_COLOUR : '#fff', INK, 2);
  ctx.save();
  ctx.fillStyle = next ? '#fff' : INK;
  ctx.font = `800 ${next ? 21 : 17}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(m.state === 'done' ? '✓' : String(m.n), p.x, p.y + 1);
  ctx.restore();
}

/** What Force Analysis picks out after Open Force Analysis (M23; See it's marks, M9): a halo round members, rings round anchors, joints and points, a dashed line across a gap. */
function drawFocus(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, pos: Map<string, Vec2>, widthOf: (id: string) => number): void {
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
      line(ctx, s(pos.get(m.a)!), s(pos.get(m.b)!), DESIGN_COLOURS.highlight, widthOf(id) + 12);
    }
  } else if (f.kind === 'anchor' || f.kind === 'joints') {
    for (const id of f.ids) if (pos.has(id)) circle(ctx, s(pos.get(id)!), Math.max(13, jointRadiusPx(camera.zoom) + 5), null, DESIGN_COLOURS.highlight, 4);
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

/** Width added round a member for the replay's first-failure halo (px, beyond the outline). */
const HALO_PX = 8;

/**
 * Test mode: the simulated bridge in live stress colours, broken members, anchors and vehicles. In the replay
 * (M7), the frame shown, with the first failure haloed and the vehicles' outlines at the moment of failure.
 */
function drawSimulation(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, ds: DrawnStructure, effects: readonly Effect[], reducedMotion: boolean, floor?: number): void {
  const replay = game.replay;
  const scene = game.resultScene?.player ? game.resultScene : null;
  const sim = replay?.player.sim ?? scene?.player?.sim ?? game.test!.sim;
  const highlight = replay ? replay.highlight : (scene?.highlight ?? null);
  const s = (p: Vec2) => camera.worldToScreen(p);
  ctx.save();
  ctx.lineCap = 'round';
  const drawSimMember = (m: DrawnMember): void => {
    drawMember(ctx, m, highlight?.member === m.id ? [{ colour: DESIGN_COLOURS.highlight, extra: HALO_PX }] : []);
  };
  // Road members, then the vehicles (ghosts included), then web members (AC-M13-11).
  lastDrawOrder.push('road-members');
  for (const m of ds.members) if (isRoad(m.material)) drawSimMember(m);
  lastDrawOrder.push('vehicles');
  const vehicles = drawnVehicles(game, camera, replay ? 'replay' : 'test');
  lastVehicles = vehicles;
  for (const v of vehicles) drawVehicle(ctx, v);
  lastDrawOrder.push('web-members');
  for (const m of ds.members) if (!isRoad(m.material)) drawSimMember(m);
  ctx.restore();
  lastDrawOrder.push('anchors');
  for (const a of ds.anchors) drawAnchor(ctx, a);
  lastDrawOrder.push('joints');
  for (const j of ds.joints) drawJoint(ctx, j);
  if (highlight) {
    const r = jointRadiusPx(camera.zoom) + 5;
    for (const id of highlight.joints) circle(ctx, s(sim.position(id)), r, null, DESIGN_COLOURS.highlight, 3.5);
  }
  // The monster's one striking arm comes over the bridge; the first break's outline and the ring go over that.
  if (game.destroy) {
    if (drawSnow(ctx, camera, game, ds.members)) lastDrawOrder.push('snow');
    drawMonster(ctx, camera, game, reducedMotion, true);
    drawRocks(ctx, camera, game, reducedMotion);
    if (drawTornado(ctx, camera, game, true, floor)) lastDrawOrder.push('tornado');
  }
  drawEffectsLayer(ctx, effects);
  drawFixMarks(ctx, camera, game, ds);
  if (game.destroy) drawRing(ctx, camera, game);
}

/** An outline round what Where marks: dark orange with a white edge, so it reads without colour. It stands still and follows its piece. */
function drawFixMarks(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, ds: DrawnStructure): void {
  const { open, simple, pick, moving } = game.analysis;
  const f: Pick<Focus, 'kind' | 'ids' | 'from' | 'to'> | null = game.fixMarks ?? (open && simple && pick && pick.kind !== 'member' && !moving ? { kind: pick.kind, ids: [pick.id] } : null);
  if (!f) return;
  const add = (id: string | null, from: Vec2, to: Vec2, reach: number) => lastFixMarks.push({ kind: f.kind, id, from, to, reach });
  if (f.from) {
    const a = camera.worldToScreen(f.from);
    add(null, a, f.to ? camera.worldToScreen(f.to) : a, 14);
  }
  // A mark at a place (a gap, a step) is that place alone.
  for (const id of f.from ? [] : f.ids) {
    const m = f.kind === 'member' && ds.members.find((q) => q.id === id);
    const anchor = ds.anchors.find((a) => a.id === id);
    const joint = ds.joints.find((j) => j.id === id);
    if (m) add(id, m.from, m.to, outlinedWidth(m) / 2 + 6);
    else if (anchor) add(id, anchor.at, anchor.at, anchor.size + 6);
    else if (joint) add(id, joint.at, joint.at, joint.radius + 7);
  }
  markColour = game.fixMarks ? MARK_COLOUR : SELECTION_COLOUR;
  if (!lastFixMarks.length) return;
  lastDrawOrder.push('fix-marks');
  ctx.save();
  for (const { from, to, reach } of lastFixMarks) {
    const a = Math.atan2(to.y - from.y, to.x - from.x);
    ctx.beginPath();
    ctx.arc(from.x, from.y, reach, a + Math.PI / 2, a + 1.5 * Math.PI);
    ctx.arc(to.x, to.y, reach, a - Math.PI / 2, a + Math.PI / 2);
    ctx.closePath();
    for (const [colour, width] of [['#ffffff', 7], [game.fixMarks ? MARK_COLOUR : SELECTION_COLOUR, 3.5]] as const) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** The effects layer: listed in the draw order only on frames that draw an effect (M14c's rule). */
function drawEffectsLayer(ctx: CanvasRenderingContext2D, effects: readonly Effect[]): void {
  if (!effects.length) return;
  lastDrawOrder.push('effects');
  drawEffects(ctx, effects);
}

/** Pier slots (a ghost with its price, or a concrete pier once bought) and the goal flag (M6). */
function drawPiersAndGoal(ctx: CanvasRenderingContext2D, camera: Camera, game: Game, ds: DrawnStructure, effects: readonly Effect[]): void {
  const s = (p: Vec2) => camera.worldToScreen(p);
  for (const slot of game.level.pierSlots ?? []) {
    const p = ds.piers.find((q) => q.id === slot.id);
    if (!p) continue;
    const tl = s({ x: slot.x - 0.5, y: slot.y });
    const br = s({ x: slot.x + 0.5, y: slot.bottomY });
    drawPier(ctx, p, { x: tl.x, y: tl.y, w: br.x - tl.x, h: br.y - tl.y });
    drawPierWater(ctx, camera, game.level, p.box);
  }
  const goal = game.level.goal;
  const road = game.level.road;
  const waving = effects.find((e) => e.kind === 'flag');
  if (goal && road) drawFlag(ctx, s({ x: goal.x, y: road.end.y }), s({ x: goal.x, y: road.end.y + 1.6 }), flagClothPx(camera.zoom), waving ? flagWave(waving.age) : undefined);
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

/** A force label in the box analysisLabels gave it, so that what is drawn is what the test hook reports. */
function forceLabel(ctx: CanvasRenderingContext2D, l: DrawnLabel, colour: string): void {
  ctx.save();
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(l.box.x, l.box.y, l.box.width, l.box.height);
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(l.text, l.at.x, l.at.y + 0.5);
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
