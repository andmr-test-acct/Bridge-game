import { openFreeBuild } from '../../support/free-build';
// M19b2 acceptance: a level always opens in the normal view (AC-M19-23, from the play-test of 2026-12-23: Force Analysis left on in
// First crossing was still on in Wider gap). Checked on the build of that day: it carried over by every route below, guide or not.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { mouseHand, test_ } from './support/guide';

const build = useTestBuild();
const bar = (page: Page) => byTestId(page, 'analysis-bar');

async function expectNormalView(page: Page) {
  await expect(byTestId(page, 'test-start'), 'fixture check: in Build').toBeVisible();
  await expect(bar(page)).toBeHidden();
  await expect(byTestId(page, 'analysis-toggle')).toHaveAttribute('aria-pressed', 'false');
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M19-23: Force Analysis comes back after a test, but not in the next level, nor in this one opened again, nor the sandbox', async ({ page }) => {
  test.setTimeout(60_000);
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, loadFixture('m19/joined-1.5m.json'));
  const hand = mouseHand(page);
  await hand.press('analysis-toggle');
  await expect(bar(page), 'fixture check: open').toBeVisible();

  expect(await test_(page, hand), 'fixture check: passes').toBe(true);
  await hand.press('result-back');
  await expect(bar(page), 'Back to build brings it back').toBeVisible();

  // Level select, and the same level again.
  await hand.press('levels-button');
  await startLevelById(page, 'first-crossing');
  await expectNormalView(page);

  // Next level.
  await hand.press('analysis-toggle');
  expect(await test_(page, hand)).toBe(true);
  await hand.press('result-next');
  await expect(byTestId(page, 'level-note'), 'fixture check: Wider gap').toBeVisible();
  await expectNormalView(page);

  // The sandbox, with it left on in a level.
  await hand.press('analysis-toggle');
  await expect(bar(page)).toBeVisible();
  await hand.press('levels-button');
  await page.keyboard.press('Escape');
  await openFreeBuild(page);
  await expectNormalView(page);
});
