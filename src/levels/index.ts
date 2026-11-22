// The bundled levels, in play order (REQUIREMENTS §7.3). They are imported into the
// bundle, so the game needs no network to load them (AC-M6-03). The starter levels
// (M6) have hand-set budgets and star thresholds; M10's optimiser recalibrates them,
// and M11 completes the set of ten.
import { loadLevel } from '../core/level-schema';
import type { LoadedLevel } from '../core/level';
import l01 from './l01.json';
import l02 from './l02.json';
import l03 from './l03.json';

/** The raw JSON of each bundled level, in order. */
export const BUNDLED_LEVEL_JSON: readonly unknown[] = [l01, l02, l03];

export const LEVELS: readonly LoadedLevel[] = BUNDLED_LEVEL_JSON.map((raw) => loadLevel(raw));

export function levelIndex(id: string): number {
  return LEVELS.findIndex((l) => l.id === id);
}
