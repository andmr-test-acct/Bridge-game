// M11 acceptance: level select with ten levels (AC-M11-17).
//
// Contract (docs/acceptance/M11-levels.md, AC-M11-17; M6's level select, AC-M6-08 and 22): one "level-tile" per level
// (data-level-id), in play order, each showing its number (".level-number", 1 to 10). In iPad landscape (1024 × 768,
// DPR 2) all ten fit the screen with nothing cut off, and each meets the 44 × 44 px rule. AC-M11-17 also names
// portrait (768 × 1024), because M6's level select covers both: there the grid may scroll, but each tile, scrolled
// to, is whole on screen and finger-sized.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { PLAN } from '../../support/m11';
import { openApp } from '../../support/loop';
import { expectTouchable, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';

const build = useTestBuild();
const tiles = (page: Page) => byTestId(page, 'level-tile');

async function openLevelSelect(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').tap();
  await expect(byTestId(page, 'level-select')).toBeVisible();
}

async function expectTenInOrder(page: Page) {
  await expect(tiles(page)).toHaveCount(10);
  expect(await tiles(page).evaluateAll((ts) => ts.map((t) => t.getAttribute('data-level-id')))).toEqual(PLAN.map((p) => p.id));
  for (let i = 0; i < 10; i++) await expect(tiles(page).nth(i).locator('.level-number'), `tile ${i + 1}`).toHaveText(String(i + 1));
}

test.describe('AC-M11-17: level select with ten levels', () => {
  test.use(IPAD);

  test('AC-M11-17: iPad landscape: ten tiles in play order, numbered 1 to 10, all on screen with nothing cut off, each at least 44 × 44 px', async ({ page }) => {
    await openLevelSelect(page, IPAD_LANDSCAPE);
    await expectTenInOrder(page);
    const vp = page.viewportSize()!;
    for (let i = 0; i < 10; i++) {
      const b = (await tiles(page).nth(i).boundingBox())!;
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width + 0.5 && b.y + b.height <= vp.height + 0.5, `tile ${i + 1} is on screen without scrolling: ${JSON.stringify(b)}`).toBe(true);
      const name = tiles(page).nth(i).locator('.level-name');
      const cut = await name.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
      expect(cut, `tile ${i + 1}: its name isn't cut off`).toBe(false);
    }
    await expectTouchable(page, tiles(page));
  });

  test('AC-M11-17: iPad portrait: the grid may scroll, but each tile scrolled to is whole on screen and at least 44 × 44 px', async ({ page }) => {
    await openLevelSelect(page, IPAD_PORTRAIT);
    await expectTenInOrder(page);
    for (let i = 0; i < 10; i++) {
      const t = tiles(page).nth(i);
      await t.scrollIntoViewIfNeeded();
      await expectTouchable(page, t);
    }
  });
});
