// AC-S13-05: the Destroy it door names all three disasters, on one line. No new test hooks.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { IPAD_LANDSCAPE } from '../../support/touch';
import { boot, free, list } from '../s01/ui';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

const LINE = 'Earthquakes, Monsters, Falling Rocks and more!';
const BUILD_LINE = 'Your free build, Unlimited spending, Experiment!';
const door = (p: Page) => p.getByTestId('sandbox-destroy');
const lines = (of: Locator) => of.evaluate((el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
});

async function check(page: Page, sizes: { width: number; height: number }[]) {
  await page.setViewportSize(sizes[0]);
  await boot(page, build.url());
  await list(page);
  await expect(door(page)).toHaveAccessibleName(/^Destroy it\b/);
  const line = door(page).getByText(LINE, { exact: true });
  await expect(line).toBeVisible();
  await expect(free(page)).toContainText(BUILD_LINE);
  await expect(door(page).locator('canvas, svg, img')).toHaveCount(1);
  for (const size of sizes) {
    await test.step(`${size.width} x ${size.height}`, async () => {
      await page.setViewportSize(size);
      await expect(line).toBeVisible();
      expect(await lines(line)).toBe(1);
      const destroy = (await door(page).boundingBox())!, buildIt = (await free(page).boundingBox())!;
      expect(destroy.height).toBeGreaterThan(0);
      expect(Math.abs(destroy.height - buildIt.height), 'the two doors are the same height').toBeLessThanOrEqual(1);
    });
  }
  await door(page).click();
  expect(await screen(page)).toBe('destroy');
}

test.describe('iPad', () => {
  test.use({ hasTouch: true });
  test('AC-S13-05: iPad: the door names all three disasters on one line, and the doors stay the same height', async ({ page }) => {
    await check(page, [IPAD_LANDSCAPE, { width: 1180, height: 820 }]);
  });
});
test('AC-S13-05: laptop: the door names all three disasters on one line, and the doors stay the same height', async ({ page }) => {
  await check(page, [{ width: 1280, height: 720 }, { width: 1280, height: 800 }, { width: 1366, height: 768 }]);
});
