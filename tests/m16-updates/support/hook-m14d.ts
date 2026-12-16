// M14d part of the test-hook and module contract (docs/acceptance/M14-visual-polish.md, "M14d: speed, size and nothing else changes",
// Conventions). Kept apart from hook.ts and hook-m14c.ts until M14d is built; the main session merges it in then. It imports only code
// that exists now, so it type-checks while M14d is unbuilt. AC-M14-41 (sceneryFacts) is already built and has its own test.
//
// Production modules the M14d tests import (all DOM-free, all new):
//   src/render/frame-stats.ts     frameStatsOf(samples: number[]): FrameStats  (nearest-rank p95: sorted[ceil(0.95 n) - 1]; all 0 when empty).
//   src/render/scenery-cache.ts   the rebuild rule as a PURE function (the contract the AC-M14-25 logic test fixes; the build may add more):
//                                   REBUILD_AFTER_MS = 150
//                                   interface CacheKey { level: object; width: number; height: number; dpr: number;
//                                                        centerX: number; centerY: number; zoom: number }   // CSS px, device px ratio, camera
//                                   interface CacheRule { key: CacheKey | null; changedAt: number; built: boolean }
//                                   INITIAL_CACHE_RULE: CacheRule = { key: null, changedAt: 0, built: false }
//                                   cacheStep(rule: CacheRule, key: CacheKey, nowMs: number):
//                                       { rule: CacheRule; state: 'valid' | 'stale'; rebuild: boolean }
//                                 Semantics: it never mutates `rule`; `rebuild` is true on exactly one call per key. The level is
//                                 compared by identity, the numbers by ===. A key that differs from rule.key (or no key yet) gives
//                                 { key, changedAt: nowMs, built: false }, 'stale', no rebuild. The same key with built false: once
//                                 nowMs - changedAt >= 150 it gives built true, 'valid', rebuild true; before that 'stale', no
//                                 rebuild. The same key with built true: 'valid', no rebuild. (The look, the clock, reduced motion,
//                                 the grid, the design and so on aren't in the key, so the app never passes them.)
// Test hook (test build only; the single file has none): getFrameStats(), resetFrameStats(), setSceneryCache(on), typed below.
// What a frame's time is: the script time of one call of the app's draw(), from just before the scenery is worked out to just after the
// last thing is drawn on the main canvas, by performance.now(); excluding the simulation's advance and DOM panel updates.
// getFrameStats() never draws a frame. `cache.width`/`height` are device px of each layer (CSS size x DPR).
// Meanings the tests rely on (the criteria leave them open):
//   - `intervals` and `frames` count only frames the app drew (a frame it skipped as unchanged isn't a sample).
//   - `rebuilds.count` counts rebuilds of the pair of layers (one per rebuild); `maxMs` is 0 when there were none.
//   - A live run's "step" (AC-M14-25's list) is the replay's one-frame step: a live test has no step button.
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { byTestId } from '../../support/game';
import { simM7 } from '../../support/hook-m07';
import { setSceneryClock } from '../../support/hook-m14c';
import { bundledLevelJson } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { pass, pauseRun, runUntilFrame } from '../../support/m14b-browser';

export interface FrameStats {
  count: number;
  meanMs: number;
  p95Ms: number;
  maxMs: number;
}
export interface FrameStatsInfo {
  frames: FrameStats;
  intervals: FrameStats;
  rebuilds: { count: number; maxMs: number };
  cache: { state: 'valid' | 'stale' | 'off'; width: number; height: number };
}
export interface FrameStatsHook {
  getFrameStats(): FrameStatsInfo;
  resetFrameStats(): void;
  setSceneryCache(on: boolean): void;
}

export const frameStats = (page: Page): Promise<FrameStatsInfo> => page.evaluate(() => (window.__bridgeTest as unknown as FrameStatsHook).getFrameStats());
export const resetFrameStats = (page: Page): Promise<void> => page.evaluate(() => (window.__bridgeTest as unknown as FrameStatsHook).resetFrameStats());
export const setSceneryCache = (page: Page, on: boolean): Promise<void> => page.evaluate((v) => (window.__bridgeTest as unknown as FrameStatsHook).setSceneryCache(v), on);

/**
 * AC-M14-26's fixture: Heavy river's reference ($8,503 of $11,450, a win at 9.17 s: revised 2026-12-16 for M16, AC-M16-06; the code is unchanged), the test started and paused once the simulation's
 * time is at least 4.5 s (the heavy truck mid-span). The scenery clock is fixed at 0. Works on the fake clock and on the real one.
 */
export async function openHeavyRiverPaused(page: Page, url: string, size: { width: number; height: number }): Promise<void> {
  await openAt(page, url, size, 'heavy-river');
  await setSceneryClock(page, 0);
  await useDesign(page, bundledLevelJson('heavy-river').reference);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, 272); // 272 / 60 = 4.53 s
  await pauseRun(page);
  const s = (await simM7(page))!;
  expect(s.time, 'fixture check: Heavy river paused at 4.5 s or later').toBeGreaterThanOrEqual(4.5);
  expect(s.outcome, 'fixture check: the run has no result yet').toBeNull();
}

/** Wait (page time) until the cache is valid, passing `stepMs` at a time, at most `maxMs`. */
export async function untilCacheValid(page: Page, maxMs = 1000, stepMs = 100): Promise<FrameStatsInfo> {
  let s = await frameStats(page);
  for (let t = 0; t < maxMs && s.cache.state !== 'valid'; t += stepMs) {
    await pass(page, stepMs);
    s = await frameStats(page);
  }
  return s;
}
