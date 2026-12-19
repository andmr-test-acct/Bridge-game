// The restricted runs each level names (M11, AC-M11-06 to 09, 12 and 14): the optimiser run again with something taken
// away, to show that a new material or kind of terrain earns its place. Their results are stored in
// `calibration.restricted`, and re-checked on every push and by calibrate-check. DOM-free.
import type { LevelSpec, RestrictedRunId } from '../core/level';
import type { Design } from '../core/design';
import type { MaterialId } from '../core/materials';
import { WORLD_RESTRICTED_RUNS } from '../levels/world/checks';
import { optimiseLevel, type OptimiserOptions, type OptimiserResult } from './optimiser';

export type { RestrictedRunId } from '../core/level';

/** The runs named for each level, by level ID (the table in docs/acceptance/M11-levels.md). */
export const RESTRICTED_RUNS: Record<string, RestrictedRunId[]> = {
  'first-crossing': [],
  'wider-gap': [],
  'stronger-stuff': ['no-steel'],
  'soft-ground': ['rock-anchors'],
  'river-crossing': ['pier-without', 'one-pier', 'deep-pier'],
  'cable-stays': ['no-cable'],
  marsh: ['rock-anchors'],
  'heavy-river': ['pier-without', 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel'],
  'the-canyon': ['no-cable'],
  'last-crossing': ['rock-anchors', 'no-cable'],
};

/** Levels whose cable-free run must start from the mesh (AC-M11-08: no design is found at all). */
const MESH_NO_CABLE = new Set(['the-canyon', 'last-crossing']);

export const runsFor = (levelId: string): RestrictedRunId[] => RESTRICTED_RUNS[levelId] ?? WORLD_RESTRICTED_RUNS[levelId] ?? [];

/** The slot standing in the deepest water (lowest bottomY; a tie: the first in pierSlots), as a set; none without slots. */
export function deepestSlot(level: LevelSpec): string[] {
  const slots = level.pierSlots ?? [];
  if (!slots.length) return [];
  return [slots.reduce((a, b) => (b.bottomY < a.bottomY - 1e-9 ? b : a)).id];
}

/** The optimiser options a run stands for: --rock-anchors, --pier with or without, --materials without cable or steel. */
export function runOptions(level: LevelSpec, run: RestrictedRunId): OptimiserOptions {
  const without = (...drop: MaterialId[]): MaterialId[] => level.materials.filter((m) => !drop.includes(m));
  switch (run) {
    case 'rock-anchors':
      return { rockAnchors: true };
    case 'pier-with':
      return { pier: 'with' };
    case 'pier-without':
      // M16: exactly no pier, from the templates (and the mirror-image start, which a symmetric set doesn't need).
      return { piers: [] };
    case 'one-pier':
      return { pier: 'choose', pierCount: 1 };
    case 'two-piers':
      return { pier: 'choose', pierCount: 2 };
    case 'deep-pier':
      return { piers: deepestSlot(level) };
    case 'no-pier-no-steel':
      return { materials: level.materials.filter((m) => m === 'road' || m === 'wood'), pier: 'without', start: 'mesh' };
    case 'no-cable':
      return { materials: without('cable'), start: MESH_NO_CABLE.has(level.id) ? 'mesh' : 'template' };
    case 'no-steel':
      return { materials: without('steel', 'cable'), start: 'mesh' };
  }
}

/** Run one restricted run of a level with a seed and a number of steps. */
/** `piers` re-runs only that set (calibrate-check on a stored one-pier or two-piers result, M16). */
export function runRestricted(level: LevelSpec, run: RestrictedRunId, opts: { seed: number; steps: number; timeLimit?: number; known?: Design[]; piers?: string[] }): OptimiserResult {
  const base = runOptions(level, run);
  const options: OptimiserOptions = opts.piers ? { ...base, pier: undefined, pierCount: undefined, piers: opts.piers } : base;
  return optimiseLevel(level, { ...options, seed: opts.seed, steps: opts.steps, ...(opts.timeLimit !== undefined ? { timeLimit: opts.timeLimit } : {}), ...(opts.known?.length ? { known: opts.known } : {}) });
}
