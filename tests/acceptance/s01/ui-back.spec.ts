import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { action, back, boot, cleared, dialog, entry, list, nameBox, row, seed, snapshot, source } from './ui';

const build = useTestBuild();
test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });

test('AC-S1-14: Back and Cancel work when the browser ignores history', async ({ page }) => {
  await page.addInitScript(() => {
    history.back = () => {};
    history.pushState = () => {};
  });
  await boot(page, build.url(), seed([{}]), cleared);
  const before = await snapshot(page);
  const historyLength = await page.evaluate(() => history.length);

  await list(page);
  await back(page).tap();
  await expect(dialog(page)).toBeHidden();
  await expect(entry(page)).toBeFocused();

  await list(page);
  for (const button of [source(page), action(row(page, 's1'), /^rename$/i), action(row(page, 's1'), /^delete$/i)]) {
    await button.tap();
    await expect(row(page, 's1')).toBeHidden();
    if (await nameBox(page).count()) await nameBox(page).fill('Discard this name');
    await back(page).tap();
    await expect(row(page, 's1')).toBeVisible();
    await expect(button).toBeFocused();
    expect(await snapshot(page)).toEqual(before);
  }
  await back(page).tap();
  await expect(dialog(page)).toBeHidden();
  await expect(entry(page)).toBeFocused();
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
});

test('AC-S1-14: repeated Back and Cancel leave room for browser Back', async ({ page }) => {
  await boot(page, build.url(), seed([{}]), cleared);
  const initialLength = await page.evaluate(() => history.length);
  for (let round = 0; round < 3; round++) {
    await list(page);
    const rename = action(row(page, 's1'), /^rename$/i);
    await rename.tap();
    await back(page).tap();
    await expect(rename).toBeFocused();
    if (round === 2) await page.goBack();
    else await back(page).tap();
    await expect(entry(page)).toBeFocused();
  }
  expect(await page.evaluate(() => history.length)).toBe(initialLength + 2);
  await byTestId(page, 'menu-play').tap();
  await page.goBack();
  await expect(entry(page)).toBeVisible();
  await expect(dialog(page)).toBeHidden();
});
