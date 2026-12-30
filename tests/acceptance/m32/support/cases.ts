// M32: the bridges behind each line (docs/acceptance/M32-result-lines.md), for the logic tests. All are built from the levels and their
// wrong attempts at run time, so no design is written down here. Node only.
import type { Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { ALL_LEVELS } from '../../../../src/levels/packs';
import { designFor } from '../../../support/m31-runs';

export const levelOf = (id: string): LevelSpec => {
  const level = ALL_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`no level "${id}"`);
  return level as LevelSpec;
};
export const reference = (id: string): Design => designFor(levelOf(id), 'reference');
export const wrong = (id: string): Design => designFor(levelOf(id), 'wrong');

/** Stronger stuff's reference with one steel piece in wood: it breaks, and nothing else is over its limit. */
export function onlyWeakSpot(): Design {
  const d = reference('stronger-stuff');
  return { ...d, members: d.members.map((m) => (m.id === 'M23' ? { ...m, material: 'wood' as const } : m)) };
}
