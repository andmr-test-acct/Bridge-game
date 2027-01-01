// Helpers for M6 game-loop browser tests: menus, starter levels, passing a level, the result panel.
import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { waitForHook } from './browser';
import { fastForwardUntil } from './clock';
import { skipGuide } from './guide-flag';
import { byTestId, VIEWPORT } from './game';
import { keepBuilding } from './whats-new';
import type { ProgressInfo, ResultInfo, Screen } from './hook';
import { REPO_ROOT } from './repo';

/** A bundled starter level's raw JSON (src/levels/l01.json …), including its reference design. */
export function starterLevel(n: 1 | 2 | 3): { id: string; name: string; reference: unknown; pierSlots?: { id: string; x: number; y: number; bottomY: number; cost: number }[] } {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `src/levels/l0${n}.json`), 'utf8'));
}

export const screen = (page: Page): Promise<Screen> => page.evaluate(() => window.__bridgeTest!.getScreen());
export const progress = (page: Page): Promise<ProgressInfo[]> => page.evaluate(() => window.__bridgeTest!.getProgress());
export const result = (page: Page): Promise<ResultInfo | null> => page.evaluate(() => window.__bridgeTest!.getResult());

/** Open the app on the main menu. */
export async function openApp(page: Page, url: string): Promise<void> {
  if (!page.viewportSize()) await page.setViewportSize(VIEWPORT);
  await skipGuide(page); // M19b2 revision: First crossing without the guide
  await page.goto(url);
  await waitForHook(page);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
}

/** Main menu (or level select) → level n's Build screen. */
export async function startLevel(page: Page, n: number): Promise<void> {
  await skipGuide(page); // M19b2 revision
  if ((await screen(page)) === 'menu') await byTestId(page, 'menu-play').click();
  await byTestId(page, 'level-tile').nth(n - 1).click();
  await expect.poll(() => screen(page)).toBe('build');
}

/** Load a design (JSON-able) into the editor. */
export async function useDesign(page: Page, design: unknown): Promise<void> {
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(design));
}

/** Press Test and wait for the result panel. */
export async function runTest(page: Page): Promise<ResultInfo> {
  await byTestId(page, 'test-start').click();
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible()); // with the fake clock (support/clock.ts); else no-op
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await keepBuilding(page); // M35 revision
  return (await result(page))!;
}

/** On level n's Build screen: load its reference design, test it, and wait for the result panel. */
export async function passWithReference(page: Page, n: 1 | 2 | 3): Promise<ResultInfo> {
  await useDesign(page, starterLevel(n).reference);
  const r = await runTest(page);
  expect(r.passed, `level ${n} reference passes`).toBe(true);
  return r;
}
