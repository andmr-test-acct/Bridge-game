// Bridge design: player-made joints and the members between joints/anchors.
import type { Vec2 } from './geometry';
import { isMaterialId, MATERIALS, type MaterialId, type MaterialTable } from './materials';
import { hypot } from './trig';

export const DESIGN_SCHEMA_VERSION = 1;

export interface Joint extends Vec2 {
  id: string;
}

export interface Member {
  id: string;
  /** Joint or anchor ID. */
  a: string;
  b: string;
  material: MaterialId;
}

export interface Design {
  schemaVersion: 1;
  /** Player-made joints only; anchors come from the level. */
  joints: Joint[];
  members: Member[];
  /** Pier slots the player has bought (M6); their IDs are anchors. */
  piers?: string[];
  /**
   * 'solution' when the design was loaded from the level's reference (M8, AC-M8-07). Missing means the player's own
   * design. Only ever written as 'solution', so own designs serialise exactly as before M8.
   */
  origin?: 'solution';
}

export class DesignError extends Error {}

export const emptyDesign = (): Design => ({ schemaVersion: 1, joints: [], members: [] });

/** Positions of every joint and anchor, by ID. */
export function positionsOf(design: Design, anchors: readonly (Vec2 & { id: string })[]): Map<string, Vec2> {
  const map = new Map<string, Vec2>();
  for (const a of anchors) map.set(a.id, { x: a.x, y: a.y });
  for (const j of design.joints) map.set(j.id, { x: j.x, y: j.y });
  return map;
}

export function memberLength(m: Member, positions: Map<string, Vec2>): number {
  const a = positions.get(m.a);
  const b = positions.get(m.b);
  if (!a || !b) throw new DesignError(`Member ${m.id} references an unknown joint`);
  return hypot(b.x - a.x, b.y - a.y);
}

/** Total cost in whole dollars: Σ length × cost per metre, rounded to the nearest $1. */
export function designCost(
  design: Design,
  anchors: readonly (Vec2 & { id: string })[],
  materials: MaterialTable = MATERIALS,
): number {
  const pos = positionsOf(design, anchors);
  let total = 0;
  for (const m of design.members) total += memberLength(m, pos) * materials[m.material].costPerMetre;
  // Remove floating-point noise before rounding so e.g. 4.4999999999 counts as 4.5.
  return Math.round(Math.round(total * 1e6) / 1e6);
}

/** A design as two are compared (editor.design is a copy each time): its joints, members and piers. */
export function designKey(d: Design): string {
  return JSON.stringify([d.joints, d.members, [...(d.piers ?? [])].sort()]);
}

export function serializeDesign(design: Design): string {
  return JSON.stringify(design, null, 2);
}

/** Parse and validate design JSON. Throws DesignError naming the problem. */
export function parseDesign(json: string, opts: { anchorIds: readonly string[] }): Design {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch (e) {
    throw new DesignError(`Design is not valid JSON: ${(e as Error).message}`);
  }
  const d = raw as Partial<Design> | null;
  if (!d || typeof d !== 'object') throw new DesignError('Design must be a JSON object');
  if (d.schemaVersion !== DESIGN_SCHEMA_VERSION) {
    throw new DesignError(`Unsupported design schemaVersion ${String(d.schemaVersion)} (expected ${DESIGN_SCHEMA_VERSION})`);
  }
  if (!Array.isArray(d.joints) || !Array.isArray(d.members)) throw new DesignError('Design must have joints and members arrays');

  const ids = new Set<string>(opts.anchorIds);
  const joints: Joint[] = [];
  for (const j of d.joints) {
    if (!j || typeof j.id !== 'string' || !Number.isFinite(j.x) || !Number.isFinite(j.y)) {
      throw new DesignError(`Joint ${JSON.stringify(j)} must have an id and finite x, y`);
    }
    if (ids.has(j.id)) throw new DesignError(`Duplicate joint ID "${j.id}"`);
    ids.add(j.id);
    joints.push({ id: j.id, x: j.x, y: j.y });
  }
  const memberIds = new Set<string>();
  const members: Member[] = [];
  for (const m of d.members) {
    if (!m || typeof m.id !== 'string') throw new DesignError(`Member ${JSON.stringify(m)} must have an id`);
    if (memberIds.has(m.id)) throw new DesignError(`Duplicate member ID "${m.id}"`);
    memberIds.add(m.id);
    for (const end of [m.a, m.b]) {
      if (!ids.has(end)) throw new DesignError(`Member ${m.id} references unknown joint "${String(end)}"`);
    }
    if (m.a === m.b) throw new DesignError(`Member ${m.id} connects joint "${m.a}" to itself`);
    if (!isMaterialId(m.material)) throw new DesignError(`Member ${m.id} has unknown material "${String(m.material)}"`);
    members.push({ id: m.id, a: m.a, b: m.b, material: m.material });
  }
  if (d.piers !== undefined && (!Array.isArray(d.piers) || !d.piers.every((p) => typeof p === 'string'))) {
    throw new DesignError('piers must be a list of pier slot IDs');
  }
  const out: Design = d.piers?.length ? { schemaVersion: 1, joints, members, piers: [...new Set(d.piers)] } : { schemaVersion: 1, joints, members };
  if (d.origin !== undefined) {
    if (d.origin !== 'solution') throw new DesignError(`origin must be "solution" or left out (got ${JSON.stringify(d.origin)})`);
    out.origin = 'solution';
  }
  return out;
}

/** parseDesign's rules on an already parsed value. */
export function isDesign(d: unknown, anchorIds: readonly string[]): d is Design {
  try {
    parseDesign(JSON.stringify(d), { anchorIds });
    return true;
  } catch {
    return false;
  }
}

/**
 * Readable (AC-M21-01): parseDesign's rules, leaving aside which joints the level supplies, so that any string may
 * end a piece. Whether it fits a level is checked on opening it.
 */
export function isReadableDesign(d: unknown): d is Design {
  const { joints, members } = (d ?? {}) as Design;
  if (!Array.isArray(joints) || !Array.isArray(members)) return false;
  const own = new Set(joints.map((j) => j?.id));
  return isDesign(d, members.flatMap((m) => [m?.a, m?.b]).filter((id) => typeof id === 'string' && !own.has(id)));
}
