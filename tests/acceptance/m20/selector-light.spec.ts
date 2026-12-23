// M20c2 acceptance: Morning, then Golden Hour, on screen (AC-M20-08).
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"):
//   The level selection's scenery: an inline <svg data-light="morning"|"golden"> in [data-testid="screen-scenery"], solid parts as
//   groups with data-part. The first heading is the main pack's "level-pack-title". Kept test IDs as today.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, PROFILES, WORLD_IDS } from '../../support/hook-m20';
import { bundledLevelJson } from '../../support/level-by-id';
import { runTest, useDesign } from '../../support/loop';
import { savedProgress } from '../../support/m18-packs';
import { boxOf, expectSameBox, openMenu, openSelect, scenerySvg, section, tile, type Box } from './support/selector-page';

const build = useTestBuild();
const PLAIN = 'First bridges';
const DONE = 'First bridges · 10/10 complete';

async function expectLight(page: Page, golden: boolean, have?: number) {
  await expect(scenerySvg(page)).toHaveAttribute('data-light', golden ? 'golden' : 'morning');
  await expect(section(page, 'main').locator('[data-testid="level-pack-title"]')).toHaveText(golden ? DONE : PLAIN);
  if (have === 7) {
    await expect(section(page, 'world').locator('[data-testid="level-pack-lock"]')).toContainText('You have 7 of 8.');
    await expect(section(page, 'world').locator('[data-testid="level-tile"]')).toHaveCount(0);
  } else {
    await expect(section(page, 'world').locator('[data-testid="level-pack-lock"]')).toHaveCount(0);
    await expect(section(page, 'world').locator('[data-testid="level-tile"]')).toHaveCount(WORLD_IDS.length);
  }
}

async function reopen(page: Page) {
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-select')).toBeVisible();
}

for (const [name, save, golden, have] of [
  ['7 passed: Morning, the world closed', PROFILES.main7, false, 7],
  ['8 passed: Morning, the world open', PROFILES.main8, false, 8],
  ['9 passed: Morning', PROFILES.main9, false, 9],
  ['10 passed: Golden Hour', PROFILES.main10, true, 10],
  ['10 passed, two with help: Golden Hour', PROFILES.main10Helped, true, 10],
  ['10 passed in a save from before M18: Golden Hour', savedProgress('m18-before-m18-all-ten'), true, 10],
] as const) {
  test(`AC-M20-08: ${name}, and the same after a reload`, async ({ page }) => {
    await openSelect(page, build.url(), { save: save as typeof PROFILES.main7 });
    await expectLight(page, golden, have);
    await reopen(page);
    await expectLight(page, golden, have);
  });
}

test('AC-M20-08: passing the tenth main level shows Golden Hour at once, without a reload', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main9 });
  await expectLight(page, false);
  await page.evaluate(() => ((window as unknown as { __samePage: boolean }).__samePage = true));
  await tile(page, 'last-crossing').click();
  await useDesign(page, bundledLevelJson('last-crossing').reference);
  expect((await runTest(page)).passed, "fixture check: Last crossing's reference passes").toBe(true);
  await byTestId(page, 'result-levels').click();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  await expectLight(page, true);
  expect(await page.evaluate(() => (window as unknown as { __samePage?: boolean }).__samePage), 'no reload').toBe(true);
});

test('AC-M20-08: in Golden Hour only scenery and decoration change: the same places and sizes, stars, padlocks and purple outline', async ({ page }) => {
  const shot = async () => {
    const boxes: Record<string, Box> = {};
    for (const id of [...MAIN_IDS, ...WORLD_IDS]) boxes[id] = await boxOf(tile(page, id));
    for (const testId of ['level-select-back', 'level-bridge-book']) boxes[testId] = await boxOf(byTestId(page, testId));
    boxes.heading = await boxOf(section(page, 'main').locator('[data-testid="level-pack-title"]'));
    boxes.worldHeading = await boxOf(section(page, 'world').locator('[data-testid="level-pack-title"]'));
    const paint = (el: Element) => {
      const s = getComputedStyle(el);
      return [s.color, s.fill, s.stroke];
    };
    const star = await tile(page, 'first-crossing').locator('[data-testid="level-star"] svg *').first().evaluate(paint);
    const lock = await tile(page, 'railway-truss').locator('svg[data-icon="lock"]').evaluate(paint);
    const marked = page.locator('[data-testid="level-tile"]:has([data-testid="level-next"])');
    await expect(marked).toHaveCount(1);
    const outline = await marked.evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.outlineStyle, s.outlineColor, s.outlineWidth, s.borderColor, s.boxShadow];
    });
    return { boxes, star, lock, outline };
  };
  await openSelect(page, build.url(), { save: PROFILES.main9 });
  await expectLight(page, false);
  const morning = await shot();
  await page.evaluate(
    (text) => localStorage.setItem('bridge-game.progress', text),
    JSON.stringify(PROFILES.main10),
  );
  await reopen(page);
  await expectLight(page, true);
  const golden = await shot();
  for (const [name, box] of Object.entries(morning.boxes)) expectSameBox(golden.boxes[name], box, name, name === 'heading' ? ['x', 'y', 'height'] : undefined);
  expect(golden.star, 'the stars keep their colours').toEqual(morning.star);
  expect(golden.lock, 'the padlocks keep their colours').toEqual(morning.lock);
  expect(golden.outline, 'the next level keeps its outline').toEqual(morning.outline);
});

test('AC-M20-08: the scenery behind the cards has no truss, truck, deck or viaduct (the opening has them)', async ({ page }) => {
  await openMenu(page, build.url(), { save: PROFILES.main10 });
  await expect(scenerySvg(page).locator('[data-part="truss"]'), 'fixture check: the parts are named as expected').not.toHaveCount(0);
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  await expect(scenerySvg(page)).toHaveAttribute('data-light', 'golden');
  await expect(scenerySvg(page).locator('[data-part]'), 'the landscape is there').not.toHaveCount(0);
  for (const part of ['truss', 'truck', 'deck', 'viaduct']) await expect(scenerySvg(page).locator(`[data-part="${part}"]`), part).toHaveCount(0);
});
