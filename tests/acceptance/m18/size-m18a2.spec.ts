// Guide fixes revision, 2026-12-23: the size target is 371,000 bytes (AC-M19-29; was 370,000), agreed by the user: M18b2 left 716 bytes.
// M18b2 revision, 2026-12-23: the size target is 370,000 bytes (AC-M18-57; was 362,500), agreed by the user: the train and the Railway truss grow the file.
// Replay fix revision, 2026-12-23: the size target is 362,500 bytes (AC-M19-28; was 362,000) and the overall limit 410,000 (AC-M14-27; was 370,143).
// M19b2 revision, 2026-12-23: the size target is 362,000 bytes (AC-M19-21, after the play-test). Was 356,898, and 353,338 before that.
// M19b1 revision, 2026-12-22: the size target is 353,338 bytes (M19a measured 348,338 + 5,000, AC-M19-15). Was 348,663.
// M19a revision, 2026-12-22: the target is 348,663 bytes (main measured 345,663 + 3,000; the user agreed). Was 346,500.
// M18a2 acceptance: the shipped single file after stone and the Stone arch (AC-M18-08's size line, raised by M18a2).
//
// Contract (docs/acceptance/M18-real-bridges.md, "What the build chat re-runs", Size): dist-single/bridge-game.html stays within
// AC-M14-27's limit (410,000 bytes) and, after M18a2, at most 321,000 bytes (Revised 2026-12-19, the user agreed: was 319,000 then 320,000, to pay for the Stone arch changes: the stone legend line, the fold sentence, the snap rule; M18a1's size.spec.ts says 315,000 after the build measured 314,417; the user agreed
// 2026-12-19 to 315,000 for M18a1 and 319,000 for M18a2, M18a2's estimate being 317,500 to 318,000). When this file is in, the build changes
// size.spec.ts's number to 321,000 (or deletes the old test), so two files don't disagree. The second test checks the shipped build lists the Stone arch (a fresh profile, so its tile is locked).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId } from '../../support/game';

const LIMIT = 410_000; // Replay fix revision: was 370_143
// Revised 2026-12-19 (M18b1 build): 321,000 became 333,000, the same number as size.spec.ts (measured 332,561 after the cards, the book and the Stone viaduct).
const TARGET_M18A2 = 371_000; // Guide fixes revision: was 370_000

test('AC-M18-08: dist-single/bridge-game.html is within the limit and at most 371,000 bytes (the guide fixes’ target; M18a2 had 321,000)', () => { // Guide fixes revision
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes, 'fixture check: a real build').toBeGreaterThan(100_000);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the M18a2 target is ${TARGET_M18A2.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M18A2);
});

test('AC-M18-08: the single file holds the Stone arch (compact reference, stone material): the second pack’s section lists its tile, named "Stone arch"', async ({ page }) => {
  const problems = trackProblems(page);
  await page.goto(pathToFileURL(requireBuild('single')).href);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  const tile = page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-tile"][data-level-id="stone-arch"]');
  await expect(tile).toHaveCount(1);
  await expect(tile.locator('.level-name')).toHaveText('Stone arch');
  expectNoProblems(problems);
});
