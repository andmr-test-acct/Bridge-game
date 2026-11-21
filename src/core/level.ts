// Level data. M3 needs anchors, build area, materials and budget; the full
// level schema (validation messages, migrations) arrives in M6.
import type { Bounds, Vec2 } from './geometry';
import { isMaterialId, type MaterialId } from './materials';
import { isVehicleId, type VehicleId } from './vehicles';
import { DEMO_SCENE, type Scene, type TerrainBank } from './scene';

export type Support = 'pin' | 'roller';

export interface Anchor extends Vec2 {
  id: string;
  type: 'rock' | 'soil';
  /** A pin holds in every direction; a roller holds vertically and slides sideways. Default pin. */
  support?: Support;
  /** Soil anchors: the largest reaction (kN) the ground can hold. */
  capacity?: number;
}

export interface LevelSpec {
  schemaVersion: 1;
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
  /** Test vehicles, in order of crossing; defaults to the car. */
  vehicles?: VehicleId[];
  /** The player may choose the vehicle (the sandbox); otherwise the level's vehicles always cross (AC-M5-21). */
  vehicleChoice?: boolean;
  /** Test mode: seconds a vehicle may go without progress before it has stalled (default 5). */
  stallSeconds?: number;
  /** Test mode: seconds before the run times out (default 60). */
  timeLimit?: number;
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
  if (l!.schemaVersion !== 1) fail(`unsupported schemaVersion ${String(l!.schemaVersion)}`);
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
