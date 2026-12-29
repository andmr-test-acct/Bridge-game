// AC-S6-02, the pictures: cheap, drawn once, and apart from the level pictures. Contract: see ./support.ts.
import { expect, test, type Page } from '@playwright/test';
import { levelPictures } from '../../support/hook-m20';
import { screen } from '../../support/loop';
import { action, back, boot, cleared, list, menu, nameBox, reload, row, rows } from '../s01/ui';
import {
  atSandbox, bridges, buildDoor, FIRST, openACopy, openOf, picture, pictures, reference, seedSaves, starterRow, useTestBuild,
} from './support';

const build = useTestBuild();
test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, deviceScaleFactor: 1 });

const many = () => seedSaves(Array.from({ length: 100 }, (_, i) => ({ name: 'Bridge ' + (i + 1), design: reference(FIRST) })));
const two = () => seedSaves([{ name: 'Empty site' }, { name: 'Built', design: reference(FIRST) }]);
const dataUrl = (page: Page, id: string) => picture(id === 'starter' ? starterRow(page) : row(page, id))
  .evaluate(c => (c as HTMLCanvasElement).toDataURL());
const drawn = async (page: Page) => (await pictures(page)).drawn;

/** Let every picture be drawn. */
async function settle(page: Page, count: number) {
  await expect.poll(async () => {
    await page.clock.runFor(500);
    return (await drawn(page)).length;
  }, { timeout: 8000 }).toBeGreaterThanOrEqual(count);
}

test('AC-S6-02: rows, names and buttons work before any picture is ready', async ({ page }) => {
  await boot(page, build.url(), two());
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1000));
  await page.getByTestId('menu-sandbox').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(row(page, 's2')).toContainText('Built');
  await expect(openOf(page, 's2')).toBeEnabled();
  await expect(openACopy(page)).toBeEnabled();
  expect(await drawn(page), 'no frame has passed').toEqual([]);
  await openOf(page, 's2').click();
  expect(await screen(page)).toBe('build');
});

// Revised 2026-12-29 (S15: five ready-made pictures alongside two saves; the user agreed)
test('AC-S6-02: no frame draws more than one picture, and every row is drawn once', async ({ page }) => {
  await boot(page, build.url(), two());
  await list(page);
  await settle(page, 7);
  const info = await pictures(page);
  expect([...info.drawn].sort()).toEqual(['humps', 'legs', 'low', 's1', 's2', 'starter', 'towers']);
  expect(info.ms).toHaveLength(7);
  expect(info.maxPerFrame).toBe(1);
});

test('AC-S6-02: rows in view are drawn first', async ({ page }) => {
  await boot(page, build.url(), many());
  await list(page);
  await expect(bridges(page)).toBeVisible();
  // Revised 2026-12-29 (M27 slice B): the six places are above the rows and the whole screen scrolls, so "in view" is the window.
  await rows(page).first().evaluate(r => r.scrollIntoView());
  const inView = await bridges(page).evaluate(el => {
    return [...el.querySelectorAll('[data-save-id]')].filter(r => {
      const b = r.getBoundingClientRect();
      return b.top >= -1 && b.bottom <= window.innerHeight + 1;
    }).map(r => r.getAttribute('data-save-id')!);
  });
  expect(inView.length, 'fixture check: some rows are in view, not all').toBeGreaterThanOrEqual(3);
  expect(inView.length).toBeLessThan(100);
  await settle(page, inView.length + 1);
  // One more than the rows wholly in view, for a row only partly in view.
  expect((await drawn(page)).slice(0, inView.length + 1)).toEqual(expect.arrayContaining(inView));
});

// Revised 2026-12-29 (S15: five ready-made pictures alongside two saves; the user agreed)
test('AC-S6-02: opening the screen again draws no picture again', async ({ page }) => {
  await boot(page, build.url(), two());
  await list(page);
  await settle(page, 7);
  for (let i = 0; i < 2; i++) {
    await back(page).click();
    await list(page);
    await page.clock.runFor(1500);
  }
  expect(await drawn(page)).toHaveLength(7);
});

// Revised 2026-12-29 (S15: five ready-made pictures alongside two saves; the user agreed)
test('AC-S6-02: a rename draws nothing again', async ({ page }) => {
  await boot(page, build.url(), two());
  await list(page);
  await settle(page, 7);
  await action(row(page, 's1'), /^rename/i).click();
  await nameBox(page).fill('Renamed');
  await nameBox(page).press('Enter');
  await expect(row(page, 's1')).toContainText('Renamed');
  await page.clock.runFor(1500);
  expect(await drawn(page)).toHaveLength(7);
  await expect(picture(row(page, 's1'))).toBeVisible();
});

// Revised 2026-12-29 (S15: five ready-made pictures alongside two saves; the user agreed)
test('AC-S6-02: editing a bridge draws its picture again, once, and no other', async ({ page }) => {
  await boot(page, build.url(), two());
  await list(page);
  await settle(page, 7);
  const before = await dataUrl(page, 's1');
  await openOf(page, 's1').click();
  await page.getByTestId('lay-road').click();
  await menu(page);
  await list(page);
  await settle(page, 8);
  await page.clock.runFor(1500);
  expect((await drawn(page)).slice(7)).toEqual(['s1']);
  expect(await dataUrl(page, 's1')).not.toBe(before);
});

// Revised 2026-12-29 (S15: five ready-made pictures alongside two saves; the user agreed)
test('AC-S6-02: two different designs on the same level give different pictures', async ({ page }) => {
  await boot(page, build.url(), two());
  await list(page);
  await settle(page, 7);
  expect(await dataUrl(page, 's1')).not.toBe(await dataUrl(page, 's2'));
});

// Revised 2026-12-29 (S15: five ready-made pictures alongside two saves; the user agreed)
test('AC-S6-02: no row picture is drawn on the opening, in a level or in Build', async ({ page }) => {
  await boot(page, build.url(), two(), cleared);
  await page.clock.runFor(2000);
  expect(await drawn(page), 'the opening').toEqual([]);
  await page.getByTestId('menu-play').click();
  await page.getByTestId('level-tile').first().click();
  await expect.poll(() => screen(page)).toBe('build');
  await page.clock.runFor(2000);
  expect(await drawn(page), 'a level').toEqual([]);
  await reload(page);
  await list(page);
  await settle(page, 7);
  await openOf(page, 's1').click();
  await page.getByTestId('lay-road').click();
  await page.clock.runFor(2000);
  expect(await drawn(page), 'Build, after an edit').toHaveLength(7);
});

// Revised 2026-12-29 (S15: five ready-made pictures alongside two saves; the user agreed)
test('AC-S6-02: no row picture is drawn in Destroy it', async ({ page }) => {
  await boot(page, build.url(), two());
  await list(page);
  await settle(page, 7);
  await page.getByTestId('sandbox-starter').click(); // Revised 2026-12-29 (M27 slice B)
  await page.getByTestId('destroy-shake').click();
  await page.clock.runFor(3000);
  expect(await drawn(page)).toHaveLength(7);
  await expect(buildDoor(page)).toBeHidden();
});

// Revised 2026-12-29 (S15: five ready-made pictures alongside two saves; the user agreed)
test('AC-S6-02: row pictures stay out of the level pictures’ log', async ({ page }) => {
  await boot(page, build.url(), two());
  await list(page);
  await settle(page, 7);
  await atSandbox(page);
  expect((await levelPictures(page)).drawn).toEqual([]);
});
