import { createSimulation, levelVehicles } from './src/physics/dynamic/simulation';
import { makeShake, type Shake } from './src/physics/loads/shake';
import { costOf, heavierVehicles, nudgeDesign, type RobustnessReport } from './src/validation/robustness';
import type { LevelSpec } from './src/core/level';
import type { Design } from './src/core/design';
export const Q: { shake: Shake | null; g: number } = { shake: null, g: 0 };
export const setQuake = (g: number, seed = 1) => {
  Q.g = g;
  Q.shake = g ? makeShake({ strength: g, seed }) : null;
};
/** Does it win under the shake? (A win is enough, as in the game.) */
export const wins = (l: LevelSpec, d: Design, v = levelVehicles(l)): boolean =>
  createSimulation(l, d, { vehicles: v.map((vehicle) => ({ vehicle })), ...(Q.shake ? { shake: Q.shake } : {}) }).runUntilDone().outcome === 'win';
/** As checkReference, under the shake, stopping at the first failure. */
export function quakeMargin(level: LevelSpec, design: Design): RobustnessReport {
  const no = (passes: boolean): RobustnessReport => ({ passes, message: passes ? null : 'fails', robust: false, failures: [] });
  if (costOf(level, design) > level.budget || !wins(level, design)) return no(false);
  if (!wins(level, design, heavierVehicles(level))) return no(true);
  for (const s of [1, 2, 3, 4, 5]) if (!wins(level, nudgeDesign(design, s, level.gridSpacing))) return no(true);
  return { passes: true, message: null, robust: true, failures: [] };
}
