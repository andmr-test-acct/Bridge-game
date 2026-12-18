// M18a2: the Stone arch as the game loads it (the second pack's registry), and the designs of the criteria parsed against it.
// Node only. Needs src/levels/packs.ts (M18a1) and src/levels/world/stone-arch.json (M18a2).
import { parseDesign, type Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { PACKS } from '../../../../src/levels/packs';
import { knownFixture, referenceFixture, STONE_ARCH_ID, wrongFixture } from '../../../support/m18-stone-data';
import { costOf } from '../../../support/validation';

export const worldPack = () => PACKS.find((p) => p.id === 'world')!;

/** The shipped Stone arch (the world pack's level with ID "stone-arch"). */
export function stoneArch(): LevelSpec {
  const level = worldPack().levels.find((l) => l.id === STONE_ARCH_ID);
  if (!level) throw new Error('the world pack has no level "stone-arch"');
  return level as LevelSpec;
}

export const anchorIdsOf = (level: LevelSpec) => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
export const designIn = (level: LevelSpec, json: unknown): Design => parseDesign(JSON.stringify(json), { anchorIds: anchorIdsOf(level) });

export const referenceDesign = (level: LevelSpec = stoneArch()): Design => designIn(level, level.reference);
export const wrongDesign = (level: LevelSpec = stoneArch()): Design => designIn(level, (wrongFixture() as { design: unknown }).design);
export const knownDesigns = (level: LevelSpec = stoneArch()): { name: string; cost: number; design: Design }[] =>
  knownFixture().map((k) => ({ name: k.name, cost: k.cost, design: designIn(level, k.design) }));
/** The criterion's reference, from the fixture (not the shipped level's own). */
export const referenceFromFixture = (level: LevelSpec = stoneArch()): Design => designIn(level, referenceFixture());

export { costOf };
