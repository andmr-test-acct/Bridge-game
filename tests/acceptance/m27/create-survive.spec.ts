// M27 slice B: the Create screen (AC-M27-10) and Survive (AC-M27-11). Contract: ./support.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, level, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { boot, cleared, seed } from '../s01/ui';
import { destroyState } from '../s06/support';
import { SITE_ROWS } from '../s14/table';
import { onScreen } from './support';

const build = useTestBuild();
test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });

const heading = (p: Page) => p.getByRole('heading', { level: 1, name: 'Where do you want to build?', exact: true });
const site = (p: Page, testId: string) => byTestId(p, testId);
const start = (p: Page) => boot(p, build.url(), seed([{ name: 'Arch' }]), cleared);

async function create(page: Page) {
  await byTestId(page, 'menu-sandbox').click();
  await onScreen(page, 'sandbox');
}
async function noHistory(page: Page) {
  await page.addInitScript(() => {
    history.back = () => {};
    history.pushState = () => {};
  });
}

test('AC-M27-10: Create opens the six places, Remix a level and Your bridges on one screen, with no doors or dialog', async ({ page }) => {
  await start(page);
  await create(page);
  await expect(heading(page)).toBeVisible();
  const ids = await byTestId(page, 'sandbox-sites').locator('button[data-testid^="sandbox-site-"]').evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')));
  expect(ids).toEqual(SITE_ROWS.map((r) => r.testId));
  for (const row of SITE_ROWS) {
    await expect(site(page, row.testId)).toContainText(row.name);
    await expect(site(page, row.testId)).toBeInViewport({ ratio: 0.99 });
  }
  await expect(byTestId(page, 'sandbox-free')).toHaveCount(0);
  await expect(byTestId(page, 'sandbox-destroy')).toHaveCount(0);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2, name: 'My bridges', exact: true })).toHaveCount(1); // M34 revision
  await expect(byTestId(page, 'sandbox-remix')).toBeVisible();
  await expect(byTestId(page, 'sandbox-starter')).toHaveCount(1);
  await expect(page.getByRole('group', { name: /\bs1\b/ })).toContainText('Arch');
});

test('AC-M27-10: each place opens Build on it, and browser Back comes back to Create with its button focused', async ({ page }) => {
  test.setTimeout(30_000);
  await start(page);
  await create(page);
  for (const row of SITE_ROWS) {
    await site(page, row.testId).click();
    await onScreen(page, 'build');
    expect((await level(page)).id, row.name).toBe(row.id);
    await page.goBack();
    await onScreen(page, 'sandbox');
    await expect(site(page, row.testId), row.name).toBeFocused();
  }
});

for (const route of ['the Back button', 'Escape', 'browser Back', 'the Back button without history']) {
  test(`AC-M27-10: ${route} goes from Create straight to the opening, with Create focused`, async ({ page }) => {
    if (route.endsWith('without history')) await noHistory(page);
    await start(page);
    await create(page);
    await expect(heading(page)).toBeVisible();
    if (route === 'Escape') await page.keyboard.press('Escape');
    else if (route === 'browser Back') await page.goBack();
    else await page.getByRole('button', { name: /^Back\b/ }).filter({ visible: true }).click();
    await onScreen(page, 'menu');
    await expect(byTestId(page, 'menu-sandbox')).toBeFocused();
  });
}

test('AC-M27-10: Destroy it opened from the Create list still goes back to Create', async ({ page }) => {
  await start(page);
  await create(page);
  await expect(heading(page)).toBeVisible();
  await byTestId(page, 'sandbox-starter').click();
  await onScreen(page, 'destroy');
  await byTestId(page, 'destroy-back').click();
  await onScreen(page, 'sandbox');
  await expect(byTestId(page, 'sandbox-starter')).toBeFocused();
});

test('AC-M27-11: Survive opens Destroy it on the starter bridge, without going through Create', async ({ page }) => {
  await start(page);
  await byTestId(page, 'menu-survive').click();
  await onScreen(page, 'destroy');
  expect(await destroyState(page)).toMatchObject({ bridge: { kind: 'starter' }, phase: 'ready', frame: 0 });
});

for (const route of ['the Back button', 'browser Back', 'the Back button without history']) {
  test(`AC-M27-11: from Survive, ${route} returns to the opening, and Create still works after it`, async ({ page }) => {
    if (route.endsWith('without history')) await noHistory(page);
    await start(page);
    for (let i = 0; i < 2; i++) {
      await byTestId(page, 'menu-survive').click();
      await onScreen(page, 'destroy');
      if (route === 'browser Back') await page.goBack();
      else await byTestId(page, 'destroy-back').click();
      await onScreen(page, 'menu');
      await expect(byTestId(page, 'main-menu')).toBeVisible();
      await expect(byTestId(page, 'menu-survive')).toBeFocused();
    }
    await create(page);
    await byTestId(page, 'sandbox-starter').click();
    await onScreen(page, 'destroy');
    await byTestId(page, 'destroy-back').click();
    await onScreen(page, 'sandbox');
    expect(await screen(page)).toBe('sandbox');
  });
}
