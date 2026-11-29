// Levels by ID, not by position (M11 decision 1, approved 2026-11-29). M11 puts Wider gap and Stronger stuff in at
// levels 2 and 3, so Soft ground and River crossing move from 2 and 3 to 4 and 5. Tests that mean a particular level
// pick it by ID with these, so they keep their meaning in either order. Pure: no browser or test-runner imports, so
// logic and browser tests can both use it.
//
// The file names don't move (M11 decision 2): l01 to l03 keep their names, so starter(n) and starterLevel(n), which
// read src/levels/l0n.json, still mean First crossing, Soft ground and River crossing.

export const FIRST_CROSSING = 'first-crossing';
export const SOFT_GROUND = 'soft-ground';
export const RIVER_CROSSING = 'river-crossing';
/** The three levels that existed before M11, in their file order (l01, l02, l03). */
export const STARTER_LEVEL_IDS = [FIRST_CROSSING, SOFT_GROUND, RIVER_CROSSING] as const;
export type StarterLevelId = (typeof STARTER_LEVEL_IDS)[number];

/** The level with this ID from a list in play order (LEVELS, BUNDLED_LEVEL_JSON, …); throws if it isn't there. */
export function byId<T>(levels: readonly T[], id: string): T {
  const found = levels.find((l) => (l as { id?: unknown }).id === id);
  if (!found) throw new Error(`no level with id "${id}"`);
  return found;
}

/** Its position (0-based) in a list in play order; throws if it isn't there. */
export function indexOfId(levels: readonly unknown[], id: string): number {
  const i = levels.findIndex((l) => (l as { id?: unknown }).id === id);
  if (i < 0) throw new Error(`no level with id "${id}"`);
  return i;
}

/** The three starter levels, picked by ID from a list in play order. */
export const starterLevelsOf = <T>(levels: readonly T[]): T[] => STARTER_LEVEL_IDS.map((id) => byId(levels, id));
