// The pack registry (M18a1, docs/architecture/2026-12-level-packs.md, Option B). `LEVELS` and `BUNDLED_LEVEL_JSON`
// (src/levels/index.ts) stay the ten main levels; each further pack has its own folder, order and open rule. Only the game,
// the screens, the tools and M18's own tests read this module: earlier tests don't (the guard in tests/acceptance/m18/guard.test.ts).
import type { LoadedLevel } from '../core/level';
import { loadLevel } from '../core/level-schema';
import type { Progress } from '../storage/progress';
import { BUNDLED_LEVEL_JSON, LEVELS } from './index';
import { WORLD_LEVEL_JSON } from './world';

/** A pack opens once `count` levels of the pack `starsInPack` each have a star (with or without help). */
export interface OpenRule {
  starsInPack: string;
  count: number;
}

export interface PackDef {
  /** The level JSON's `pack` value: 'main', 'world'. */
  id: string;
  /** The heading on the level select. */
  title: string;
  raw: readonly unknown[];
  levels: readonly LoadedLevel[];
  /** null: always open. */
  opensWhen: OpenRule | null;
  /** 'all-materials': every material button, the level's unavailable ones locked (today). 'own-materials': only the level's own. */
  toolbar: 'all-materials' | 'own-materials';
}

/**
 * Test builds and tests only: replacement raw levels for a pack, by pack ID, put on `globalThis.__bridgePackOverrides` before
 * this module loads (an init script in the browser, as M16a's `__bridgeLevelOverrides`; the tools read a file named by an
 * environment variable). Production builds define `__BRIDGE_TEST_HOOK__` as false, so this is dropped there (AC-M2-14).
 */
const overrides: Record<string, unknown[]> | undefined =
  typeof __BRIDGE_TEST_HOOK__ === 'undefined' || __BRIDGE_TEST_HOOK__ ? (globalThis as { __bridgePackOverrides?: Record<string, unknown[]> }).__bridgePackOverrides : undefined;

const rawFor = (id: string, shipped: readonly unknown[]): readonly unknown[] => overrides?.[id] ?? shipped;

const worldRaw = rawFor('world', WORLD_LEVEL_JSON);

export const PACKS: readonly PackDef[] = [
  { id: 'main', title: 'First bridges', raw: BUNDLED_LEVEL_JSON, levels: LEVELS, opensWhen: null, toolbar: 'all-materials' },
  { id: 'world', title: 'Bridges of the world', raw: worldRaw, levels: worldRaw.map((r) => loadLevel(r)), opensWhen: { starsInPack: 'main', count: 8 }, toolbar: 'own-materials' },
];

/** Main's ten first, so indices 0 to 9 are `LEVELS`'s; then each further pack's levels in order. */
export const ALL_LEVELS: readonly LoadedLevel[] = PACKS.flatMap((p) => p.levels);

/** The numbers of the bridges still to come: Bridges of the world counts up to ten (AC-M18-61). */
export function comingSoon(packId: string, count: number): number[] {
  return packId === 'world' ? Array.from({ length: Math.max(0, 10 - count) }, (_, i) => count + 1 + i) : [];
}

/** The pack a level is listed in; null for an unknown ID. `packs` here and below: longer packs in tests (M20c). */
export function packOf(levelId: string, packs: readonly PackDef[] = PACKS): PackDef | null {
  return packs.find((p) => p.levels.some((l) => l.id === levelId)) ?? null;
}

/** How many levels of the pack that opens `pack` have a star, and how many are needed; null for an always-open pack. */
export function packProgress(pack: PackDef, progress: Progress, packs: readonly PackDef[] = PACKS): { have: number; need: number } | null {
  if (!pack.opensWhen) return null;
  const source = packs.find((p) => p.id === pack.opensWhen!.starsInPack);
  return { have: (source?.levels ?? []).filter((l) => progress.stars(l.id) >= 1).length, need: pack.opensWhen.count };
}

export function packOpen(pack: PackDef, progress: Progress, packs: readonly PackDef[] = PACKS): boolean {
  const p = packProgress(pack, progress, packs);
  return !p || p.have >= p.need;
}

/**
 * Can this level be opened? Inside an open pack, today's rule over the pack's own order; a level with stars of its own is open
 * even while its pack is closed (AC-M11-15, carried over to every pack).
 */
export function levelOpen(levelId: string, progress: Progress, packs: readonly PackDef[] = PACKS): boolean {
  const pack = packOf(levelId, packs);
  if (!pack) return false;
  if (progress.stars(levelId) >= 1) return true;
  return packOpen(pack, progress, packs) && progress.unlockedIn(pack.levels.map((l) => l.id), levelId);
}

/** The title of the pack a level belongs to, for a level outside the main pack (the small label by its name); else null. */
export function packLabelOf(levelId: string): string | null {
  const pack = packOf(levelId);
  return pack && pack.id !== 'main' ? pack.title : null;
}
