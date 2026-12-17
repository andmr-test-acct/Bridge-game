// The solution guide: a level's reference design, the part of it hint 3 shows, and its cost (M8; AC-M8-09, 10).
// DOM-free. The solution comes only from the level's `reference`.
import { designCost, parseDesign, type Design, type Joint, type Member } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { anchorsWithPiers, pierCost, type LevelSpec } from '../core/level';

const cache = new WeakMap<object, Design | null>();

/** The level's reference design, parsed, or null when it has none. */
export function referenceOf(level: LevelSpec): Design | null {
  if (level.reference === undefined) return null;
  const hit = cache.get(level);
  if (hit !== undefined) return hit === null ? null : structuredClone(hit);
  let ref: Design | null;
  try {
    ref = parseDesign(JSON.stringify(level.reference), { anchorIds: [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id) });
  } catch {
    ref = null;
  }
  cache.set(level, ref);
  return ref === null ? null : structuredClone(ref);
}

/** Positions of the level's anchors, its pier slot tops and a design's joints. */
export function referencePositions(level: LevelSpec, ref: Design): Map<string, Vec2> {
  const pos = new Map<string, Vec2>();
  for (const a of level.anchors) pos.set(a.id, { x: a.x, y: a.y });
  for (const p of level.pierSlots ?? []) pos.set(p.id, { x: p.x, y: p.y });
  for (const j of ref.joints) pos.set(j.id, { x: j.x, y: j.y });
  return pos;
}

const TOLERANCE = 1e-9;

/** The x range of the first third of the span: from road.start.x to a third of the way to road.end.x. */
export function firstThirdRange(level: LevelSpec): { from: number; to: number } | null {
  if (!level.road) return null;
  const from = level.road.start.x;
  return { from, to: from + (level.road.end.x - from) / 3 };
}

/** Reference members whose midpoint lies in the first third of the span, in reference order (AC-M8-10). */
export function firstThirdOf(level: LevelSpec, ref: Design): string[] {
  const range = firstThirdRange(level);
  if (!range) return [];
  const pos = referencePositions(level, ref);
  return ref.members
    .filter((m) => {
      const a = pos.get(m.a);
      const b = pos.get(m.b);
      if (!a || !b) return false;
      const x = (a.x + b.x) / 2;
      return x >= range.from - TOLERANCE && x <= range.to + TOLERANCE;
    })
    .map((m) => m.id);
}

export function firstThirdIds(level: LevelSpec): string[] {
  const ref = referenceOf(level);
  return ref ? firstThirdOf(level, ref) : [];
}

/** The members hint 3 shows: `hints.partial` if given, else the first third. Null when the level has no hints. */
export function partialIds(level: LevelSpec): string[] | null {
  const hints = level.hints;
  if (!hints) return null;
  return hints.partial ? [...hints.partial] : firstThirdIds(level);
}

/** What a guide shows: its members, their joints, and its piers (in the level's order). */
export interface GuideParts {
  members: Member[];
  joints: Joint[];
  piers: string[];
}

export function guideParts(level: LevelSpec, kind: 'partial' | 'full'): GuideParts | null {
  const ref = referenceOf(level);
  if (!ref) return null;
  let members = ref.members;
  if (kind === 'partial') {
    const ids = partialIds(level);
    if (!ids) return null;
    members = ref.members.filter((m) => ids.includes(m.id));
  }
  const ends = new Set(members.flatMap((m) => [m.a, m.b]));
  return {
    members,
    joints: ref.joints.filter((j) => ends.has(j.id)),
    // The full guide shows the piers its members attach to. Hint 3 shows every pier the reference buys (AC-M16-14), whether or
    // not its first third reaches them: Heavy river's P5 is past it.
    piers: (level.pierSlots ?? []).map((p) => p.id).filter((id) => (kind === 'partial' ? (ref.piers ?? []).includes(id) : ends.has(id))),
  };
}

/** The reference cut down to the members hint 3 shows, their joints, and every pier the reference buys. */
export function partialOf(level: LevelSpec): Design | null {
  const parts = guideParts(level, 'partial');
  if (!parts) return null;
  return { schemaVersion: 1, joints: parts.joints, members: parts.members, ...(parts.piers.length ? { piers: parts.piers } : {}) };
}

/** The reference's cost, including the piers it buys; null without a reference. */
export function solutionCost(level: LevelSpec): number | null {
  const ref = referenceOf(level);
  if (!ref) return null;
  return designCost(ref, anchorsWithPiers(level, ref.piers)) + pierCost(level, ref.piers);
}
