// The frozen rivers in the browser (M16a, the user agreed 2026-12-16; docs/acceptance/M16-pier-placement.md, "Frozen copies").
// Earlier browser tests that need "River crossing (or Heavy river) with one pier slot, bought by the reference" play the levels
// as they were before M16: an init script puts tests/fixtures/m16/before/<id>.json on window.__bridgeLevelOverrides before the
// app starts, and the test build's bundled levels use them in place of the live files (src/levels/index.ts). The levels keep
// their IDs, places in play order, saved progress and level-select tiles, so every bundled-level path is unchanged.
import { test, type Page } from '@playwright/test';
import { frozenRaw, FROZEN_RIVER_IDS, type FrozenRiverId } from './m16-frozen';
import { bundledLevelJson } from './level-by-id';
import type { LevelJson } from './help';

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
