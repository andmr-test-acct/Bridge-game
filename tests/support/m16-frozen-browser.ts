// The frozen rivers in the browser (M16a, the user agreed 2026-12-16; docs/acceptance/M16-pier-placement.md, "Frozen copies").
// Earlier browser tests that need "River crossing (or Heavy river) with one pier slot, bought by the reference" play the levels
// as they were before M16: an init script puts tests/fixtures/m16/before/<id>.json on window.__bridgeLevelOverrides before the
// app starts, and the test build's bundled levels use them in place of the live files (src/levels/index.ts). The levels keep
// their IDs, places in play order, saved progress and level-select tiles, so every bundled-level path is unchanged.
import { test, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { bundledLevelJson } from './level-by-id';
import type { LevelJson } from './help';
import { REPO_ROOT } from './repo';

// Read with fs, not through tests/support/m16-frozen.ts: that imports src/levels (JSON modules), which Playwright can't load.
type FrozenRiverId = 'river-crossing' | 'heavy-river';
const FROZEN_RIVER_IDS: readonly FrozenRiverId[] = ['river-crossing', 'heavy-river'];
const frozenRaw = (id: FrozenRiverId): Record<string, unknown> => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m16/before', `${id}.json`), 'utf8')) as Record<string, unknown>;

/** Heavy river's or River crossing's wrong attempt as it was before M16 (tests/fixtures/m16/before-wrong/), else the level's fixture. */
export const wrongAttemptBeforeM16 = (id: string): unknown =>
  JSON.parse(fs.readFileSync(path.join(REPO_ROOT, (FROZEN_RIVER_IDS as readonly string[]).includes(id) ? 'tests/fixtures/m16/before-wrong' : 'tests/fixtures/levels-wrong', `${id}.json`), 'utf8'));

export async function useFrozenRiversOn(page: Page): Promise<void> {
  const overrides = Object.fromEntries(FROZEN_RIVER_IDS.map((id) => [id, frozenRaw(id)]));
  await page.addInitScript((o) => {
    (window as unknown as { __bridgeLevelOverrides: unknown }).__bridgeLevelOverrides = o;
  }, overrides);
}

/** Every test in this file plays the frozen rivers (call at the top level, beside useTestBuild). */
export function useFrozenRivers(): void {
  test.beforeEach(async ({ page }) => {
    await useFrozenRiversOn(page);
  });
}

/** bundledLevelJson (tests/support/level-by-id.ts), with the two rivers as they were before M16. */
export function frozenBundledJson(id: string): Record<string, unknown> {
  return (FROZEN_RIVER_IDS as readonly string[]).includes(id) ? frozenRaw(id as FrozenRiverId) : (bundledLevelJson(id) as Record<string, unknown>);
}

/** starter(3) (tests/support/help.ts): River crossing as it was before M16. */
export const frozenRiverJson = (): LevelJson => frozenRaw('river-crossing') as unknown as LevelJson;
