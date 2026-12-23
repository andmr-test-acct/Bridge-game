// M18a1 acceptance: the result panel and titles on the second pack's levels (AC-M18-05). Uses the fixture pack `world`.
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a1) and AC-M18-05):
//   Result panel: data-testid="result-pack-opened" with "New: Bridges of the world is open", in the left column under the cost
//   lines, only on the result that opens the pack. On the second pack's levels, "result-next" goes to the next level of that
//   pack; at a pack's last level there is no "result-next", and "result-back" and "result-levels" are there. At Last crossing
//   (the main pack's last level) there is no "result-next" and "result-back" is the main (primary) button.
//   Top bar ("level-title") and result title ("result-level") read "Level 1 · <name>"; on a level outside the main pack a small
//   "level-pack-label" holds the pack's title (check in play-test, so only its presence and words are checked).
//   NOT tested here: the "Bridge book" button at a pack's last level (AC-M18-05's revised text; it exists from M18b1, AC-M18-18).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { getPackResult } from '../../support/hook-m18';
import { openApp, runTest, screen, useDesign } from '../../support/loop';
import { levelJsonById, usePackFixtureOn, useSavedProgressOn, WORLD_TITLE } from '../../support/m18-packs';

const build = useTestBuild();

async function openTile(page: Page, save: string, id: string) {
  await usePackFixtureOn(page);
  await useSavedProgressOn(page, save);
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  await page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`).click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(id);
}

/** Load the open level's own reference design, run it, and wait for the panel. */
async function pass(page: Page, id: string) {
  await useDesign(page, levelJsonById(id).reference);
  const r = await runTest(page);
  expect(r.passed, `${id}'s reference passes`).toBe(true);
}

test('AC-M18-05: the result that opens the pack shows "New: Bridges of the world is open" in the left column; the next result doesn’t', async ({ page }) => {
  await openTile(page, 'm18-seven-without-first', 'first-crossing');
  await pass(page, 'first-crossing');
  expect((await getPackResult(page))!.packOpened).toBe(WORLD_TITLE);
  const line = byTestId(page, 'result-pack-opened');
  await expect(line).toBeVisible();
  await expect(line).toHaveText('New: Bridges of the world is open');
  const [l, cost, panel] = await Promise.all([line.boundingBox(), byTestId(page, 'result-cost').boundingBox(), byTestId(page, 'result-panel').boundingBox()]);
  expect(l!.y, 'under the cost lines').toBeGreaterThanOrEqual(cost!.y);
  expect(l!.x + l!.width / 2, 'in the left column').toBeLessThan(panel!.x + panel!.width / 2);
  await expect(byTestId(page, 'result-levels'), 'the Level select button keeps its label').toHaveText(/Level select/);
  // Again: the pack is open already, so there is no line (and the line existed above, so this isn't a missing element).
  await byTestId(page, 'result-back').click();
  await runTest(page);
  await expect(byTestId(page, 'result-pack-opened')).toBeHidden();
  expect((await getPackResult(page))!.packOpened).toBeNull();
});

test('AC-M18-05: on the second pack’s levels, Next goes to the next level of the pack; the toolbar’s title has the pack’s name, and the result’s reads "Level n · <name>"; the pack’s last level has no Next', async ({ page }) => {
  await openTile(page, 'm18-before-m18-all-ten', 'world-fixture-1');
  await expect(byTestId(page, 'level-title')).toHaveText('Bridges of the world 1 · Fixture bridge 1'); // M20a revision
  await expect(byTestId(page, 'level-pack-label')).toContainText(WORLD_TITLE);
  await pass(page, 'world-fixture-1');
  await expect(byTestId(page, 'result-level')).toContainText('Level 1 · Fixture bridge 1');
  await expect(byTestId(page, 'result-pack-opened'), 'the pack was open already').toBeHidden();
  await expect(byTestId(page, 'result-next')).toBeVisible();
  await byTestId(page, 'result-next').click();
  await expect.poll(() => page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('world-fixture-2');
  await expect(byTestId(page, 'level-title')).toHaveText('Bridges of the world 2 · Fixture bridge 2'); // M20a revision
  await expect(byTestId(page, 'level-pack-label')).toContainText(WORLD_TITLE);
  await pass(page, 'world-fixture-2');
  await expect(byTestId(page, 'result-level')).toContainText('Level 2 · Fixture bridge 2');
  await expect(byTestId(page, 'result-next'), 'the pack’s last level').toBeHidden();
  await expect(byTestId(page, 'result-back'), 'Back to build is there').toBeVisible();
  await expect(byTestId(page, 'result-levels')).toHaveText(/Level select/);
});

test('AC-M18-05: a main level shows no pack label; at Last crossing there is no Next level and Back to build is the main button', async ({ page }) => {
  await openTile(page, 'm18-before-m18-all-ten', 'first-crossing');
  await expect(byTestId(page, 'level-title')).toContainText('Level 1 · First crossing');
  await expect(byTestId(page, 'level-title')).toBeVisible();
  await expect(byTestId(page, 'level-pack-label'), 'main levels have no pack label').toBeHidden();
  await byTestId(page, 'levels-button').click();
  await expect.poll(() => screen(page)).toBe('levels');
  await page.locator('[data-testid="level-tile"][data-level-id="last-crossing"]').click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('last-crossing');
  await pass(page, 'last-crossing');
  await expect(byTestId(page, 'result-next'), 'never into the second pack').toBeHidden();
  await expect(byTestId(page, 'result-back')).toHaveClass(/\bprimary\b/);
  await expect(byTestId(page, 'result-pack-opened')).toBeHidden();
});
