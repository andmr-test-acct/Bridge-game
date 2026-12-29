// WF-14 The finer grid (M20a): open the Stone viaduct for the first time, read the message, choose a size from the menu under
// View, place a piece on that grid, then reload: the message has gone.
import { expect, test } from '@playwright/test';
import { byTestId, design, placeMember, useTestBuild } from '../support/game';
import { startLevelById } from '../support/level-by-id';
import { viewWords } from '../support/grid';
import { openApp } from '../support/loop';
import { useSavedProgressOn } from '../support/m18-packs';

// Revised 2026-12-29 (M27: the Stone arch's walkthrough replaces its note, so the Stone viaduct stands in here; the user agreed)
const build = useTestBuild();

test('WF-14: the grid message, the grid menu and a piece on the chosen grid', async ({ page }) => {
  await useSavedProgressOn(page, 'm18-stars-1-to-8');
  await openApp(page, build.url());
  await startLevelById(page, 'stone-viaduct');
  await expect(byTestId(page, 'grid-note')).toContainText('under View');

  await byTestId(page, 'grid-size').click();
  await byTestId(page, 'grid-0.5').click();
  await expect(byTestId(page, 'grid-menu')).toBeHidden();
  await expect(byTestId(page, 'grid-size')).toHaveText(viewWords(0.5));
  await placeMember(page, { x: 0, y: 0 }, { x: 1.5, y: 0 });
  expect((await design(page)).joints.map((j) => [j.x, j.y])).toEqual([[1.5, 0]]);

  await page.reload();
  await byTestId(page, 'menu-play').or(byTestId(page, 'menu-continue')).first().click();
  if (await byTestId(page, 'level-select').isVisible()) await startLevelById(page, 'stone-viaduct');
  await expect(byTestId(page, 'level-note')).toBeVisible();
  await expect(byTestId(page, 'grid-note')).toHaveCount(0);
});
