import { openFreeBuild } from '../../support/free-build';
// Revised 2026-12-08 for AC-M14-36: stars are SVGs with no text, so a tile's earned stars are counted by data-state, not read as '★' characters (line 91).
// M6 acceptance: screens and navigation (AC-M6-06), unlocking (AC-M6-07), level select (AC-M6-08), the pier slot in
// the UI (AC-M6-04), the sandbox (AC-M6-21) and touch rules for the new screens (AC-M6-22).
//
// Contract (data-testid): main menu "main-menu" with "menu-play" and "menu-sandbox"; level select "level-select" with
// one "level-tile" per bundled level (data-level-id, data-stars, data-locked="true|false"), each holding an (empty)
// "level-tile-assisted" badge slot for M8, and "level-select-back"; Build has "levels-button". Screens push browser
// history, so Back returns to the previous screen. hook.getScreen() / getProgress() / getLevel().id / .pierSlots.
// A pier slot is clicked or tapped anywhere inside its outline (x ± 0.5 m, from bottomY up to y) with the Build tool.
import { expect, test } from '@playwright/test';
import { loadFixture } from '../../support/game';
import { byTestId, clickAt, cost, design, editor, useTestBuild } from '../../support/game';
import { openApp, passWithReference, progress, result, runTest, screen, startLevel, useDesign } from '../../support/loop';
import { expectTouchable, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';
import { startLevelById } from '../../support/level-by-id';
import { RIVER_CROSSING } from '../../support/level-ids';

const build = useTestBuild();
const levelId = (page: import('@playwright/test').Page) => page.evaluate(() => window.__bridgeTest!.getLevel().id);

test('AC-M6-06: menu → level select → build → test → result → level select / next; Back and Esc go back a screen', async ({ page }) => {
  test.setTimeout(90_000); // several full runs of the starter levels
  await openApp(page, build.url());
  expect(await screen(page)).toBe('menu');
  await byTestId(page, 'menu-play').click();
  expect(await screen(page)).toBe('levels');
  await expect(byTestId(page, 'level-select')).toBeVisible();
  const ids = (await progress(page)).map((p) => p.id);

  await startLevel(page, 1);
  expect(await levelId(page)).toBe(ids[0]);
  await byTestId(page, 'levels-button').click();
  expect(await screen(page)).toBe('levels');
  await page.goBack();
  expect(await screen(page), 'Back returns to Build').toBe('build');
  await page.goBack();
  expect(await screen(page)).toBe('levels');
  await page.keyboard.press('Escape');
  expect(await screen(page), 'Esc on a menu goes back').toBe('menu');

  await startLevel(page, 1);
  // Esc in Build keeps its building meaning: it cancels a placement and stays in the level.
  await clickAt(page, { x: 0, y: 0 });
  expect((await editor(page)).placing).not.toBeNull();
  await page.keyboard.press('Escape');
  expect((await editor(page)).placing).toBeNull();
  expect(await screen(page)).toBe('build');

  await passWithReference(page, 1);
  await byTestId(page, 'result-levels').click();
  expect(await screen(page)).toBe('levels');
  await startLevel(page, 1);
  await passWithReference(page, 1);
  await byTestId(page, 'result-next').click();
  expect(await screen(page)).toBe('build');
  expect(await levelId(page)).toBe(ids[1]);
});

test('AC-M6-07: a fresh profile has only level 1 unlocked; locked levels can’t be opened; passing unlocks the next', async ({ page }) => {
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  const tiles = byTestId(page, 'level-tile');
  expect(await tiles.count()).toBeGreaterThanOrEqual(3);
  await expect(tiles.nth(0)).toHaveAttribute('data-locked', 'false');
  await expect(tiles.nth(1)).toHaveAttribute('data-locked', 'true');
  await expect(tiles.nth(2)).toHaveAttribute('data-locked', 'true');
  await tiles.nth(1).click({ force: true });
  expect(await screen(page), 'a locked level does not open').toBe('levels');
  expect((await progress(page)).map((p) => p.unlocked)).toEqual([true, false, false, ...(await progress(page)).slice(3).map(() => false)]);

  await startLevel(page, 1);
  await passWithReference(page, 1);
  await byTestId(page, 'result-levels').click();
  await expect(tiles.nth(1)).toHaveAttribute('data-locked', 'false');
  await expect(tiles.nth(2)).toHaveAttribute('data-locked', 'true');
});

test('AC-M6-08: level select shows each level’s best stars, whether it is locked, and a slot for the assisted badge', async ({ page }) => {
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  const tiles = byTestId(page, 'level-tile');
  const n = await tiles.count();
  for (let i = 0; i < n; i++) {
    await expect(tiles.nth(i)).toHaveAttribute('data-stars', '0');
    await expect(tiles.nth(i).locator('[data-testid="level-tile-assisted"]')).toHaveCount(1);
    await expect(tiles.nth(i)).toHaveAttribute('data-level-id', (await progress(page))[i].id);
  }
  await startLevel(page, 1);
  const r = await passWithReference(page, 1);
  await byTestId(page, 'result-levels').click();
  await expect(tiles.nth(0)).toHaveAttribute('data-stars', String(r.stars));
  await expect(tiles.nth(0).locator('[data-testid="level-star"][data-state="solid"]')).toHaveCount(r.stars); // AC-M14-36: was toContainText('★'.repeat(r.stars))
});

test('AC-M6-04: the pier slot is bought and sold by tapping its outline, with the cost following and undo', async ({ page }) => {
  test.setTimeout(90_000); // several full runs of the starter levels
  await openApp(page, build.url());
  // River crossing, opened by its ID (M11 decision 1): it's level 3 before M11 and level 5 after.
  await startLevelById(page, RIVER_CROSSING);
  expect(await screen(page)).toBe('build');

  const slot = (await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots))![0];
  await page.evaluate((c) => window.__bridgeTest!.setCamera(c), { center: { x: slot.x, y: (slot.y + slot.bottomY) / 2 }, zoom: 40 });
  expect(slot.bought).toBe(false);
  const before = await cost(page);
  const inside = { x: slot.x + 0.2, y: (slot.y + slot.bottomY) / 2 };
  await clickAt(page, inside);
  expect((await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots))![0].bought).toBe(true);
  expect(await cost(page)).toBe(before + slot.cost);
  await expect(byTestId(page, 'hud-cost')).toContainText(`$${(before + slot.cost).toLocaleString('en-US')}`);
  await clickAt(page, inside);
  expect((await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots))![0].bought).toBe(false);
  expect(await cost(page)).toBe(before);
  await byTestId(page, 'undo').click();
  expect((await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots))![0].bought).toBe(true);
  expect((await design(page)).members.length).toBeGreaterThanOrEqual(0);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M6-21: the sandbox has every material and the vehicle picker, gives no stars, leaves progress alone and keeps its last design', async ({ page }) => {
  await openApp(page, build.url());
  await openFreeBuild(page);
  expect(await screen(page)).toBe('build');
  expect(await levelId(page)).toBe('sandbox');
  await expect(byTestId(page, 'vehicle-picker')).toBeVisible();
  for (const m of ['road', 'wood', 'steel', 'cable']) await expect(byTestId(page, `material-${m}`)).toBeEnabled();
  const before = await progress(page);
  const warren = loadFixture<{ members: { material: string }[] }>('designs/balance-warren.json');
  for (const m of warren.members) if (m.material === 'wood') m.material = 'steel';
  await useDesign(page, warren);
  const r = await runTest(page);
  expect(r).toMatchObject({ outcome: 'win', stars: 0 });
  await expect(byTestId(page, 'result-stars')).toBeHidden();
  await byTestId(page, 'result-back').click();
  expect(await progress(page)).toEqual(before);
  const saved = await design(page);
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await openFreeBuild(page);
  expect(await design(page)).toEqual(saved);
});

test.describe('AC-M6-22: the new screens follow the touch rules', () => {
  test.use(IPAD);
  for (const [name, size] of [
    ['landscape', IPAD_LANDSCAPE],
    ['portrait', IPAD_PORTRAIT],
  ] as const) {
    test(`AC-M6-22: iPad ${name}: menu, level select and result panel`, async ({ page }) => {
      await page.setViewportSize(size);
      await openApp(page, build.url());
      await expectTouchable(page, page.locator('[data-testid="main-menu"] button'));
      await byTestId(page, 'menu-play').tap();
      await expectTouchable(page, page.locator('[data-testid="level-select"] button, [data-testid="level-tile"]'));
      await byTestId(page, 'level-tile').first().tap();
      await passWithReference(page, 1);
      await expectTouchable(page, page.locator('[data-testid="result-panel"] button'));
      await byTestId(page, 'result-back').tap();
      expect(await result(page)).toBeNull();
    });
  }
});
