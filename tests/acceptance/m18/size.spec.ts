// M18a1 acceptance: the shipped single file after the compact references (AC-M18-08, "Size"), and that it still plays.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's
// overall limit.
// It opens no page except the last test, which loads the file and plays level 1 with the compact references in the bundle.
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId } from '../../support/game';
import { expectWithinSizeLimit } from '../../support/size';

// Revised 2026-12-24 (the user agreed): M18a1 has merged, so only the overall limit applies. It met its own 315,000 bytes when it was built.
test('AC-M18-08: dist-single/bridge-game.html is within the overall limit', () => {
  expectWithinSizeLimit();
});

test('AC-M18-08: the single file still loads: a level select with at least the ten main tiles, and level 1 opens (references in the compact form)', async ({ page }) => {
  const problems = trackProblems(page);
  await page.goto(pathToFileURL(requireBuild('single')).href);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  const tiles = byTestId(page, 'level-tile');
  expect(await tiles.count()).toBeGreaterThanOrEqual(10);
  await tiles.first().click();
  await expect(byTestId(page, 'tool-build')).toBeVisible();
  expectNoProblems(problems);
});
