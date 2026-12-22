// What the calibration check says about a restricted run that the time limit stopped (AC-M11-14, revised 2026-12-22): a
// run that was cut off must not read like one that finished.
import type { OptimiserResult } from '../../src/validation/optimiser';

export const cutOffLine = (run: string, r: OptimiserResult): string => `the ${run} run was cut off by the time limit after ${r.stepsRun} of ${r.steps} steps, so it wasn't fully checked`;

/** For a run that found no design, when none is recorded either. */
export const noDesignLine = (run: string, r: OptimiserResult): string =>
  r.stoppedByTimeLimit ? `the ${run} run found no design before it was cut off (none is recorded)` : `the ${run} run still finds no design, as recorded`;
