// The reference and its margin (AC-M10-06, 07, 08): a design must cross, within the budget, with the level's own
// vehicles; then it must still cross with every vehicle 10% heavier and with its joints nudged by up to 2% of the grid
// (five seeded trials). All trials run, and every failure is listed. DOM-free.
import { designCost, type Design } from '../core/design';
import { anchorsWithPiers, pierCost, type LevelSpec } from '../core/level';
import { VEHICLES, isVehicleId, type Vehicle } from '../core/vehicles';
import { failureBanner } from '../scoring/banner';
import { createSimulation, levelVehicles, type SimResult } from '../physics/dynamic/simulation';
import { mulberry32 } from './random';

export const HEAVIER_FACTOR = 1.1;
export const NUDGE_FRACTION = 0.02;
export const DEFAULT_SEEDS = [1, 2, 3, 4, 5];

export interface RobustnessFailure {
  trial: 'heavier' | 'nudged';
  seed: number | null;
  message: string;
  banner?: string | null;
}

export interface RobustnessReport {
  /** The normal run passes: a win, with a cost within the budget. */
  passes: boolean;
  /** "reference-fails: …" when it doesn't. */
  message: string | null;
  /** The failure banner of the normal run, when it fails. */
  banner?: string | null;
  /** Every margin trial survived. */
  robust: boolean;
  failures: RobustnessFailure[];
}

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const vehicleName = (id: string) => (isVehicleId(id) ? VEHICLES[id].name.toLowerCase() : id);

/** A design's cost: members plus bought piers. */
export const costOf = (level: LevelSpec, design: Design): number => designCost(design, anchorsWithPiers(level, design.piers)) + pierCost(level, design.piers);

/** The level's vehicles with every mass multiplied (axle shares unchanged). */
export function heavierVehicles(level: LevelSpec, factor = HEAVIER_FACTOR): Vehicle[] {
  return levelVehicles(level).map((v) => ({ ...v, mass: v.mass * factor }));
}

/**
 * Trial `seed`: mulberry32(seed) gives each free joint, in the design's joint order, an x offset and then a y offset,
 * each uniform in ±2% of the grid. Anchors and piers aren't joints, so they never move.
 */
export function nudgeDesign(design: Design, seed: number, gridSpacing: number): Design {
  const random = mulberry32(seed);
  const span = NUDGE_FRACTION * gridSpacing;
  const out = structuredClone(design);
  for (const j of out.joints) {
    const dx = (2 * random() - 1) * span;
    const dy = (2 * random() - 1) * span;
    j.x += dx;
    j.y += dy;
  }
  return out;
}

export interface Run {
  result: SimResult;
  /** "the truck fell into the gap (Steel member M3 failed …)", for messages; null on a win. */
  what: string | null;
  banner: string | null;
}

/** Run a design with the level's own vehicles (or the given ones) to its outcome. */
export function runDesign(level: LevelSpec, design: Design, vehicles: Vehicle[] = levelVehicles(level)): Run {
  const sim = createSimulation(level, design, { vehicles: vehicles.map((vehicle) => ({ vehicle })) });
  const result = sim.runUntilDone();
  const infos = sim.vehicles.map((v) => ({ id: v.id, state: v.state }));
  const banner = failureBanner(result, infos, vehicleName);
  if (result.outcome === 'win') return { result, what: null, banner: null };
  const off = infos.find((v) => v.state === 'hanging' || v.state === 'falling');
  const lead = off ?? infos.find((v) => v.state !== 'finished') ?? infos[0];
  const name = lead ? vehicleName(lead.id) : 'vehicle';
  let phrase: string;
  switch (result.reason) {
    case 'vehicle_fell':
      phrase = off?.state === 'hanging' ? 'was left hanging off the edge' : 'fell into the gap';
      break;
    case 'stalled':
      phrase = 'got stuck';
      break;
    case 'timeout':
      phrase = 'ran out of time';
      break;
    default:
      phrase = 'failed';
  }
  const sentence = `the ${name} ${phrase}`;
  // The banner goes in brackets only when it says something more than the sentence does (a member that failed, say).
  const same = (a: string, b: string) => a.toLowerCase().replace(/[.\s]+$/, '') === b.toLowerCase();
  return { result, what: banner && !same(banner, sentence) ? `${sentence} (${banner})` : sentence, banner };
}

export function checkReference(level: LevelSpec, design: Design, opts: { seeds?: number[] } = {}): RobustnessReport {
  const seeds = opts.seeds ?? DEFAULT_SEEDS;
  const run = runDesign(level, design);
  const cost = costOf(level, design);
  if (run.result.outcome !== 'win') return { passes: false, message: `reference-fails: ${run.what}`, banner: run.banner, robust: false, failures: [] };
  if (cost > level.budget) {
    return { passes: false, message: `reference-fails: the design crosses, but costs ${money(cost)}, over the budget of ${money(level.budget)}`, robust: false, failures: [] };
  }

  const failures: RobustnessFailure[] = [];
  const heavy = runDesign(level, design, heavierVehicles(level));
  if (heavy.result.outcome !== 'win') {
    failures.push({ trial: 'heavier', seed: null, message: `not-robust: with every vehicle 10% heavier, ${heavy.what}`, banner: heavy.banner });
  }
  for (const seed of seeds) {
    const nudged = runDesign(level, nudgeDesign(design, seed, level.gridSpacing));
    if (nudged.result.outcome !== 'win') {
      failures.push({ trial: 'nudged', seed, message: `not-robust: in nudged trial ${seed} (seed ${seed}), ${nudged.what}`, banner: nudged.banner });
    }
  }
  return { passes: true, message: null, robust: failures.length === 0, failures };
}

/** The first thing a margin check found wrong, for a quick pass/fail. */
export function survivesMargin(level: LevelSpec, design: Design): boolean {
  const r = checkReference(level, design);
  return r.passes && r.robust;
}
