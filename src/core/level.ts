// Level data. M3 needs anchors, build area, materials and budget; the full
// level schema (validation messages, migrations) arrives in M6.
import { checkShipChannel } from './ship-channel';
import { checkTowers } from './tower-schema';
import type { Tower } from './towers';
export { insideTower, TOWER_REFUSAL, type Tower } from './towers';
import type { Bounds, Vec2 } from './geometry';
import { isMaterialId, type MaterialId } from './materials';
import { isVehicleId, type VehicleId } from './vehicles';
import { DEMO_SCENE, type Scene, type TerrainBank } from './scene';
import { isDesign, type Design } from './design';
import type { MoodId } from './mood-ids';

export type Support = 'pin' | 'roller';

export interface Anchor extends Vec2 {
  id: string;
  type: 'rock' | 'soil';
  /** A pin holds in every direction; a roller holds vertically and slides sideways. Default pin. */
  support?: Support;
  /** Soil anchors: the largest reaction (kN) the ground can hold. */
  capacity?: number;
}

/** A place in a river where a pier can be bought (AC-M6-04). Its top (x, y) becomes an anchor. */
export interface PierSlot {
  id: string;
  x: number;
  y: number;
  /** The riverbed: the pier is drawn from here up to y. On a level with a `riverbed`, filled in by loadLevel (M16). */
  bottomY: number;
  /** On a level with a `riverbed`, the slot's own cost if given, else pierPrice(water) (M16, AC-M16-01). */
  cost: number;
  /** Metres of water at the slot, to 0.01: only on a level with a `riverbed` (M16). */
  water?: number;
  /** Set when the price came from the depth rule (M16). */
  priced?: 'depth';
}

/** The price rule (M16, AC-M16-01): $1,400 plus $500 per metre of water, rounded to the nearest $50 (halves up). */
export const PIER_BASE_PRICE = 1400;
export const PIER_PRICE_PER_METRE = 500;
export function pierPrice(water: number): number {
  return Math.round((PIER_BASE_PRICE + PIER_PRICE_PER_METRE * Math.max(0, water)) / 50) * 50;
}

/** A slot's water as the player reads it: metres to the nearest 0.1, a plain decimal ("4", "1.5"). */
export function waterText(water: number): string {
  return String(Math.round(water * 10) / 10);
}

/** The riverbed's height at x (straight lines between points; flat past either end). Exact at a point's own x. */
export function riverbedYAt(points: readonly Vec2[], x: number): number {
  if (!points.length) return NaN;
  if (x <= points[0].x) return points[0].y;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (x === b.x) return b.y;
    if (x < b.x) return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  }
  return points[points.length - 1].y;
}

/** An extra objective a level adds, by type (see src/scoring/objectives.ts). */
export interface ObjectiveSpec {
  type: string;
  [param: string]: unknown;
}

/** The real bridge behind a world level, shown on a card after the first pass and kept in the bridge book (M18b1, AC-M18-16). */
export interface BridgeCard {
  name: string;
  place: string;
  /** A short phrase, such as "built 1357 to 1402". */
  year: string;
  /** A short phrase, such as "16 arches, 516 m long". */
  span: string;
  /** One or two sentences on why it is built this way. */
  why: string;
  /** 0 to 4 other bridges of the same type, each "<name>, <country>". */
  more: string[];
  /** One or two sentences about the real bridge, shown in the bridge book (M18b3, at most 200 characters). */
  about: string;
  /** A small SVG drawing of the bridge (M18b3, viewBox 0 0 200 120, at most 2,048 bytes). */
  picture: string;
  /** A page on en.wikipedia.org about the bridge, opened in a new tab (M18b1, revised 2026-12-20). */
  link: string;
}

export interface ShipChannel { minX: number; maxX: number; topY: number }

export interface LevelSpec {
  /** 1 for older levels; 2 adds road, goal, stars, pier slots, objectives and a reference design (M6). */
  schemaVersion: 1 | 2;
  id: string;
  name: string;
  gridSpacing: number;
  terrain: { banks: TerrainBank[] };
  anchors: Anchor[];
  buildArea: Bounds;
  /** x of the mirror tool's axis; defaults to the midpoint between the outermost anchors. */
  mirrorAxisX?: number;
  materials: MaterialId[];
  budget: number;
  /** A sentence or two shown in Build (the level note). */
  description?: string;
  /** Test vehicles, in order of crossing; defaults to the car. */
  vehicles?: VehicleId[];
  /** The player may choose the vehicle (the sandbox); otherwise the level's vehicles always cross (AC-M5-21). */
  vehicleChoice?: boolean;
  /** Test mode: seconds a vehicle may go without progress before it has stalled (default 5). */
  stallSeconds?: number;
  /** Test mode: seconds before the run times out (default 60). */
  timeLimit?: number;
  /** Where the approach roads meet the gap (M6, AC-M6-19). */
  road?: { start: Vec2; end: Vec2 };
  /** The goal flag: a vehicle has crossed when its rearmost wheel passes x. */
  goal?: { x: number };
  /** Cost thresholds for ★★ and ★★★ (AC-M6-10). */
  stars?: { two: number; three: number };
  /** The engineer's cost (M17a, AC-M17-34): your best at or below it has the badge. Fixed; calibration doesn't change it. */
  engineerCost?: number;
  towers?: Tower[];
  shipChannel?: ShipChannel;
  pierSlots?: PierSlot[];
  /** The river's bed, a line of points from bank to bank (M16, decision 10). Each slot stands on it. */
  riverbed?: { points: Vec2[] };
  objectives?: ObjectiveSpec[];
  /** A design that passes the level (design JSON as an object). */
  reference?: unknown;
  /** Two text hints, each with an optional "Why?" (M19b), and optionally the reference members hint 3 shows (M8); without
   *  `partial`, the first third of the span. */
  hints?: { text: [string, string]; why?: [string, string]; partial?: string[] };
  /** "Why this works": a short written explanation of the reference design (M9). */
  why?: string;
  /** How hard the level is, a whole number from 1 (easiest) to 10; calibration sets the budget and stars from it (M10). */
  difficulty?: number;
  /** The look of the scenery behind the bridge (M14c); without it the game picks one from the ground. */
  mood?: MoodId;
  /** The pack the level belongs to, a lower-case name such as "main" (M11, decision 5). */
  pack?: string;
  /** One to four lower-case words about the level, naming its terrain (M11). */
  tags?: string[];
  /** The real bridge behind the level (M18b1): required on every level of the world pack, absent on the main levels. */
  card?: BridgeCard;
  /** The optimiser's best design and how it was found, stored by `optimize-level --write` (M10). */
  calibration?: LevelCalibration;
}

/** What calibration stores beside the hand-built reference (M10, decision 3). */
export interface LevelCalibration {
  bestCost: number;
  design: Design;
  seed: number;
  steps: number;
  /** OPTIMISER_VERSION when it was found. */
  optimiser: number;
  /** The run started from the level's known designs too (M15, AC-M15-02); absent on results stored before M15. */
  fromKnown?: boolean;
  /** The best design of each restricted run named for the level (M11, AC-M11-14); `null` when none was found. */
  restricted?: Partial<Record<RestrictedRunId, RestrictedResult>>;
}

/** M16 adds one-pier, two-piers, deep-pier and no-pier-no-steel; pier-with stays valid for older files, but no level names it. */
export const RESTRICTED_RUN_IDS = ['rock-anchors', 'pier-with', 'pier-without', 'no-cable', 'no-steel', 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel'] as const;
export type RestrictedRunId = (typeof RESTRICTED_RUN_IDS)[number];

export interface RestrictedResult {
  bestCost: number | null;
  design: Design | null;
  seed: number;
  steps: number;
  /** The run started from the level's known designs too (M15, AC-M15-02). */
  fromKnown?: boolean;
}

/** A level after loadLevel: road, goal and stars are always present. */
export type LoadedLevel = LevelSpec & { road: { start: Vec2; end: Vec2 }; goal: { x: number }; stars: { two: number; three: number } };

/** The level's anchors plus every pier the design has bought (each a rock pin at the slot's top). */
export function anchorsWithPiers(level: LevelSpec, piers: readonly string[] | undefined): Anchor[] {
  const bought = (level.pierSlots ?? []).filter((p) => piers?.includes(p.id));
  return [...level.anchors, ...bought.map((p) => ({ id: p.id, x: p.x, y: p.y, type: 'rock' as const, support: 'pin' as const }))];
}

/** Cost of the piers a design has bought. */
export function pierCost(level: LevelSpec, piers: readonly string[] | undefined): number {
  return (level.pierSlots ?? []).filter((p) => piers?.includes(p.id)).reduce((s, p) => s + p.cost, 0);
}

export class LevelError extends Error {}

export function mirrorAxisOf(level: LevelSpec): number {
  if (typeof level.mirrorAxisX === 'number') return level.mirrorAxisX;
  const xs = level.anchors.map((a) => a.x);
  return xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : (level.buildArea.minX + level.buildArea.maxX) / 2;
}

export function sceneOf(level: LevelSpec): Scene {
  return { banks: level.terrain.banks, gridSpacing: level.gridSpacing };
}

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const isPoint = (p: unknown): p is Vec2 => !!p && finite((p as Vec2).x) && finite((p as Vec2).y);

/** Minimal structural check of level JSON (full schema in M6). Throws LevelError. */
export function parseLevelSpec(input: unknown): LevelSpec {
  const l = input as Partial<LevelSpec> | null;
  const fail = (msg: string): never => {
    throw new LevelError(`Invalid level: ${msg}`);
  };
  if (!l || typeof l !== 'object') fail('not an object');
  if (l!.schemaVersion !== 1 && l!.schemaVersion !== 2) fail(`unsupported schemaVersion ${String(l!.schemaVersion)}`);
  if (typeof l!.id !== 'string') fail('id must be a string');
  if (!finite(l!.gridSpacing) || l!.gridSpacing <= 0) fail('gridSpacing must be > 0');
  const banks = l!.terrain?.banks;
  if (!Array.isArray(banks) || banks.some((b) => !Array.isArray(b?.polygon) || !b.polygon.every(isPoint))) {
    fail('terrain.banks must be polygons');
  }
  if (!Array.isArray(l!.anchors) || l!.anchors.some((a) => !isPoint(a) || typeof a.id !== 'string')) {
    fail('anchors must have id, x and y');
  }
  const ba = l!.buildArea;
  if (!ba || ![ba.minX, ba.minY, ba.maxX, ba.maxY].every(finite) || ba.minX >= ba.maxX || ba.minY >= ba.maxY) {
    fail('buildArea must be a non-empty box');
  }
  for (const a of l!.anchors ?? []) {
    if (a.type !== undefined && a.type !== 'rock' && a.type !== 'soil') fail(`anchor ${a.id} has unknown type "${String(a.type)}"`);
    if (a.type === 'soil' && !(finite(a.capacity) && a.capacity > 0)) fail(`soil anchor ${a.id} needs a capacity > 0`);
    if (a.support !== undefined && a.support !== 'pin' && a.support !== 'roller') {
      fail(`anchor ${a.id} has unknown support "${String(a.support)}" (expected pin or roller)`);
    }
  }
  if (!Array.isArray(l!.materials) || !l!.materials.every(isMaterialId)) fail('materials must be known material IDs');
  if (l!.vehicles !== undefined && (!Array.isArray(l!.vehicles) || !l!.vehicles.every(isVehicleId))) {
    fail('vehicles must be known vehicle IDs');
  }
  if (!finite(l!.budget) || l!.budget < 0) fail('budget must be ≥ 0');
  if (l!.vehicleChoice !== undefined && typeof l!.vehicleChoice !== 'boolean') fail('vehicleChoice must be true or false');
  for (const key of ['stallSeconds', 'timeLimit'] as const) {
    const v = l![key];
    if (v !== undefined && !(finite(v) && v > 0)) fail(`${key} must be a number of seconds > 0`);
  }
  checkShipChannel(l!.shipChannel, l!.road, l!.buildArea, (p, msg) => fail(p + ': ' + msg));
  checkTowers(l!.towers, l!.anchors, l!.road, (p, msg) => fail(p + ': ' + msg));
  const spec = structuredClone(l) as LevelSpec;
  spec.name ??= spec.id;
  for (const a of spec.anchors) {
    a.type ??= 'rock';
    a.support ??= 'pin';
  }
  return spec;
}

/**
 * Sandbox level used until levels are loaded from files (M6). Each bank has an
 * anchor at road level and one 2 m down its face, so a first road segment can be
 * braced into a stable triangle straight away. The right bank's road-level anchor
 * is a roller, as under a real bridge, so the deck carries tension. Every
 * material is available, and the player chooses the vehicle.
 */
export const DEFAULT_LEVEL: LevelSpec = {
  schemaVersion: 1,
  id: 'sandbox',
  name: 'Sandbox',
  gridSpacing: DEMO_SCENE.gridSpacing,
  terrain: { banks: DEMO_SCENE.banks },
  anchors: [
    { id: 'A1', x: 0, y: 0, type: 'rock', support: 'pin' },
    { id: 'A2', x: 12, y: 0, type: 'rock', support: 'roller' },
    { id: 'A3', x: 0, y: -2, type: 'rock', support: 'pin' },
    { id: 'A4', x: 12, y: -2, type: 'rock', support: 'pin' },
  ],
  buildArea: { minX: -1, minY: -5, maxX: 13, maxY: 5 },
  mirrorAxisX: 6,
  materials: ['road', 'wood', 'steel', 'cable'],
  budget: 10000,
  vehicleChoice: true,
};

/** Every piece ends on one of the design's joints, or on an anchor or a bought pier of the level (M21). */
export function designFits(d: Design, level: LevelSpec): boolean {
  const piers = d.piers ?? [];
  return piers.every((p) => level.pierSlots?.some((s) => s.id === p)) && isDesign(d, anchorsWithPiers(level, piers).map((a) => a.id));
}
