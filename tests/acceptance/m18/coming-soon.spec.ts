// "Coming soon" cards in Bridges of the world (AC-M18-61).
//
// Contract: after an open world pack's level tiles, in the same ".level-grid", one element per bridge still to come,
//   data-testid="level-soon" (not "level-tile"), with a ".level-number" and the words "Coming soon", until the pack has ten cards.
//   They aren't buttons or focusable. The first has role="img" and the accessible name "<n> more bridges coming soon"
//   ("1 more bridge coming soon" for one); the others are aria-hidden.
import { expect, test, type Page } from '@playwright/test';
import { contrastRatio } from '../../../src/render/looks';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, PROFILES, WORLD_IDS } from '../../support/hook-m20';
import { boxOf, expectSameBox, openSelect, section } from '../m20/support/selector-page';

const build = useTestBuild();
const TOTAL = 10;
const REAL = WORLD_IDS.length;
// Revised 2026-12-27 (M18c occupies three of the seven placeholders).
const soon = (page: Page) => byTestId(page, 'level-soon');
const world = (page: Page) => section(page, 'world');

test('AC-M18-61: once the collection is open, numbered "Coming soon" cards follow the real ones, up to ten; no padlock, picture or stars; the book counts only real bridges', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main8 });
  await expect(world(page).getByTestId('level-tile')).toHaveCount(REAL);
  expect(REAL).toBe(7); // M18d1 revision
  await expect(soon(page).locator('.level-number')).toHaveText(['8', '9', '10']); // M18d1 revision
  await expect(soon(page)).toHaveCount(TOTAL - REAL);
  await expect(world(page).getByTestId('level-soon'), 'all in Bridges of the world').toHaveCount(TOTAL - REAL);
  expect(await world(page).locator('.level-grid > *').evaluateAll((all) => all.map((e) => (e as HTMLElement).dataset.testid))).toEqual([...WORLD_IDS.map(() => 'level-tile'), ...Array.from({ length: TOTAL - REAL }, () => 'level-soon')]);
  for (let i = 0; i < TOTAL - REAL; i++) {
    const card = soon(page).nth(i);
    await expect(card.locator('.level-number')).toHaveText(String(REAL + i + 1));
    expect((await card.innerText()).replace(/\s+/g, ' ').trim()).toBe(`${REAL + i + 1} Coming soon`);
    await expect(card.locator('svg, canvas, img')).toHaveCount(0);
  }
  await expect(byTestId(page, 'level-bridge-book')).toHaveText(new RegExp(`\\(0 of ${REAL}\\)`));
});

test('AC-M18-61: the closed collection says just what it said, and shows none', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main7 });
  await expect(byTestId(page, 'level-pack-lock')).toHaveText('Get a star on any 8 levels above to open these. You have 7 of 8.');
  await expect(soon(page)).toHaveCount(0);
  await expect(page.getByText(/coming soon/i)).toHaveCount(0);
});

for (const size of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }])
  test(`AC-M18-61: ${size.width} x ${size.height}: two full rows of five, each the size of a real card, with a dashed edge and nothing cut off`, async ({ page }) => {
    await openSelect(page, build.url(), { save: PROFILES.main8, size });
    const real = await boxOf(world(page).getByTestId('level-tile').first());
    const cards = await Promise.all((await world(page).locator('.level-grid > *').all()).map(boxOf));
    expect(cards).toHaveLength(TOTAL);
    cards.forEach((c, i) => {
      expectSameBox(c, real, `card ${i + 1}`, ['width', 'height']);
      expectSameBox(c, cards[i % 5], `card ${i + 1} under card ${(i % 5) + 1}`, ['x']);
      expectSameBox(c, cards[i - (i % 5)], `card ${i + 1} in its row`, ['y']);
    });
    expect(cards[5].y).toBeGreaterThan(cards[0].y + cards[0].height);
    const last = soon(page).last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 0.99 });
    expect(await last.evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe('dashed');
    expect(await last.evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight])).toEqual([0, 0]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling').toBe(true);
  });

test('AC-M18-61: not buttons: a press does nothing, Tab passes them by, and a screen reader hears one line', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main8 });
  const saved = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
  const before = await saved();
  for (const card of [soon(page).first(), soon(page).last()]) await card.click();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  expect(await saved()).toBe(before);
  expect(await soon(page).evaluateAll((all) => all.filter((e) => e.matches('button, a, [tabindex], [role="button"]') || e.querySelector('button, a, [tabindex]')).length)).toBe(0);
  await expect(world(page).getByRole('img', { name: `${TOTAL - REAL} more bridges coming soon`, exact: true })).toHaveCount(1);
  expect(await soon(page).evaluateAll((all) => all.map((e) => e.getAttribute('aria-hidden')))).toEqual([null, ...Array.from({ length: TOTAL - REAL - 1 }, () => 'true')]);
  // Tab from the last real card you can open never lands on one.
  await world(page).getByTestId('level-tile').last().focus();
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-testid="level-soon"]'))).toBe(false);
  }
});

test('AC-M18-61: the words and the number read at 4.5:1 over the darkest and the lightest scenery', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main8 });
  const looks = await soon(page).first().evaluate((e) => ({ card: getComputedStyle(e).backgroundColor, words: getComputedStyle(e).color, number: getComputedStyle(e.querySelector('.level-number')!).color }));
  const rgba = (c: string) => [...c.matchAll(/[\d.]+/g)].map((m) => Number(m[0]));
  const hex = (v: number[]) => `#${v.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`;
  const [r, g, b, a = 1] = rgba(looks.card);
  for (const under of [0, 255]) {
    const card = hex([r, g, b].map((v) => v * a + under * (1 - a)));
    for (const [what, c] of [['the words', looks.words], ['the number', looks.number]]) expect(contrastRatio(hex(rgba(c)), card), `${what} over ${under ? 'white' : 'black'}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('AC-M18-61: the last main level done (Golden Hour): still three, and none in First bridges', async ({ page }) => { // M18d1 revision
  await openSelect(page, build.url(), { save: PROFILES.all39 });
  await expect(section(page, 'main').getByTestId('level-tile')).toHaveCount(MAIN_IDS.length);
  await expect(section(page, 'main').getByTestId('level-soon')).toHaveCount(0);
  await expect(world(page).getByTestId('level-soon')).toHaveCount(TOTAL - REAL);
});
