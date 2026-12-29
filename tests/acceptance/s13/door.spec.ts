// AC-S13-05: the Destroy it door named all three disasters, on one line. No new test hooks.
// Revised 2026-12-29 (M27 slice B): the door is gone. Its place is the Survive sign on the opening, whose line is "Disasters!"
// (AC-M27-07): that line stays on one line, and pressing the sign still opens Destroy it.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp, screen } from '../../support/loop';
import { IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

const lines = (of: Locator) => of.evaluate((el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
});

async function check(page: Page, sizes: { width: number; height: number }[]) {
  await page.setViewportSize(sizes[0]);
  await openApp(page, build.url());
  const sign = byTestId(page, 'menu-survive');
  await expect(sign).toHaveAccessibleName(/Survive/);
  const line = sign.getByText('Disasters!', { exact: true });
  for (const size of sizes) {
    await test.step(`${size.width} x ${size.height}`, async () => {
      await page.setViewportSize(size);
      await expect(line).toBeVisible();
      expect(await lines(line)).toBe(1);
    });
  }
  await sign.click();
  await expect.poll(() => screen(page)).toBe('destroy');
}

test.describe('iPad', () => {
  test.use({ hasTouch: true });
  test('AC-S13-05: iPad: the disasters\u2019 sign keeps its line on one line', async ({ page }) => {
    await check(page, [IPAD_LANDSCAPE, { width: 1180, height: 820 }]);
  });
});
test('AC-S13-05: laptop: the disasters\u2019 sign keeps its line on one line', async ({ page }) => {
  await check(page, [{ width: 1280, height: 720 }, { width: 1280, height: 800 }, { width: 1366, height: 768 }]);
});
