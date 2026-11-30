// Helpers for M11 tests (levels 1 to 10 and balancing): the plan table of docs/acceptance/M11-levels.md, written out
// once, and the criteria's testable definitions (terrain, spans, materials, vehicles), worked out here from the level
// data. Node only, and imports only modules that exist before M11 (src/levels, src/core), so it type-checks while M11
// is planned.
import type { LevelSpec } from '../../src/core/level';
import { VEHICLES, isVehicleId } from '../../src/core/vehicles';

export type Terrain = 'rock' | 'soil' | 'river' | 'canyon';
export type RestrictedRunId = 'rock-anchors' | 'pier-with' | 'pier-without' | 'no-cable' | 'no-steel';
export const RESTRICTED_RUN_IDS: readonly RestrictedRunId[] = ['rock-anchors', 'pier-with', 'pier-without', 'no-cable', 'no-steel'];

export interface PlannedLevel {
  n: number;
  id: string;
  name: string;
  /** The terrain classes the level must meet (AC-M11-01). */
  terrain: Terrain[];
  /** The terrain word its `tags` must include (AC-M11-20). */
  tag: Terrain;
  span: { min: number; max: number };
  materials: string[];
  vehicles: string[];
  difficulty: number;
  /** The word its `why` must name (AC-M11-19). */
  lesson: string;
  /** The card its typical wrong first attempt gets (AC-M11-13). */
  wrongRule: string;
  /** The restricted runs named for it (AC-M11-06 to 09 and 12), stored under calibration.restricted (AC-M11-14). */
  restricted: RestrictedRunId[];
}

const SHORT = { min: 8, max: 8 };
const MEDIUM = { min: 12, max: 14 };
const LONG = { min: 16, max: 20 };
const VERY_LONG = { min: 24, max: Infinity };
const RW = ['road', 'wood'];
const RWS = ['road', 'wood', 'steel'];
const ALL = ['road', 'wood', 'steel', 'cable'];

/** The ten levels, in play order (the table in docs/acceptance/M11-levels.md). */
export const PLAN: readonly PlannedLevel[] = [
  { n: 1, id: 'first-crossing', name: 'First crossing', terrain: ['rock'], tag: 'rock', span: SHORT, materials: RW, vehicles: ['car'], difficulty: 1, lesson: 'triangle', wrongRule: 'mechanism', restricted: [] },
  { n: 2, id: 'wider-gap', name: 'Wider gap', terrain: ['rock'], tag: 'rock', span: MEDIUM, materials: RW, vehicles: ['car'], difficulty: 2, lesson: 'deep', wrongRule: 'buckling', restricted: [] },
  { n: 3, id: 'stronger-stuff', name: 'Stronger stuff', terrain: ['rock'], tag: 'rock', span: MEDIUM, materials: RWS, vehicles: ['car'], difficulty: 3, lesson: 'steel', wrongRule: 'buckling', restricted: ['no-steel'] },
  { n: 4, id: 'soft-ground', name: 'Soft ground', terrain: ['soil'], tag: 'soil', span: SHORT, materials: RWS, vehicles: ['truck'], difficulty: 4, lesson: 'light', wrongRule: 'anchor-pullout', restricted: ['rock-anchors'] },
  { n: 5, id: 'river-crossing', name: 'River crossing', terrain: ['river'], tag: 'river', span: LONG, materials: RWS, vehicles: ['truck'], difficulty: 5, lesson: 'pier', wrongRule: 'buckling', restricted: ['pier-with', 'pier-without'] },
  { n: 6, id: 'cable-stays', name: 'Cable stays', terrain: ['rock'], tag: 'rock', span: LONG, materials: ALL, vehicles: ['truck'], difficulty: 6, lesson: 'cable', wrongRule: 'cable-slack-collapse', restricted: ['no-cable'] },
  { n: 7, id: 'marsh', name: 'Marsh', terrain: ['soil'], tag: 'soil', span: LONG, materials: ALL, vehicles: ['truck'], difficulty: 7, lesson: 'rock', wrongRule: 'anchor-pullout', restricted: ['rock-anchors'] },
  { n: 8, id: 'heavy-river', name: 'Heavy river', terrain: ['river'], tag: 'river', span: LONG, materials: ALL, vehicles: ['heavy-truck'], difficulty: 8, lesson: 'steel', wrongRule: 'buckling', restricted: ['pier-with', 'pier-without', 'no-steel'] },
  { n: 9, id: 'the-canyon', name: 'The canyon', terrain: ['canyon'], tag: 'canyon', span: VERY_LONG, materials: ALL, vehicles: ['heavy-truck'], difficulty: 9, lesson: 'hang', wrongRule: 'bottom-chord-tension', restricted: ['no-cable'] },
  { n: 10, id: 'last-crossing', name: 'Last crossing', terrain: ['canyon', 'soil'], tag: 'canyon', span: VERY_LONG, materials: ALL, vehicles: ['truck', 'truck'], difficulty: 10, lesson: 'rock', wrongRule: 'anchor-pullout', restricted: ['rock-anchors', 'no-cable'] },
];
export const PLAN_IDS = PLAN.map((p) => p.id);

/** The LEVELS (or raw JSON) list, checked to be the ten planned levels in order; the fixture check of every M11 test. */
export function tenLevels<T>(levels: readonly T[]): T[] {
  const ids = levels.map((l) => (l as { id?: unknown }).id);
  if (JSON.stringify(ids) !== JSON.stringify(PLAN_IDS)) throw new Error(`fixture check: the ten planned levels, in order; got ${JSON.stringify(ids)}`);
  return [...levels];
}

const EPS = 1e-6;
export const roadY = (l: LevelSpec) => l.road!.start.y;
export const span = (l: LevelSpec) => l.road!.end.x - l.road!.start.x;
export const roadLevelAnchors = (l: LevelSpec) => l.anchors.filter((a) => Math.abs(a.y - roadY(l)) <= EPS);
const strictlyInside = (l: LevelSpec, x: number) => x > l.road!.start.x + EPS && x < l.road!.end.x - EPS;
const lowestBank = (l: LevelSpec) => Math.min(...(l.terrain?.banks ?? []).flatMap((b) => b.polygon.map((p) => p.y)));

/** AC-M11-01's terrain definitions, from the level data. */
export const TERRAIN: Record<Terrain, (l: LevelSpec) => boolean> = {
  rock: (l) => l.anchors.every((a) => a.type === 'rock') && !(l.pierSlots ?? []).length,
  soil: (l) => roadLevelAnchors(l).length > 0 && roadLevelAnchors(l).every((a) => a.type === 'soil' && typeof a.capacity === 'number'),
  river: (l) => (l.pierSlots ?? []).some((p) => strictlyInside(l, p.x)),
  canyon: (l) =>
    !l.anchors.some((a) => strictlyInside(l, a.x)) &&
    !(l.pierSlots ?? []).some((p) => strictlyInside(l, p.x)) &&
    lowestBank(l) <= roadY(l) - 12 + EPS &&
    l.anchors.filter((a) => a.y - roadY(l) >= 4 - EPS).length >= 2,
};

/** The total mass of a level's vehicles, in kg. */
export const totalMass = (vehicles: readonly string[]) => vehicles.reduce((s, v) => s + (isVehicleId(v) ? VEHICLES[v].mass : NaN), 0);
