// The opening screen's journey (M20c1, AC-M20-02): a new player plays level 1, and the opening then offers level 2,
// also after a reload.
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../support/game';
import { openApp, passWithReference, screen } from '../support/loop';

const build = useTestBuild();

test('WF-13: from the opening, pass level 1; Continue then names level 2, also after a reload', async ({ page }) => {
  await openApp(page, build.url());
  await expect(byTestId(page, 'menu-play')).toContainText('Build'); // Revised 2026-12-29 (M27 slice B)
  await expect(byTestId(page, 'menu-continue')).toBeHidden();
  await byTestId(page, 'menu-play').click();
  await byTestId(page, 'level-tile').first().click();
  expect((await passWithReference(page, 1)).passed).toBe(true);
  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();

  const go = byTestId(page, 'menu-continue');
  const label = 'Level 2 · Wider gap';
  await expect(go).toContainText(label);
  await expect(byTestId(page, 'menu-play')).toContainText('Levels to solve'); // Revised 2026-12-29 (M27 slice B)
  await page.reload();
  await expect(go).toContainText(label);
  await go.click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('wider-gap');
});
