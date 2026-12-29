// M24, B-021 (AC-M24-04), in the Help sheet, by mouse and by touch.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp, startLevel } from '../../support/loop';

const build = useTestBuild();

async function lastTips(page: Page): Promise<string[]> {
  const items = await byTestId(page, 'help-item').evaluateAll((all) => all.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').trim()));
  return items.slice(-2);
}

test('AC-M24-04: with a mouse, How to build ends with Moving around, just before Still to come', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await byTestId(page, 'help-button').click();
  expect(await lastTips(page)).toEqual(['Moving around Scroll to zoom. Drag with the right button to move. View, then Fit view, shows it all again.', 'Still to come']);
  await expect(byTestId(page, 'help-item').filter({ hasText: 'Moving around' }).locator('svg')).toHaveCount(1);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });
  test('AC-M24-04: by touch it speaks of two fingers', async ({ page }) => {
    await openApp(page, build.url());
    await byTestId(page, 'menu-play').tap();
    await byTestId(page, 'level-tile').first().tap();
    await byTestId(page, 'help-button').tap();
    expect((await lastTips(page))[0]).toBe('Moving around Pinch with two fingers to zoom, and drag them to move. View, then Fit view, shows it all again.');
  });
});
