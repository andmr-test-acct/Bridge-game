// M18b1: the Stone viaduct as the game loads it, and the designs of AC-M18-19, parsed against it. Node only.
// Needs src/levels/packs.ts (M18a1) and src/levels/world/stone-viaduct.json (M18b1). Data files (the checked draft, the wrong
// attempt, the known designs) are fixtures; this file imports from src/, so it stays in acceptance/m18/support/ (TESTING.md §3).
import fs from 'node:fs';
import path from 'node:path';
import type { Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { REPO_ROOT } from '../../../support/repo';
import { designIn, worldPack } from './m18-stone';

export type Json = Record<string, unknown>;
export const VIADUCT_ID = 'stone-viaduct';
const read = (rel: string): Json => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8')) as Json;

/** The shipped Stone viaduct (the world pack's level with ID "stone-viaduct"). */
export function stoneViaduct(): LevelSpec {
  const level = worldPack().levels.find((l) => l.id === VIADUCT_ID);
  if (!level) throw new Error('the world pack has no level "stone-viaduct"');
  return level as LevelSpec;
}
/** The shipped level's raw JSON, as the build writes it (src/levels/world/stone-viaduct.json). */
export const shippedViaductRaw = (): Json => read('src/levels/world/stone-viaduct.json');
/** The checked draft (the build may copy it to src/levels/world/stone-viaduct.json; its card's `why` is a placeholder). */
export const viaductDraft = (): Json => read('tests/fixtures/m18/stone-viaduct-draft.json');
export const viaductWrongFixture = (): Json => read('tests/fixtures/levels-wrong/stone-viaduct.json');

export const KNOWN_HOME = 'tests/fixtures/m18/known-designs-stone-viaduct.json';
export const KNOWN_FINAL = 'tests/fixtures/known-designs/stone-viaduct.json';
export interface KnownDesign { name: string; by: string; found: string; cost: number; design: unknown }
/** Waits in tests/fixtures/m18/ until the build moves it (the active M15 test rejects a file for a level not in LEVELS). */
export const viaductKnownFixture = (): KnownDesign[] => (read(fs.existsSync(path.join(REPO_ROOT, KNOWN_FINAL)) ? KNOWN_FINAL : KNOWN_HOME) as unknown as { designs: KnownDesign[] }).designs;

export const viaductReference = (level: LevelSpec = stoneViaduct()): Design => designIn(level, level.reference);
export const viaductWrong = (level: LevelSpec = stoneViaduct()): Design => designIn(level, (viaductWrongFixture() as { design: unknown }).design);
export const viaductKnown = (level: LevelSpec = stoneViaduct()): { name: string; cost: number; design: Design }[] => viaductKnownFixture().map((k) => ({ name: k.name, cost: k.cost, design: designIn(level, k.design) }));
