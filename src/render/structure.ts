// What the bridge looks like this frame, as data (M14a, AC-M14-02 to 07): members, joints, anchors, piers, the flag and the
// build area, in every look. DOM-free. drawDesign draws from this, and the test hook reports it. All positions and sizes
// are CSS px.
import type { Vec2 } from '../core/geometry';
import { anchorsWithPiers, type LevelSpec, type PierSlot } from '../core/level';
import { waterLineOf } from '../core/moods';
import type { MaterialId } from '../core/materials';
import type { Game } from '../game';
import { snapRadii } from '../ui/snap-radii';
import { simMemberStyle } from '../ui/test-session';
import { flagClothPx, type Camera } from './camera';
import {
  anchorSizePx,
  DETAIL_ROLES,
  INK,
  jointRadiusPx,
  MATERIAL_LOOKS,
  memberWidthPx,
  NEUTRAL_OVERLAY,
  OUTLINE_PX,
  STRUCTURE_COLOURS,
  type MemberPattern,
} from './looks';
import { tagLines, tagPlaces, tagTopBelowLine } from './pier-tags';
import { BROKEN_COLOUR, stressBand } from './stress-colours';

export type MemberLook = 'build' | 'preview' | 'invalid' | 'test' | 'broken' | 'fa';

export interface DrawnMember {
  id: string | null;
  material: MaterialId;
  look: MemberLook;
  from: Vec2;
  to: Vec2;
  fill: string;
  width: number;
  outline: { colour: string; width: number } | null;
  pattern: MemberPattern | null;
  /** Screen px per metre when drawn (spaces the mortar lines of stone; M18a2). */
  zoom?: number;
  /** In the order of `DETAIL_ROLES[pattern]`. */
  detail: { colour: string; alpha: number }[];
  alpha: number;
  dash: number[];
  underlay: string | null;
  dangerHalo: null | { colour: '#e53935'; alpha: 0.35; width: number };
  /** Over 90% of what it can take: white stripes across it, or dashes along a cable (AC-M23-66). They replace the pattern. */
  nearLimit: null | { kind: 'stripes' | 'dashes'; colour: string; alpha: number };
  selected: boolean;
  pieces: { from: Vec2; to: Vec2 }[];
  /** Erase would remove it: drawn faded in a dashed outline (M19a). */
  erase?: boolean;
}

export interface DrawnJoint {
  id: string;
  at: Vec2;
  radius: number;
  fill: string;
  ring: { colour: string; width: number };
  /** Below 1 when Erase would remove it. */
  alpha?: number;
}

export interface DrawnAnchor {
  id: string;
  at: Vec2;
  symbol: 'pin' | 'roller';
  ground: 'rock' | 'soil' | 'pier';
  size: number;
  tag: string | null;
  loose: boolean;
}

export interface PxBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DrawnPier {
  id: string;
  state: 'slot' | 'bought' | 'selected';
  /** The tag's first line, "Buy $2,150" in Build and "Pier $2,150" during and after a test (AC-M23-07); null once bought. */
  tag: string | null;
  /** The tag's second line, "1.5 m of water": an unbought slot on a level with a riverbed (M16b, AC-M16-09). */
  depthTag: string | null;
  /** The tag's box (both lines), centred on the slot below the water line; null once bought and on a level without a riverbed. */
  tagBox: PxBox | null;
  /** The pier's column, from its top down to the bed, x ± 0.5 m, bought or not (AC-M16-10). */
  box: PxBox;
  /** The water drawn again over the part below the line, on a level with a riverbed; its screen y and opacity. */
  water: { y: number; alpha: number } | null;
  dashed: boolean;
  fill: string;
  alpha: number;
  outline: { colour: string; width: number };
  erase?: boolean;
}

export interface DrawnStructure {
  members: DrawnMember[];
  joints: DrawnJoint[];
  anchors: DrawnAnchor[];
  piers: DrawnPier[];
  goal: null | { at: Vec2; colours: string[]; cloth: { width: number; height: number } };
  buildArea: { colour: string; alpha: number; width: number; dash: number[] };
  /** The ring round a joint held with Erase. */
  hold?: { jointId: string; progress: number; at: Vec2; radius: number };
}

/** The water drawn again over a pier's part below the line (AC-M16-10). */
export const PIER_WATER_ALPHA = 0.6;
/** How faded what Erase would remove is drawn, and its outline's dashes (M19a, decision 9). */
export const ERASE_ALPHA = 0.35;
export const ERASE_DASH = [5, 4];
export const INVALID_COLOUR = '#d32f2f';
export const SELECTION_COLOUR = '#5a2d82';
/** The fraction of a broken member left hanging from each end. */
export const STUB_FRACTION = 0.22;
export const DANGER_HALO = { colour: '#e53935', alpha: 0.35 } as const;
/** The grey of a slack cable in Force Analysis. */
const SLACK_FILL = '#9e9e9e';

/** Detail colours for a look: the material's own in Build, a neutral overlay over the physics colour otherwise. */
function detailFor(material: MaterialId, neutral: boolean): { colour: string; alpha: number }[] {
  const look = MATERIAL_LOOKS[material];
  return DETAIL_ROLES[look.pattern].map((role) => (neutral ? { ...NEUTRAL_OVERLAY[role] } : { colour: look.details[role], alpha: 1 }));
}

export interface MemberSpec {
  id: string | null;
  material: MaterialId;
  look: 'build' | 'preview' | 'test' | 'fa';
  from: Vec2;
  to: Vec2;
  zoom: number;
  /** The physics colour, for the test and fa looks. */
  fill?: string;
  selected?: boolean;
  /** An extra width in px (an overloaded member in Force Analysis). */
  extra?: number;
  dashed?: boolean;
  /** Its share of what it can take. */
  utilisation?: number;
}

/** One drawn member that is whole (not broken, not an invalid preview). */
export function wholeMember(spec: MemberSpec): DrawnMember {
  const look = MATERIAL_LOOKS[spec.material];
  const neutral = spec.look === 'test' || spec.look === 'fa';
  // A cable's fill is at least 3 px wide, so its colour reads (AC-M14-04).
  const width = memberWidthPx(spec.material, spec.zoom) + (spec.extra ?? 0);
  const near = stressBand(spec.utilisation ?? 0) === 'danger';
  return {
    id: spec.id,
    material: spec.material,
    look: spec.look,
    from: spec.from,
    to: spec.to,
    fill: neutral ? (spec.fill ?? look.fill) : look.fill,
    width,
    outline: { colour: INK, width: OUTLINE_PX },
    pattern: near ? null : look.pattern,
    zoom: spec.zoom,
    detail: near ? [] : detailFor(spec.material, neutral),
    alpha: spec.look === 'preview' ? 0.55 : 1,
    dash: spec.dashed ? [7, 6] : [],
    underlay: spec.dashed ? '#ffffff' : null,
    dangerHalo: null,
    nearLimit: near ? { kind: spec.material === 'cable' ? 'dashes' : 'stripes', colour: '#ffffff', alpha: 0.85 } : null,
    selected: !!spec.selected,
    pieces: [{ from: spec.from, to: spec.to }],
  };
}

/** A member that has snapped: two stubs hanging from its ends, never longer than its `built` length (px) gives. */
export function brokenMember(spec: Omit<MemberSpec, 'look' | 'fill'>, built: number): DrawnMember {
  const m = wholeMember({ ...spec, look: 'test', fill: BROKEN_COLOUR });
  const share = STUB_FRACTION * Math.min(1, built / (Math.hypot(spec.to.x - spec.from.x, spec.to.y - spec.from.y) || 1));
  const toward = (p: Vec2, q: Vec2): Vec2 => ({ x: p.x + (q.x - p.x) * share, y: p.y + (q.y - p.y) * share });
  return { ...m, look: 'broken', fill: BROKEN_COLOUR, pieces: [{ from: spec.from, to: toward(spec.from, spec.to) }, { from: spec.to, to: toward(spec.to, spec.from) }] };
}

/** An invalid placement preview: red, thin, dashed, no outline. */
export function invalidMember(from: Vec2, to: Vec2, material: MaterialId): DrawnMember {
  return {
    id: null,
    material,
    look: 'invalid',
    from,
    to,
    fill: INVALID_COLOUR,
    width: 3,
    outline: null,
    pattern: null,
    detail: [],
    alpha: 1,
    dash: [8, 6],
    underlay: null,
    dangerHalo: null,
    nearLimit: null,
    selected: false,
    pieces: [{ from, to }],
  };
}


/** The box of a slot's tag, below the water line; null on a level without a riverbed. */
export function tagBoxOf(level: LevelSpec, slot: PierSlot, camera: Camera): PxBox | null {
  const place = tagPlaces(level, camera.zoom).find((p) => p.id === slot.id);
  const lineY = waterLineOf(level);
  if (!place || lineY === null) return null;
  const { x, y } = camera.worldToScreen({ x: slot.x, y: lineY });
  return { x: x - place.w / 2, y: y + tagTopBelowLine(place.row), w: place.w, h: place.h };
}

/** What `drawDesign` draws this frame. */
export function drawnStructure(game: Game, camera: Camera): DrawnStructure {
  const { editor, builder } = game;
  const level = game.level;
  const design = editor.design;
  const zoom = camera.zoom;
  const s = (p: Vec2) => camera.worldToScreen(p);
  const sim = game.test ? (game.replay?.player.sim ?? (game.resultScene?.player ? game.resultScene.player.sim : null) ?? game.test.sim) : null;
  const pos = editor.positions();
  if (!sim && builder.drag?.valid) pos.set(builder.drag.jointId, builder.drag.to);
  const at = (id: string): Vec2 => s(sim ? sim.position(id) : pos.get(id)!);

  const members: DrawnMember[] = [];
  const analysis = game.analysis;
  const erase = builder.eraseIds();
  const add = (m: DrawnMember) => members.push(erase.has(m.id!) ? { ...m, erase: true, alpha: ERASE_ALPHA, outline: null } : m);
  for (const m of design.members) {
    const from = at(m.a);
    const to = at(m.b);
    if (sim) {
      const style = simMemberStyle(sim, m.id);
      if (style.broken) {
        const a = pos.get(m.a)!;
        const b = pos.get(m.b)!;
        members.push(brokenMember({ id: m.id, material: m.material, from, to, zoom }, Math.hypot(b.x - a.x, b.y - a.y) * zoom));
      } else {
        const w = wholeMember({ id: m.id, material: m.material, look: 'test', from, to, zoom, fill: style.colour, utilisation: style.utilisation });
        if (style.band === 'danger') w.dangerHalo = { ...DANGER_HALO, width: w.width + OUTLINE_PX * 2 + 10 };
        members.push(w);
      }
      continue;
    }
    const selected = builder.selection?.kind === 'member' && builder.selection.id === m.id;
    const info = analysis.open ? analysis.look(m.id) : null;
    if (info) {
      const detailed = !analysis.simple;
      const w = wholeMember({ id: m.id, material: m.material, look: 'fa', from, to, zoom, fill: info.dashed ? SLACK_FILL : info.colour, selected: detailed && selected, extra: detailed && info.utilisation > 1 ? 4 : 0, dashed: info.dashed, utilisation: info.utilisation });
      add(w);
    } else {
      add(wholeMember({ id: m.id, material: m.material, look: 'build', from, to, zoom, selected }));
    }
  }
  // The placement preview (Build, Force Analysis).
  if (!sim && builder.placing && builder.preview) {
    const from = s(builder.placing.from);
    const to = s(builder.preview.to);
    members.push(builder.preview.valid ? wholeMember({ id: null, material: builder.material, look: 'preview', from, to, zoom }) : invalidMember(from, to, builder.material));
    const other = builder.preview.valid && builder.quote?.other;
    if (other) members.push(wholeMember({ id: null, material: builder.material, look: 'preview', from: s(other[0]), to: s(other[1]), zoom }));
  }

  const joints: DrawnJoint[] = design.joints.map((j) => ({
    id: j.id,
    at: at(j.id),
    radius: jointRadiusPx(zoom),
    fill: STRUCTURE_COLOURS.joint,
    ring: { colour: STRUCTURE_COLOURS.jointRing, width: 2 },
    ...(erase.has(j.id) && { alpha: ERASE_ALPHA }),
  }));

  const levelAnchorIds = new Set(level.anchors.map((a) => a.id));
  const anchors: DrawnAnchor[] = anchorsWithPiers(level, design.piers).map((a) => {
    const ground = levelAnchorIds.has(a.id) ? (a.type ?? 'rock') : 'pier';
    return {
      id: a.id,
      at: sim ? s(sim.position(a.id)) : s(a),
      symbol: a.support === 'roller' ? 'roller' : 'pin',
      ground,
      size: anchorSizePx(zoom),
      tag: ground === 'soil' ? `${a.capacity} kN` : null,
      loose: sim ? sim.released(a.id) : false,
    };
  });

  const selection = builder.selection;
  const lineY = waterLineOf(level);
  const lineScreen = lineY === null ? null : s({ x: 0, y: lineY }).y;
  const piers: DrawnPier[] = (level.pierSlots ?? []).map((slot) => {
    const tl = s({ x: slot.x - 0.5, y: slot.y });
    const br = s({ x: slot.x + 0.5, y: slot.bottomY });
    const common = { box: { x: tl.x, y: tl.y, w: br.x - tl.x, h: br.y - tl.y }, water: lineScreen === null ? null : { y: lineScreen, alpha: PIER_WATER_ALPHA } };
    if (!editor.isPierBought(slot.id)) {
      const lines = tagLines(slot, game.test ? undefined : 'Buy');
      return { id: slot.id, state: 'slot', tag: lines[0], depthTag: lines[1] ?? null, tagBox: tagBoxOf(level, slot, camera), ...common, dashed: true, fill: '#ffffff', alpha: 0.35, outline: { colour: INK, width: 2 } };
    }
    const selected = !game.test && selection?.kind === 'pier' && selection.id === slot.id;
    const bought: DrawnPier = {
      id: slot.id,
      state: selected ? 'selected' : 'bought',
      tag: null,
      depthTag: null,
      tagBox: null,
      ...common,
      dashed: false,
      fill: STRUCTURE_COLOURS.concrete,
      alpha: 1,
      outline: selected ? { colour: SELECTION_COLOUR, width: 3 } : { colour: INK, width: 2 },
    };
    return erase.has(slot.id) ? { ...bought, erase: true, dashed: true, alpha: ERASE_ALPHA, outline: { colour: INK, width: 2 } } : bought;
  });

  const goal = level.goal && level.road ? { at: s({ x: level.goal.x, y: level.road.end.y }), colours: [...STRUCTURE_COLOURS.flag], cloth: flagClothPx(camera.zoom) } : null;
  const held = builder.hold;
  // Wide enough to show round a finger.
  const hold = held && pos.has(held.jointId) ? { ...held, at: at(held.jointId), radius: snapRadii(builder.pointerType).joint + 4 } : undefined;
  return { members, joints, anchors, piers, goal, buildArea: { colour: INK, alpha: 0.4, width: 1, dash: [] }, hold };
}
