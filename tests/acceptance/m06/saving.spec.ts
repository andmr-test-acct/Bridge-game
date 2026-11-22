// M6 acceptance: progress survives a reload (AC-M6-15), and a browser that can't save still runs (AC-M6-17).
//
// Contract: progress is saved in localStorage; reopening a level restores its last design; hook.getBestDesign(id)
// returns the saved best design. When storage is unavailable, data-testid="storage-notice" shows
// "Progress can't be saved in this browser" once.
import { expect, test } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { openApp, passWithReference, progress, startLevel } from '../../support/loop';

const build = useTestBuild();

test('AC-M6-15: stars, unlocked levels, and each level’s last and best design are restored after a reload', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const r = await passWithReference(page, 1);
  await byTestId(page, 'result-back').click();
  const best = await design(page);
  // Change the design after the pass: the last design now differs from the best.
  await page.evaluate(() => {
    const h = window.__bridgeTest!;
    const d = h.getDesign();
    h.loadDesign(JSON.stringify({ schemaVersion: 1, joints: d.joints, members: d.members.slice(1).map(({ id, a, b, material }) => ({ id, a, b, material })) }));
  });
  const last = await design(page);
  const id = (await progress(page))[0].id;

  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  const p = await progress(page);
  expect(p[0]).toMatchObject({ stars: r.stars, unlocked: true, bestCost: r.cost });
  expect(p[1].unlocked).toBe(true);
  await startLevel(page, 1);
  expect(await design(page), 'the last design comes back').toEqual(last);
  const savedBest = await page.evaluate((lid) => window.__bridgeTest!.getBestDesign(lid), id);
  const bestMembers = JSON.parse(savedBest!).members.map((m: { id: string }) => m.id).sort();
  expect(bestMembers).toEqual(best.members.map((m) => m.id).sort());
});

test('AC-M6-17: if localStorage throws, the game still runs and shows one notice', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
  });
  await openApp(page, build.url());
  await expect(byTestId(page, 'storage-notice')).toHaveText("Progress can't be saved in this browser");
  await startLevel(page, 1);
  await passWithReference(page, 1);
  await byTestId(page, 'result-levels').click();
  await expect(byTestId(page, 'level-tile').nth(1)).toHaveAttribute('data-locked', 'false');
  await expect(byTestId(page, 'storage-notice')).toHaveCount(1);
  expect(errors).toEqual([]);
});
