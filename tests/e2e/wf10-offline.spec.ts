// Revised 2026-12-07 for AC-M13-04: the status is read from "result-status", inside the result title.
// WF-10 Offline single file (docs/TESTING.md §5): open bridge-game.html from file:// with the network off,
// play level 1 to a win, then reload and check that progress was kept.
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../support/builds';
import { byTestId, VIEWPORT } from '../support/game';
import { starterLevel } from '../support/loop';
import { clickDesign, initialView } from '../support/ui-only';
import { openFileSkippingGuide } from '../support/guide-flag';

test('WF-10: offline single file', async ({ page, context }) => {
  test.setTimeout(90_000);
  const requests: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) requests.push(r.url());
  });
  await context.setOffline(true);
  await page.setViewportSize(VIEWPORT);
  await openFileSkippingGuide(page, pathToFileURL(requireBuild('single')).href); // Revised 2026-12-23 (without the guide; its flag set once, as setting it on every load lost saved progress)
  await byTestId(page, 'menu-play').click();
  await byTestId(page, 'level-tile').first().click();
  const l1 = starterLevel(1) as unknown as { buildArea: { minX: number; minY: number; maxX: number; maxY: number }; anchors: { id: string; x: number; y: number }[]; reference: { joints: { id: string; x: number; y: number }[]; members: { a: string; b: string; material: string }[] } };
  await clickDesign(page, l1.reference, l1.anchors, await initialView(page, l1));
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
  await byTestId(page, 'result-levels').click();
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-tile').nth(1)).toHaveAttribute('data-locked', 'false');
  expect(requests).toEqual([]);
});
