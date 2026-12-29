// The level's number and name for the top bar and the result panel (AC-M13-04). DOM-free.
import type { LevelSpec } from '../core/level';
import type { Place } from '../game';

/** "Level {n} · {name}" for a pack level (n counts within its pack), "Sandbox" or another free-build site's name, or a sandbox save's or custom level's name. */
export function levelTitle(place: Place, level: LevelSpec, levels: readonly LevelSpec[]): string {
  if (place.kind === 'sandbox') return level.id.startsWith('sandbox:') ? level.name : 'Sandbox';
  // A sandbox save's level carries the save's name (M22).
  if (place.kind !== 'level') return level.name;
  const own = levels[place.index];
  if (!own) return level.name;
  const pack = own.pack ?? 'main';
  const n = levels.slice(0, place.index + 1).filter((l) => (l.pack ?? 'main') === pack).length;
  return `Level ${n} · ${own.name}`;
}
