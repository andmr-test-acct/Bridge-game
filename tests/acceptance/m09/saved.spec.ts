// Revised 2026-12-25 (M23, Help me fix it; the user agreed): Help me fix it and its steps in place of Explain, the side panel and See it.
// M9 acceptance: nothing is saved, and nothing else changes (AC-M9-22).
//
// Contract: Help me fix it, Open Force Analysis, the Why section and the compare view leave localStorage exactly as it was.
// Reloading with the strip or the compare view open opens the game as after any reload, with neither open. Levels
// without `why` still load. None of it ends an M8 visit, or changes whether a pass is assisted, or the stars.
// Hook: getFix(), getCompare() (tests/support/hook-m09.ts), getHints(), getProgress(), getResult() (M8).
import { expect, test, type Page } from '@playwright/test';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { compare, fixInfo } from '../../support/hook-m09';
import { hints, progressM8, resultM8 } from '../../support/hook-m08';
import { helpLevel, revealTo, starter } from '../../support/help';
import { openApp, runTest, startLevel, useDesign } from '../../support/loop';
import { openFix, panel, storage } from '../../support/explain';

const build = useTestBuild();
const EMPTY = { schemaVersion: 1, joints: [], members: [] };

async function failLevel1(page: Page) {
  await useDesign(page, EMPTY);
  expect((await runTest(page)).passed, 'fixture check: no bridge, a loss').toBe(false);
}
async function openWhyCompare(page: Page) {
  if (!(await byTestId(page, 'why-section').isVisible())) await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
}

test('AC-M9-22: Help me fix it, its steps, Open Force Analysis, the Why section and the compare view leave every localStorage key and value as it was', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 4); // the hint count is saved here (M8), before the snapshot
  await failLevel1(page);
  const before = await storage(page); // the result has been saved when the panel appears (M6)
  await openFix(page);
  for (const step of ['where', 'why', 'rewatch', 'try']) await byTestId(page, `fix-${step}`).click();
  await byTestId(page, 'fix-close').click();
  expect(await storage(page), 'its steps, and closing it').toEqual(before);
  await byTestId(page, 'result-replay').click();
  await openFix(page, 'replay');
  await byTestId(page, 'fix-back').click();
  expect(await storage(page), 'from the replay, and back to Build').toEqual(before);
  await openWhyCompare(page);
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await byTestId(page, 'compare-close').click();
  await byTestId(page, 'why-toggle').click();
  expect(await storage(page), 'the Why section and the compare view').toEqual(before);
});

test('AC-M9-22: reloading with the strip or the compare view open opens the game as after any reload, with neither open and no error', async ({ page }) => {
  test.setTimeout(90_000);
  const problems = trackProblems(page);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await failLevel1(page);
  await openFix(page);
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await expect(panel(page)).toBeHidden();
  expect(await fixInfo(page)).toBeNull();

  await startLevel(page, 1);
  await revealTo(page, 4);
  await openWhyCompare(page);
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await expect(byTestId(page, 'compare-view')).toBeHidden();
  expect(await compare(page)).toBeNull();
  await startLevel(page, 1);
  await expect(byTestId(page, 'compare-view')).toBeHidden();
  await expect(byTestId(page, 'scene-canvas')).toBeVisible();
  expectNoProblems(problems);
});

test('AC-M9-22: levels without why still load: a v1 level, and a v2 level from before M9, with no Why this works', async ({ page }) => {
  // Fixture check: a level with a why (First crossing) offers Why this works on hint 4, so its absence below means something.
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 4);
  await expect(byTestId(page, 'why-toggle'), 'fixture check: First crossing offers Why this works').toBeVisible();

  await openLevel(page, build.url(), loadFixture('levels/m4-analysis.json'));
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('m4-analysis');
  await openLevel(page, build.url(), helpLevel());
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('m8-help');
  await revealTo(page, 4);
  await expect(byTestId(page, 'solution-load'), 'fixture check: hint 4').toBeVisible();
  await expect(byTestId(page, 'why-toggle')).toBeHidden();
});

test('AC-M9-22: none of it ends a visit, or changes whether a pass is assisted, or the stars', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 3); // an assisted visit (M8)
  await failLevel1(page);
  await openFix(page);
  await byTestId(page, 'fix-back').click();
  await revealTo(page, 4);
  await openWhyCompare(page);
  await byTestId(page, 'compare-close').click();
  expect((await hints(page)).visitAssisted, 'the same, assisted visit').toBe(true);

  await useDesign(page, starter(1).reference);
  const r = await runTest(page);
  expect(r.passed).toBe(true);
  expect(await resultM8(page), 'an assisted pass, as without M9').toMatchObject({ assisted: true });
  const p = (await progressM8(page))[0];
  expect(p, 'stars earned with help (M8): none of your own').toMatchObject({ ownStars: 0, assistedStars: r.stars, stars: r.stars });
});
