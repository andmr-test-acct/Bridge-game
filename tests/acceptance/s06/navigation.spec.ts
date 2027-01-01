// AC-S6-05: Back, Escape, browser Back and Menu, and where focus goes. Contract: see ./support.ts.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { screen } from '../../support/loop';
import { action, back, boot, cleared, confirmDelete, entry, inBuild, list, nameBox, row, seed, source } from '../s01/ui';
import {
  atSandbox, buildDoor, carry, choose, click, FIRST, openACopy, openOf, pictures, record, reference, remixButton, seedSaves,
  STONE, toMenu, useTestBuild, expectFocusInRow, KEY,
} from './support';

const build = useTestBuild();
test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, deviceScaleFactor: 1 });

const two = () => seedSaves([{ name: 'Arch', levelId: STONE, design: reference(STONE) }, { name: 'Plank', design: reference(FIRST) }]);
const noHistory = (page: Page) => page.addInitScript(() => {
  history.back = () => {};
  history.pushState = () => {};
});
type Route = 'controls' | 'Escape' | 'browser Back' | 'controls without history';
const routes: Route[] = ['controls', 'Escape', 'browser Back', 'controls without history'];

async function leave(page: Page, route: Route) {
  if (route === 'Escape') await page.keyboard.press('Escape');
  else if (route === 'browser Back') await page.goBack();
  else if (((await screen(page)) as string) === 'destroy') await page.getByTestId('destroy-back').click();
  else await back(page).click();
}

async function open(page: Page, route: Route, data = two()) {
  if (route.endsWith('without history')) await noHistory(page);
  await boot(page, build.url(), data, cleared);
  await list(page);
}

for (const route of routes) {
  test(`AC-S6-05: ${route}: form to chooser to landing (Remix a level focused) to the opening (Create focused)`, async ({ page }) => {
    await open(page, route);
    await expect(buildDoor(page)).toHaveAccessibleName(/Ravine/); // Revised 2026-12-29 (M27 slice B)
    await remixButton(page).click();
    const level = source(page, 'Soft ground');
    await level.click();
    await nameBox(page).fill('Discard');
    await leave(page, route);
    await expect(level).toBeFocused();
    await leave(page, route);
    await expect(remixButton(page)).toBeFocused();
    await atSandbox(page);
    await leave(page, route);
    await expect(entry(page)).toBeFocused();
  });
}

/** Each way in: its control, the record Carry on starts with, and the save Carry on names on the way back (null: it's hidden). */
const entries: [string, 'build' | 'destroy', (p: Page) => Locator, string, string | null][] = [
  ['Ravine', 'build', buildDoor, record('s1', 'build'), null],
  ['a row’s Open', 'build', p => openOf(p, 's1'), record('s2', 'build'), 'Arch'],
  ['Carry on building', 'build', carry, record('s1', 'build'), 'Arch'],
  // Revised 2026-12-29 (M27 slice B): no Destroy it door; Open a copy, below, is its way in.
  ['Open a copy', 'destroy', openACopy, record('s1', 'destroy'), null],
  ['Carry on testing', 'destroy', carry, record('s1', 'destroy'), 'Arch'], // M34 revision
];

for (const [name, mode, control, value, after] of entries) {
  for (const route of mode === 'build' ? ['browser Back'] as Route[] : routes) {
    test(`AC-S6-05: in by ${name}, out by ${route}: focus goes back to it`, async ({ page }) => {
      await open(page, route, { ...two(), [KEY]: value });
      await expect(carry(page), 'fixture check: Carry on shows before you go in').toBeVisible();
      await click(control(page));
      await expect.poll(() => screen(page)).toBe(mode);
      await leave(page, route);
      await atSandbox(page);
      if (after) await expect(carry(page)).toContainText(after);
      else await expect(carry(page)).toHaveCount(0);
      await expect(control(page)).toBeFocused();
    });
  }
}

test('AC-S6-05: back from a bridge, Carry on names the bridge you just left', async ({ page }) => {
  await open(page, 'controls');
  await click(openOf(page, 's2'));
  await page.goBack();
  await expect(carry(page)).toContainText('Plank');
  await expect(carry(page)).toContainText('Carry on building');
});

test('AC-S6-05: if Carry on is hidden on the way back, focus goes to the starter row', async ({ page }) => {
  await open(page, 'controls', { ...two(), [KEY]: record('s1', 'destroy') });
  await click(carry(page));
  await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
  await page.getByTestId('destroy-back').click();
  await atSandbox(page);
  await expect(carry(page)).toHaveCount(0);
  await expect(openACopy(page)).toBeFocused(); // Revised 2026-12-29 (M27 slice B): you came by Carry on, which is gone
});

for (const [route, go] of [['Carry on', carry], ['the starter row', openACopy]] as const) {
  test(`AC-S6-05: Menu goes straight to the opening from a bridge opened by ${route}`, async ({ page }) => {
    await open(page, 'controls without history', { ...two(), [KEY]: record('s1', 'build') });
    await click(go(page));
    await expect.poll(() => screen(page)).not.toBe('sandbox');
    await toMenu(page);
    await expect(entry(page)).toBeEnabled();
    expect(await screen(page)).toBe('menu');
  });
}

async function remove(page: Page, id: string) {
  await action(row(page, id), /^delete/i).click();
  await confirmDelete(page).click();
  await expect(row(page, id)).toHaveCount(0);
}

test('AC-S6-05: after deleting a row focus goes to the next row, then the one before, then the starter', async ({ page }) => {
  await boot(page, build.url(), seed([{}, {}, {}]), cleared);
  await list(page);
  // Rows are s1, s2, s3 (same time, so by ID), then the starter.
  await remove(page, 's2');
  await expectFocusInRow(page, 's3');
  await remove(page, 's3');
  await expectFocusInRow(page, 's1');
  await remove(page, 's1');
  await expect(openACopy(page)).toBeFocused();
});

test('AC-S6-05: deleting your only save moves focus to the starter row’s Open a copy', async ({ page }) => {
  await boot(page, build.url(), seedSaves([{ name: 'Arch' }]), cleared);
  await list(page);
  await remove(page, 's1');
  await expect(openACopy(page)).toBeFocused();
});

test('AC-S6-05: ten entries and exits leave no layer behind and no picture still being drawn', async ({ page }) => {
  await boot(page, build.url(), two(), cleared);
  for (let i = 0; i < 10; i++) {
    await list(page);
    if (i % 2) {
      await openOf(page, 's1').click();
      await inBuild(page, 's1');
      await toMenu(page);
    } else await back(page).click();
  }
  await expect(page.getByTestId('main-menu')).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  const first = (await pictures(page)).drawn.length;
  await page.clock.runFor(3000);
  expect((await pictures(page)).drawn.length).toBe(first);
  await list(page);
  await expect(page.getByRole('heading', { name: 'Where do you want to build?', exact: true })).toHaveCount(1); // Revised 2026-12-29 (M27 slice B)
});
