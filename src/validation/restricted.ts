// The restricted runs each level names (M11, AC-M11-06 to 09, 12 and 14): the optimiser run again with something taken
// away, to show that a new material or kind of terrain earns its place. Their results are stored in
// `calibration.restricted`, and re-checked on every push and by calibrate-check. DOM-free.
import type { LevelSpec, RestrictedRunId } from '../core/level';
import type { Design } from '../core/design';
import type { MaterialId } from '../core/materials';
import { optimiseLevel, type OptimiserOptions, type OptimiserResult } from './optimiser';

export type { RestrictedRunId } from '../core/level';

/** The runs named for each level, by level ID (the table in docs/acceptance/M11-levels.md). */
export const RESTRICTED_RUNS: Record<string, RestrictedRunId[]> = {
  'first-crossing': [],
  'wider-gap': [],
  'stronger-stuff': ['no-steel'],
  'soft-ground': ['rock-anchors'],
  'river-crossing': ['pier-with', 'pier-without'],
  'cable-stays': ['no-cable'],
  marsh: ['rock-anchors'],
  'heavy-river': ['pier-with', 'pier-without', 'no-steel'],
  'the-canyon': ['no-cable'],
  'last-crossing': ['rock-anchors', 'no-cable'],
};

/** Levels whose cable-free run must start from the mesh (AC-M11-08: no design is found at all). */
const MESH_NO_CABLE = new Set(['the-canyon', 'last-crossing']);

export const runsFor = (levelId: string): RestrictedRunId[] => RESTRICTED_RUNS[levelId] ?? [];

/** The optimiser options a run stands for: --rock-anchors, --pier with or without, --materials without cable or steel. */
export function runOptions(level: LevelSpec, run: RestrictedRunId): OptimiserOptions {
  const without = (...drop: MaterialId[]): MaterialId[] => level.materials.filter((m) => !drop.includes(m));
  switch (run) {
    case 'rock-anchors':
      return { rockAnchors: true };
    case 'pier-with':
      return { pier: 'with' };
    case 'pier-without':
      return { pier: 'without', start: 'template' };
    case 'no-cable':
      return { materials: without('cable'), start: MESH_NO_CABLE.has(level.id) ? 'mesh' : 'template' };
    case 'no-steel':
      return { materials: without('steel', 'cable'), start: 'mesh' };
  }
}

/** Run one restricted run of a level with a seed and a number of steps. */
export function runRestricted(level: LevelSpec, run: RestrictedRunId, opts: { seed: number; steps: number; timeLimit?: number; known?: Design[] }): OptimiserResult {
  return optimiseLevel(level, { ...runOptions(level, run), seed: opts.seed, steps: opts.steps, ...(opts.timeLimit !== undefined ? { timeLimit: opts.timeLimit } : {}), ...(opts.known?.length ? { known: opts.known } : {}) });
}
