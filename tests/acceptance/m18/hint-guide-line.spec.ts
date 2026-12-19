// M18a2 acceptance: the line under a hint while its guide is on (Conventions (M18a2), "A line under the hint when its guide is on";
// added 2026-12-19, the user: hint 3 seemed to load nothing, because the guide was hard to see).
//
// Contract: while a hint's guide is on, the hint panel ("hint-panel") shows the line "The guide is now drawn on the canvas." under its
// button, data-testid="hint-guide-on"; while the guide is off, the line is not there. The button text stays "Show guide" / "Hide guide".
// It shows on every level with a guide hint, so a main level (First crossing) is checked too. No colour or look is asserted here.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { hints } from '../../support/hook-m08';
import { revealTo, showGuide } from '../../support/help';
import { startLevelById } from '../../support/level-by-id';
import { FIRST_CROSSING } from '../../support/level-ids';
import { openApp, screen } from '../../support/loop';
import { useSavedProgressOn } from '../../support/m18-packs';
import { IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const LINE = 'The guide is now drawn on the canvas.';

async function expectLineFollowsGuide(page: Page) {
  const panel = byTestId(page, 'hint-panel');
  await expect(byTestId(page, 'hint-guide-on'), 'no line before any guide is shown').toHaveCount(0);
  await revealTo(page, 3);
  await showGuide(page, 'partial'); // does nothing if revealing hint 3 turned it on
  expect((await hints(page)).guide, 'fixture check: the guide is on').toBe('partial');
  const line = panel.locator('[data-testid="hint-guide-on"]');
  await expect(line).toBeVisible();
  await expect(line).toHaveText(LINE);
  await expect(byTestId(page, 'hint-guide-partial'), 'the button now offers to hide it').toContainText('Hide guide');
  await byTestId(page, 'hint-guide-partial').click();
  expect((await hints(page)).guide, 'fixture check: the guide is off').toBe('off');
  await expect(byTestId(page, 'hint-guide-partial')).toContainText('Show guide');
  await expect(line, 'the line is gone with the guide').toHaveCount(0);
}

test('AC-M18-11: on the Stone arch, with hint 3’s guide on, the hint panel says "The guide is now drawn on the canvas."; Hide guide removes the line', async ({ page }) => {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await useSavedProgressOn(page, 'm18-stars-1-to-8');
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  await page.locator('[data-testid="level-tile"][data-level-id="stone-arch"]').click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('stone-arch');
  await expectLineFollowsGuide(page);
});

test('AC-M18-11: the same line shows on a main level (First crossing) while its guide is on, and goes with it', async ({ page }) => {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await openApp(page, build.url());
  await startLevelById(page, FIRST_CROSSING);
  await expectLineFollowsGuide(page);
});
