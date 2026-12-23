// Revised 2026-12-18 for M18a2 (AC-M11-17): the tiles are read from the main section (ten, as before). Changed lines end with "M18a2 revision". Needs the level select's pack sections (M18a1).
// M11 acceptance: level select with ten levels (AC-M11-17).
//
// Contract (docs/acceptance/M11-levels.md, AC-M11-17; M6's level select, AC-M6-08 and 22): one "level-tile" per level
// (data-level-id), in play order, each showing its number (".level-number", 1 to 10). In iPad landscape (1024 × 768,
// DPR 2) all ten fit the screen with nothing cut off, and each meets the 44 × 44 px rule. Portrait isn't checked:
// touch is iPad landscape only from M9 onwards (AC-M11-17, revised 2026-11-29).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { PLAN } from '../../support/m11';
import { openApp } from '../../support/loop';
import { expectTouchable, IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const tiles = (page: Page) => page.locator('[data-testid="level-pack"][data-pack="main"] [data-testid="level-tile"]'); // M18a2 revision: the main section's tiles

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
    let named = 0; // M20c2 revision
    for (let i = 0; i < 10; i++) {
      const b = (await tiles(page).nth(i).boundingBox())!;
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width + 0.5 && b.y + b.height <= vp.height + 0.5, `tile ${i + 1} is on screen without scrolling: ${JSON.stringify(b)}`).toBe(true);
      const name = tiles(page).nth(i).locator('.level-name');
      if ((await tiles(page).nth(i).getAttribute('data-locked')) === 'true') {
        await expect(name, `tile ${i + 1} is locked: no name`).toHaveCount(0); // M20c2 revision: only open levels show their names (AC-M20-09)
        continue;
      }
      named++; // M20c2 revision
      const cut = await name.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
      expect(cut, `tile ${i + 1}: its name isn't cut off`).toBe(false);
    }
    expect(named, 'an open level shows its name').toBeGreaterThan(0); // M20c2 revision
    await expectTouchable(page, tiles(page));
  });
});
