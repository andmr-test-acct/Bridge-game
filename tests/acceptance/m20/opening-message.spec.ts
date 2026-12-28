// M20c1 acceptance: the message when every open level is passed (AC-M20-03).
//
// Contract: in the main menu, data-testid="menu-message" holding "menu-message-title", "menu-message-stars" and
// "menu-message-how" (hidden or absent when not shown); none of it in the "new" and "continue" states. The message has a
// background of its own (on menu-message or a parent of its title inside the menu): gold for "Master builder!", white for the
// others, as in the mock-up. Numbers as startState (hook getStartState). Separator " · ".
import { expect, test, type Page } from '@playwright/test';
import { waitForHook } from '../../support/browser';
import { byTestId, useTestBuild } from '../../support/game';
import { ALL_STARS, SOME_STARS, MAIN_IDS, PROFILES, profile, startStateOf, starsFor, useProfileOn, WORLD_IDS, worldPack, worldPackIds, type SavedProfile } from '../../support/hook-m20'; // M18c revision: the totals follow the shipped levels
import type { ResultInfo } from '../../support/hook';
import { openApp, runTest, screen } from '../../support/loop';
import { levelJsonById } from '../../support/m18-packs';
import { swapProfile } from './support/opening';

const build = useTestBuild();
const EVERY = 'Every bridge built!';
const HOW_MANY = 'Earn the half-filled ones on your own to become a Master builder.';
const HOW_ONE = 'Earn the half-filled one on your own to become a Master builder.';

interface Words {
  title: string;
  stars: string;
  how: string | null;
}

async function expectMessage(page: Page, w: Words, what: string) {
  await expect(byTestId(page, 'menu-message'), what).toBeVisible();
  await expect(byTestId(page, 'menu-message-title'), what).toHaveText(w.title);
  await expect(byTestId(page, 'menu-message-stars'), what).toHaveText(w.stars);
  if (w.how === null) await expect(byTestId(page, 'menu-message-how'), what).toBeHidden();
  else await expect(byTestId(page, 'menu-message-how'), what).toHaveText(w.how);
  const [r, g, b] = await byTestId(page, 'menu-message-title').evaluate((title) => {
    for (let e: Element | null = title; e && e.getAttribute('data-testid') !== 'main-menu'; e = e.parentElement) {
      const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g)!.map(Number);
      if ((c[3] ?? 1) > 0.5) return c;
    }
    return [-1, -1, -1];
  });
  if (w.title === 'Master builder!') {
    expect(r >= 230 && g >= 170 && g <= 235 && b <= 140, `${what}: gold, not rgb(${r}, ${g}, ${b})`).toBe(true);
  } else {
    expect(Math.min(r, g, b), `${what}: white, not rgb(${r}, ${g}, ${b})`).toBeGreaterThanOrEqual(245);
  }
}

async function expectNoMessage(page: Page, saved: SavedProfile, button: string) {
  await swapProfile(page, saved);
  await expect(byTestId(page, button)).toBeVisible();
  for (const id of ['menu-message', 'menu-message-title', 'menu-message-stars', 'menu-message-how']) await expect(byTestId(page, id)).toBeHidden();
}

test('AC-M20-03: the words for each row, white but for Master builder; no message for a new or continuing player', async ({ page }) => {
  await openApp(page, build.url());
  const rows: [string, SavedProfile, Words][] = [
    ['stars left, none with help', PROFILES.all31, { title: EVERY, stars: `${SOME_STARS} of ${ALL_STARS} stars`, how: null }],
    ['stars left, 2 with help', PROFILES.all31Helped2, { title: EVERY, stars: `${SOME_STARS} of ${ALL_STARS} stars · 2 earned with help`, how: null }],
    ['all 48, 2 with help', PROFILES.all39Helped2, { title: EVERY, stars: `${ALL_STARS} of ${ALL_STARS} stars · 2 earned with help`, how: HOW_MANY }],
    ['all 48, 1 with help', PROFILES.all39Helped1, { title: EVERY, stars: `${ALL_STARS} of ${ALL_STARS} stars · 1 earned with help`, how: HOW_ONE }],
    ['all 48 on your own', PROFILES.all39, { title: 'Master builder!', stars: `All ${ALL_STARS} stars earned on your own`, how: null }],
  ];
  for (const [what, saved, words] of rows) {
    await swapProfile(page, saved);
    await expectMessage(page, words, what);
  }
  await expectNoMessage(page, PROFILES.fresh, 'menu-play');
  await expectNoMessage(page, PROFILES.main4, 'menu-continue');
});

test('AC-M20-03: with nine world levels the numbers follow the levels in the game (57 stars)', async ({ page }) => {
  await page.addInitScript((w) => {
    (window as unknown as { __bridgePackOverrides: unknown }).__bridgePackOverrides = { world: w };
  }, worldPack(9));
  const all = [...MAIN_IDS, ...worldPackIds(9)];
  const full = starsFor(all, [3, 3]);
  await useProfileOn(page, profile(full));
  await openApp(page, build.url());
  await expectMessage(page, { title: 'Master builder!', stars: 'All 57 stars earned on your own', how: null }, 'all your own');
  expect((await startStateOf(page)).stars).toEqual({ earned: 57, withHelp: 0, total: 57 });
  await swapProfile(page, profile({ ...full, marsh: [1, 3] }));
  await expectMessage(page, { title: EVERY, stars: '57 of 57 stars · 2 earned with help', how: HOW_MANY }, 'with help');
  await swapProfile(page, profile({ ...full, 'world-fixture-9': [1, 1] }));
  await expectMessage(page, { title: EVERY, stars: '55 of 57 stars', how: null }, 'stars left');
  expect((await startStateOf(page)).stars).toEqual({ earned: 55, withHelp: 0, total: 57 });
});

/** From the opening: open the level, test its reference (3 stars, probed: $1,821 and $2,782) with no hint, and come back. */
async function passOnYourOwn(page: Page, id: 'first-crossing' | 'wider-gap') {
  await byTestId(page, 'menu-play').click();
  await page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`).click();
  await expect.poll(() => screen(page)).toBe('build');
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(levelJsonById(id).reference));
  const r = await runTest(page);
  expect([r.passed, r.stars, (r as ResultInfo & { assisted: boolean }).assisted], `${id}: a 3-star pass of your own`).toEqual([true, 3, false]);
  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
}

test('AC-M20-03: the half-filled stars are on the level selection; passing again on your own takes them off the count, then Master builder', async ({ page }) => {
  const all = starsFor([...MAIN_IDS, ...WORLD_IDS], [3, 3]);
  await useProfileOn(page, profile({ ...all, 'first-crossing': [1, 3], 'wider-gap': [2, 3] }));
  await openApp(page, build.url());
  await expectMessage(page, { title: EVERY, stars: `${ALL_STARS} of ${ALL_STARS} stars · 3 earned with help`, how: HOW_MANY }, 'three with help');

  await byTestId(page, 'menu-play').click();
  await expect(page.locator('[data-testid="level-star"][data-state="assisted"]')).toHaveCount(3);
  await expect(byTestId(page, 'level-select-key')).toContainText('Earned with help: pass on your own to fill it in.');
  await byTestId(page, 'level-select-back').click();

  await passOnYourOwn(page, 'first-crossing');
  await expectMessage(page, { title: EVERY, stars: `${ALL_STARS} of ${ALL_STARS} stars · 1 earned with help`, how: HOW_ONE }, 'one with help');
  await passOnYourOwn(page, 'wider-gap');
  const master = { title: 'Master builder!', stars: `All ${ALL_STARS} stars earned on your own`, how: null };
  await expectMessage(page, master, 'none with help, without a reload');
  await page.reload();
  await waitForHook(page);
  await expectMessage(page, master, 'after a reload');
});
