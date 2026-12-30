// Helpers for M9 tests (physics explanations): the diagnosis fixtures (tests/fixtures/diagnosis/*.json) as a level and
// a design, playing them out in the simulation, and the figures a card must show, worked out independently from the
// SimResult and the static solver as docs/acceptance/M09-explanations.md (Conventions) defines them. Node only (no
// Playwright), so both Vitest and the browser specs can use it. Imports only modules that exist before M9.
import fs from 'node:fs';
import path from 'node:path';
import { parseDesign, type Design } from '../../src/core/design';
import { DEFAULT_LEVEL, parseLevelSpec, type LevelSpec } from '../../src/core/level';
import { loadLevel } from '../../src/core/level-schema';
import { VEHICLES, isVehicleId } from '../../src/core/vehicles';
import { createSimulation, levelRoad, type SimResult } from '../../src/physics/dynamic/simulation';
import type { VehicleState } from '../../src/physics/dynamic/vehicles';
import { analyseDesign, deckFromDesign, levelVehicle, modelFromDesign } from '../../src/physics/static/analyse';
import { solveTruss } from '../../src/physics/static/solver';
import { deckExtent, vehicleTravel } from '../../src/physics/static/vehicle-loads';
import { REPO_ROOT } from './repo';
import { standingWarren } from './trusses';

export interface DesignJson {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
  piers?: string[];
  origin?: string;
}

export type FixtureBase = 'first-crossing' | 'soft-ground' | 'river-crossing' | 'sandbox';

export interface FixtureExpect {
  rule: string;
  variant?: string;
  reason: SimResult['reason'];
  failure: null | { memberId?: string; anchorId?: string; mode: string; loadCase: 'self-weight' | 'vehicle' };
}

export interface DiagnosisFixture {
  name: string;
  description: string;
  base: FixtureBase;
  /** Level JSON to load through the test hook (a custom level): the bundled level's JSON, or the sandbox's spec, plus the overrides. */
  levelJson: Record<string, unknown>;
  level: LevelSpec;
  designJson: DesignJson;
  design: Design;
  expect: FixtureExpect;
}

export const DIAGNOSIS_FIXTURES = [
  'long-wood-strut',
  'shallow-truss',
  'square-unbraced',
  'soil-heavy',
  'cable-compression',
  'long-deck-span',
  'deck-gap',
  'deck-short',
  'tilt',
  'steep-road',
  'step-road',
  'wood-tie',
  'self-weight-buckle',
  'timeout',
  'convoy-pullout',
] as const;
export type FixtureName = (typeof DIAGNOSIS_FIXTURES)[number];

const BUNDLED: Record<Exclude<FixtureBase, 'sandbox'>, string> = { 'first-crossing': 'l01', 'soft-ground': 'l02', 'river-crossing': 'l03' };

/** The raw JSON of a bundled starter level (read at test time). */
export const starterJson = (base: Exclude<FixtureBase, 'sandbox'>): Record<string, unknown> =>
  JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `src/levels/${BUNDLED[base]}.json`), 'utf8'));

export const anchorIdsOf = (level: LevelSpec) => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);

export function diagnosisFixture(name: FixtureName): DiagnosisFixture {
  const raw = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/diagnosis', `${name}.json`), 'utf8')) as {
    description: string;
    level: { base: FixtureBase; overrides: Record<string, unknown> };
    design: DesignJson;
    expect: FixtureExpect;
  };
  const { base, overrides } = raw.level;
  const levelJson = base === 'sandbox' ? { ...structuredClone(DEFAULT_LEVEL), ...overrides } : { ...starterJson(base), ...overrides };
  const level = base === 'sandbox' ? parseLevelSpec(levelJson) : (loadLevel(levelJson) as LevelSpec);
  const design = parseDesign(JSON.stringify(raw.design), { anchorIds: anchorIdsOf(level) });
  return { name, description: raw.description, base, levelJson, level, designJson: raw.design, design, expect: raw.expect };
}

export interface Played {
  result: SimResult;
  // Revised 2026-12-30: the simulator's VehicleState now includes 'taken'.
  vehicles: { id: string; state: VehicleState }[];
}

/** Run a design to its result, as Test mode does. */
export function playOut(level: LevelSpec, design: Design): Played {
  const sim = createSimulation(level, design);
  const result = sim.runUntilDone(70);
  return { result, vehicles: sim.vehicles.map((v) => ({ id: v.id, state: v.state })) };
}

export const vehicleName = (id: string) => (isVehicleId(id) ? VEHICLES[id].name.toLowerCase() : id);

/** The vehicle a card names after a break: the one the banner names, the leading vehicle that didn't finish. */
export function namedVehicle(vehicles: Played['vehicles']): string {
  const lead = vehicles.find((v) => v.state !== 'finished') ?? vehicles[0];
  return lead ? vehicleName(lead.id) : 'vehicle';
}

/** The ending for a vehicle that left the road, following its final state as the banner does. */
export const offEnding = (state: string) => (state === 'hanging' ? 'was left hanging off the edge' : 'fell into the gap');

export const roadOf = (level: LevelSpec) => levelRoad(level)!;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** "N% across" for a ratio of the road over the gap: round(ratio × 100), clamped to 0 to 100. */
export const pctAcross = (ratio: number) => Math.round(clamp01(ratio) * 100);
/** The same for an x position over the level's road. */
export const pctAcrossAt = (level: LevelSpec, x: number) => {
  const r = roadOf(level);
  return pctAcross((x - r.start.x) / (r.end.x - r.start.x));
};

/**
 * The failure position as Force Analysis's slider value (Conventions): s = clamp((a + ratio × (b − a) − deckStart) /
 * travel, 0, 1), with a, b the road's ends; null under self-weight or with no failure.
 */
export function failureS(level: LevelSpec, design: Design, result: SimResult): number | null {
  const f = result.failure;
  if (!f || f.loadCase === 'self-weight' || f.vehicleXRatio === null) return null;
  const r = roadOf(level);
  const deck = deckFromDesign(level, design);
  const e = deckExtent(deck);
  const travel = vehicleTravel(deck, levelVehicle(level));
  if (!e || !(travel > 0)) return null;
  return clamp01((r.start.x + f.vehicleXRatio * (r.end.x - r.start.x) - e.start) / travel);
}

/** The failed member's more heavily loaded end in that state: the larger sum of member-force sizes, `a` on a tie. */
export function heavierEnd(level: LevelSpec, design: Design, memberId: string, s: number | null): string {
  const a = analyseDesign(level, design, s === null ? { loadCase: 'self-weight' } : { loadCase: 'vehicle', s });
  const m = design.members.find((q) => q.id === memberId)!;
  const load = (joint: string) => design.members.filter((q) => q.a === joint || q.b === joint).reduce((sum, q) => sum + Math.abs(a.memberForces[q.id] ?? 0), 0);
  return load(m.b) > load(m.a) ? m.b : m.a;
}

/** The free joints of a design under self-weight in the static solver, in the solver's order ([] when it's stable). */
export function freeJoints(level: LevelSpec, design: Design): string[] {
  const r = solveTruss(modelFromDesign(level, design));
  return r.stable ? [] : r.freeNodes;
}

// ---- Number formats (src/learning/format.ts, as Conventions defines it) ----

/** kN to one decimal place, without the sign: "41.3". */
export const kn = (n: number) => Math.abs(n).toFixed(1);
/** A whole percentage of a fraction: 0.913 → 91. */
export const pct = (u: number) => Math.round(u * 100);
/** Metres (or seconds) to at most 2 decimal places, trailing zeros dropped: 2.67, 4, 0.25. */
export const num = (n: number) => String(Number(n.toFixed(2)) + 0);
/** "J1", "J1 and J2", "J1, J2 and J3". */
export const listAnd = (ids: string[]) => (ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids[ids.length - 1]}`);
/** Sentences, counted by sentence-ending full stops (a full stop at the end or before a space). */
export const sentenceCount = (s: string) => (s.match(/\.(?=\s|$)/g) ?? []).length;
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---- The 200-member bridge (AC-M7-14), as a level and a design ----

/** standingWarren() as a level (its supports as anchors) and a design (the rest), with the design as the reference. */
export function standingWarrenLevel(): { level: LevelSpec; design: Design } {
  const model = standingWarren();
  const supported = new Set(model.supports.map((s) => s.node));
  const pos = new Map(model.nodes.map((n) => [n.id, n]));
  const anchors = model.supports.map((s) => ({ id: s.node, x: pos.get(s.node)!.x, y: pos.get(s.node)!.y, type: 'rock' as const, support: s.x ? ('pin' as const) : ('roller' as const) }));
  const designJson: DesignJson = {
    schemaVersion: 1,
    joints: model.nodes.filter((n) => !supported.has(n.id)).map((n) => ({ id: n.id, x: n.x, y: n.y })),
    members: model.members.map((m) => ({ id: m.id, a: m.a, b: m.b, material: m.material })),
  };
  const xs = model.nodes.map((n) => n.x);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const level = parseLevelSpec({
    schemaVersion: 2,
    id: 'standing-warren',
    name: 'standingWarren()',
    gridSpacing: 1,
    terrain: {
      banks: [
        { polygon: [{ x: minX - 6, y: 0 }, { x: minX, y: 0 }, { x: minX, y: -6 }, { x: minX - 6, y: -6 }] },
        { polygon: [{ x: maxX, y: 0 }, { x: maxX + 6, y: 0 }, { x: maxX + 6, y: -6 }, { x: maxX, y: -6 }] },
      ],
    },
    anchors,
    buildArea: { minX: minX - 1, minY: -5, maxX: maxX + 1, maxY: 5 },
    materials: ['road', 'wood', 'steel', 'cable'],
    budget: 1_000_000,
    vehicles: ['car'],
    road: { start: { x: minX, y: 0 }, end: { x: maxX, y: 0 } },
    goal: { x: maxX + 1 },
    stars: { two: 900_000, three: 800_000 },
    reference: designJson,
  });
  return { level, design: parseDesign(JSON.stringify(designJson), { anchorIds: anchors.map((a) => a.id) }) };
}
