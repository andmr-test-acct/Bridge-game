// The bundled levels, in play order (REQUIREMENTS §7.3). They are imported into the
// bundle, so the game needs no network to load them (AC-M6-03). M11 completes the set
// of ten, with budgets and stars set by M10's calibration.
import { loadLevel } from '../core/level-schema';
import type { LoadedLevel } from '../core/level';
import l01 from './l01.json';
import l02 from './l02.json';
import l03 from './l03.json';
import widerGap from './wider-gap.json';
import strongerStuff from './stronger-stuff.json';
import cableStays from './cable-stays.json';
import marsh from './marsh.json';
import heavyRiver from './heavy-river.json';
import theCanyon from './the-canyon.json';
import lastCrossing from './last-crossing.json';

/**
 * The raw JSON of each bundled level, in play order (REQUIREMENTS §7.3, M11 decisions 1 and 2): the play order is set here
 * and nowhere else. l01 to l03 keep their file names, but Soft ground and River crossing are levels 4 and 5.
 */
export const BUNDLED_LEVEL_JSON: readonly unknown[] = [l01, widerGap, strongerStuff, l02, l03, cableStays, marsh, heavyRiver, theCanyon, lastCrossing];

export const LEVELS: readonly LoadedLevel[] = BUNDLED_LEVEL_JSON.map((raw) => loadLevel(raw));

export function levelIndex(id: string): number {
  return LEVELS.findIndex((l) => l.id === id);
}
