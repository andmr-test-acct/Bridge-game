import { expect, test, type Locator, type Page } from '@playwright/test';
import { clickAt, editor, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import {
  action, back, boot, cleared, confirmDelete, entry, free, inBuild, list, nameBox,
  remix, row, rows, seed, snapshot, source, submit,
} from '../s01/ui';
import { recordWrites } from './storage';
import { chooseTodaysSite, pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
test.use({ hasTouch: true, viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 });

async function restored(button: Locator) {
  await expect(button).toBeFocused();
  await expect(button).toBeInViewport({ ratio: 0.99 });
}

async function noHistory(page: Page) {
  await page.addInitScript(() => {
    history.back = () => {};
    history.pushState = () => {};
  });
}

for (const route of ['controls', 'Escape', 'browser Back', 'controls without history']) {
  test(`AC-S2-05: ${route} dismisses one layer, restores its invoker and discards edits`, async ({ page }) => {
    if (route === 'controls without history') await noHistory(page);
    await boot(page, build.url(), seed(Array.from({ length: 30 }, () => ({}))), cleared);
    const before = await snapshot(page);
    const leave = async (target: Locator) => {
      if (route === 'Escape') await page.keyboard.press('Escape');
      else if (route === 'browser Back') await page.goBack();
      else await back(page).tap();
      await restored(target);
      expect(await snapshot(page)).toEqual(before);
    };
    await list(page);
    await remix(page).tap();
    const soft = source(page, 'Soft ground');
    await soft.tap();
    await nameBox(page).fill('Discard');
    await leave(soft);
    await leave(remix(page));
    for (const op of ['Rename', 'Delete']) {
      const target = action(row(page, 's9'), new RegExp('^' + op, 'i')); // Last in code-unit order.
      await target.tap();
      if (op === 'Rename') await nameBox(page).fill('Discard');
      else await expect(confirmDelete(page)).toBeVisible();
      await leave(target);
    }
    await leave(entry(page));
    expect(await screen(page)).toBe('menu');
  });
}

test('AC-S2-05: Menu works directly from each Build even without history', async ({ page }) => {
  await noHistory(page);
  await boot(page, build.url(), seed([{}]), cleared);
  for (const [button, isDoor] of [[free(page), true], [action(row(page, 's1'), /^open/i), false]] as const) { // Revised 2026-12-29 (S14)
    await list(page);
    await button.tap();
    if (isDoor) await chooseTodaysSite(page, 'tap'); // Revised 2026-12-29 (S14): Build it opens the chooser
    await expect.poll(() => screen(page)).toBe('build');
    await page.getByTestId('levels-button').tap();
    await expect(entry(page)).toBeEnabled();
    expect(await screen(page)).toBe('menu');
  }
  await page.getByTestId('menu-play').tap();
  expect(await screen(page)).toBe('levels');
});

test('AC-S2-05: browser Back from both builds and submitted Create skips stale forms and repeated writes', async ({ page }) => {
  await boot(page, build.url(), seed([{}]), cleared);
  const recorded = await recordWrites(page);
  for (const route of ['create', 'free', 'open', 'free', 'open']) {
    await list(page);
    const open = action(row(page, 's2'), /^open/i);
    if (route === 'create') {
      await remix(page).tap();
      await source(page).tap();
      await nameBox(page).fill('New bridge');
      await submit(page).tap();
    } else if (route === 'free') await pressBuildIt(page, 'tap'); // Revised 2026-12-29 (S14): by way of the chooser
    else await open.tap();
    if (route === 'free') {
      await expect.poll(() => screen(page)).toBe('build');
      await clickAt(page, { x: 0, y: 0 });
      expect((await editor(page)).placing).not.toBeNull();
      await page.keyboard.press('Escape');
      expect((await editor(page)).placing).toBeNull();
      expect(await screen(page)).toBe('build');
    } else await inBuild(page, 's2');
    const before = await snapshot(page);
    const calls = await recorded();
    expect(calls.length).toBeGreaterThan(0);
    await page.goBack();
    await restored(route === 'free' ? free(page) : open);
    await expect(rows(page)).toHaveCount(2);
    await expect(row(page, 's2')).toContainText('New bridge');
    await expect(nameBox(page)).toHaveCount(0);
    await page.goBack();
    await restored(entry(page));
    expect(await snapshot(page)).toEqual(before);
    expect(await recorded()).toEqual(calls);
  }
});

test('AC-S2-05: deleting a middle, last and only row restores focus in order', async ({ page }) => {
  await boot(page, build.url(), seed([{}, {}, {}]), cleared);
  await list(page);
  for (const [id, next] of [['s2', 's3'], ['s3', 's1'], ['s1', '']]) {
    await action(row(page, id), /^delete/i).tap();
    await confirmDelete(page).tap();
    await expect(row(page, id)).toHaveCount(0);
    // Revised 2026-12-26 (S6: after deleting the only save, focus goes to the starter row's Open a copy; the user agreed)
    await restored(next ? row(page, next).locator(':focus').or(row(page, next).and(page.locator(':focus'))) : page.getByTestId('sandbox-starter'));
  }
});

// Revised 2026-12-26 (S4: Destroy it returns focus to its Sandbox choice; the user agreed)
test('AC-S2-05: Destroy it returns to its invoker without history', async ({ page }) => {
  await noHistory(page);
  await boot(page, build.url());
  await list(page);
  const open = page.getByTestId('sandbox-starter'); // Revised 2026-12-29 (M27 slice B): Destroy it opens from the list
  await expect(open).toBeVisible();
  await open.tap();
  await page.getByTestId('destroy-back').tap();
  await restored(open);
});
