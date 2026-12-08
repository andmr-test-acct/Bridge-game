// What the level's terrain says about itself (M14c): each bank's ground and where the gap's floor lies. DOM-free.
// Kept apart from moods.ts and scenery.ts so that `moodOf` (which needs the ground) and `sceneryOf` (which needs the mood) don't import each other.
import type { Vec2 } from './geometry';
import type { LevelSpec } from './level';
import type { FloorKind, Mood } from './moods';

export type Ground = 'rock' | 'soil' | 'high-rock';
export interface BankGround {
  ground: Ground;
  soilAnchors: string[];
}

const SOIL_TOUCH = 0.01;

/** The road's level: the higher of its two ends (0 without a road). */
export const roadLevel = (level: LevelSpec): number => (level.road ? Math.max(level.road.start.y, level.road.end.y) : 0);

/** The lowest bank point, or null for a level with no banks. */
export function lowestBankY(level: LevelSpec): number | null {
  const ys = level.terrain.banks.flatMap((b) => b.polygon.map((v) => v.y));
  return ys.length ? Math.min(...ys) : null;
}

function distanceToSegment(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

const onOutline = (p: Vec2, polygon: Vec2[]): boolean => polygon.some((v, i) => distanceToSegment(p, v, polygon[(i + 1) % polygon.length]) <= SOIL_TOUCH);

/** AC-M14-19: high rock if the bank's top is above the road, soil if a soil anchor lies on its outline, else rock. One per bank, in file order. */
export function groundOf(level: LevelSpec): BankGround[] {
  const road = roadLevel(level);
  return level.terrain.banks.map((bank) => {
    const top = Math.max(...bank.polygon.map((v) => v.y));
    if (top > road + 1e-9) return { ground: 'high-rock', soilAnchors: [] };
    const soilAnchors = level.anchors.filter((a) => a.type === 'soil' && onOutline(a, bank.polygon)).map((a) => a.id);
    return soilAnchors.length ? { ground: 'soil', soilAnchors } : { ground: 'rock', soilAnchors: [] };
  });
}

/** The default mood's questions (AC-M14-17): floor 10 m or more below the road, soil anchor, pier slot, high rock. */
export function defaultMoodFacts(level: LevelSpec): { deep: boolean; soil: boolean; pier: boolean; highRock: boolean } {
  const low = lowestBankY(level);
  return {
    deep: low !== null && roadLevel(level) - low >= 10 - 1e-9,
    soil: level.anchors.some((a) => a.type === 'soil'),
    pier: (level.pierSlots ?? []).length > 0,
    highRock: groundOf(level).some((g) => g.ground === 'high-rock'),
  };
}

// ---- the floor ----

export interface Floor {
  y: number;
  lineY: number;
  depth: number;
  kind: FloorKind;
  crossing: 'splash' | 'dust';
  lowered: boolean;
  /** The mood's bed and water colours, so effects can match them (M14b). */
  bed: string;
  water: { surface: string; deep: string; foam: string } | null;
}

/** The floor of the gap (AC-M14-20): the banks' lowest point, lowered if the water line would sit less than 0.25 m under what you can build on. */
export function floorOf(level: LevelSpec, mood: Mood): Floor {
  const { depth, kind, crossing } = mood.floor;
  const reach = Math.min(level.buildArea.minY, ...level.anchors.map((a) => a.y), ...(level.pierSlots ?? []).map((p) => p.y));
  const low = lowestBankY(level);
  const lowered = low === null || low + depth > reach - 0.25 + 1e-9;
  const y = lowered ? reach - 0.25 - depth : low;
  return { y, lineY: y + depth, depth, kind, crossing, lowered: lowered && low !== null, bed: mood.floor.bed, water: mood.floor.water };
}

