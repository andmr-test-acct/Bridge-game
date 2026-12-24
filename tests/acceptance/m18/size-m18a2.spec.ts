// M18a2 acceptance: the shipped single file after stone and the Stone arch (AC-M18-08's size line, raised by M18a2).
//
// Contract: dist-single/bridge-game.html is within AC-M14-27's overall limit. The second test checks the shipped build lists the Stone
// arch (M20c2 revision: with 8 main levels starred, so the collection is open).
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId } from '../../support/game';
import { expectWithinSizeLimit } from '../../support/size';
import { useSavedProgressOn } from '../../support/m18-packs'; // M20c2 revision

// Revised 2026-12-24 (the user agreed): M18a2 has merged, so only the overall limit applies. It met its own 321,000 bytes when it was built.
test('AC-M18-08: dist-single/bridge-game.html is within the overall limit', () => {
  expectWithinSizeLimit();
});

test('AC-M18-08: the single file holds the Stone arch (compact reference, stone material): the second pack’s section lists its tile, named "Stone arch"', async ({ page }) => {
  const problems = trackProblems(page);
  await useSavedProgressOn(page, 'm18-stars-1-to-8'); // M20c2 revision: a closed collection lists no levels (AC-M20-09), so open it
  await page.goto(pathToFileURL(requireBuild('single')).href);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  const tile = page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-tile"][data-level-id="stone-arch"]');
  await expect(tile).toHaveCount(1);
  await expect(tile.locator('.level-name')).toHaveText('Stone arch');
  expectNoProblems(problems);
});
