// WF-05 Progress survives a reload (docs/TESTING.md §5), on the hosted (test) build and on the production
// Revised 2026-11-30 for AC-M13-04: the status is "result-status" inside the result title.
// single file opened from disk (which has no test hook, so it is checked through the UI alone).
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../support/builds';
import { openFileSkippingGuide } from '../support/guide-flag';
import { byTestId, design, VIEWPORT, useTestBuild } from '../support/game';
import { openApp, passWithReference, progress, startLevel, starterLevel } from '../support/loop';
import { clickDesign, initialView } from '../support/ui-only';

const build = useTestBuild();

test('WF-05: progress survives a reload (hosted build)', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const r = await passWithReference(page, 1);
  await byTestId(page, 'result-back').click();
  const last = await design(page);
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  const p = await progress(page);
  expect(p[0]).toMatchObject({ stars: r.stars, bestCost: r.cost });
  expect(p[1].unlocked).toBe(true);
  await startLevel(page, 1);
  expect(await design(page)).toEqual(last);
});

test('WF-05: progress survives a reload (single file from disk)', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize(VIEWPORT);
  await openFileSkippingGuide(page, pathToFileURL(requireBuild('single')).href); // Revised 2026-12-23 (without the guide; its flag set once, as setting it on every load lost saved progress)
  await byTestId(page, 'menu-play').click();
  await byTestId(page, 'level-tile').first().click();
  const l1 = starterLevel(1) as unknown as { buildArea: { minX: number; minY: number; maxX: number; maxY: number }; anchors: { id: string; x: number; y: number }[]; reference: { joints: { id: string; x: number; y: number }[]; members: { a: string; b: string; material: string }[] } };
  await clickDesign(page, l1.reference, l1.anchors, await initialView(page, l1));
  await expect(byTestId(page, 'hud-members')).toHaveText(String(l1.reference.members.length));
  const cost = await byTestId(page, 'hud-cost').textContent();
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
  const stars = await byTestId(page, 'result-stars').getAttribute('data-stars');
  await byTestId(page, 'result-levels').click();

  await page.reload();
  await byTestId(page, 'menu-play').click();
  const tiles = byTestId(page, 'level-tile');
  await expect(tiles.nth(0)).toHaveAttribute('data-stars', stars!);
  await expect(tiles.nth(1)).toHaveAttribute('data-locked', 'false');
  await tiles.nth(0).click();
  await expect(byTestId(page, 'hud-members')).toHaveText(String(l1.reference.members.length));
  await expect(byTestId(page, 'hud-cost')).toHaveText(cost!);
});
