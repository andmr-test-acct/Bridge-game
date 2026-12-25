import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { action, back, boot, cleared, confirmDelete, dialog, entry, list, nameBox, raw, row, seed, snapshot, remix, source, submit } from './ui';

const build = useTestBuild();
test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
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
  const buttons = [source(page), action(row(page, 's1'), /^rename$/i), action(row(page, 's1'), /^delete$/i)];
  for (const button of buttons) {
    const creating = button === buttons[0];
    if (creating) await remix(page).tap();
    await button.tap();
    await expect(row(page, 's1')).toBeHidden();
    if (await nameBox(page).count()) await nameBox(page).fill('Discard this name');
    await back(page).tap();
    await expect(button).toBeFocused();
    if (creating) {
      await back(page).tap();
      await expect(remix(page)).toBeFocused();
    }
    await expect(row(page, 's1')).toBeVisible();
    expect(await snapshot(page)).toEqual(before);
  }
  await back(page).tap();
  await expect(dialog(page)).toBeHidden();
  await expect(entry(page)).toBeFocused();
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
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

// Written by Claude (Codex out of usage; the user chose this, 2026-12-24): confirming and Escape also work without history.
// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-14: confirming a Rename or Delete, and Escape, work when the browser ignores history', async ({ page }) => {
  await page.addInitScript(() => {
    history.back = () => {};
    history.pushState = () => {};
  });
  await boot(page, build.url(), seed([{}, {}]), cleared);
  await list(page);
  await action(row(page, 's1'), /^rename$/i).tap();
  await nameBox(page).fill('Renamed');
  await submit(page).tap();
  await expect(row(page, 's1')).toBeVisible();
  await expect(row(page, 's1')).toContainText('Renamed');
  await expect(nameBox(page)).toHaveCount(0);

  await action(row(page, 's2'), /^delete$/i).tap();
  await confirmDelete(page).tap();
  await expect(row(page, 's1')).toBeVisible();
  await expect(row(page, 's2')).toHaveCount(0);
  expect(await raw(page, 's2')).toBeNull();

  await action(row(page, 's1'), /^rename$/i).tap();
  await expect(nameBox(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(row(page, 's1')).toBeVisible();
  await expect(nameBox(page)).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(entry(page)).toBeFocused();
});
