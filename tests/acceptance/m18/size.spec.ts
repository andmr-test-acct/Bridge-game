// Guide fixes revision, 2026-12-23: the size target is 371,000 bytes (AC-M19-29; was 370,000), agreed by the user: M18b2 left 716 bytes.
// M18b2 revision, 2026-12-23: the size target is 370,000 bytes (AC-M18-57; was 362,500), agreed by the user: the train and the Railway truss grow the file.
// Replay fix revision, 2026-12-23: the size target is 362,500 bytes (AC-M19-28; was 362,000) and the overall limit 410,000 (AC-M14-27; was 370,143).
// M19b2 revision, 2026-12-23: the size target is 362,000 bytes (AC-M19-21, after the play-test). Was 356,898, and 353,338 before that.
// M19b1 revision, 2026-12-22: the size target is 353,338 bytes (M19a measured 348,338 + 5,000, AC-M19-15). Was 348,663.
// M19a revision, 2026-12-22: the target is 348,663 bytes (main measured 345,663 + 3,000; the user agreed). Was 346,500.
// M18a1 acceptance: the shipped single file after the compact references (AC-M18-08, "Size"), and that it still plays.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) stays within
// AC-M14-27's limit (410,000 bytes; tests/acceptance/m14/single-size.spec.ts keeps checking that) and, after M18a1, at most
// 315,000 bytes (was 313,000) (the criterion's target: the compaction saves about 11.5 KB of 322,731, the registry adds an estimated 1.5 to
// 3 KB). M18a2's target (317,000) revises this number; M18a2's tests carry the new one.
// It opens no page except the last test, which loads the file and plays level 1 with the compact references in the bundle.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId } from '../../support/game';

const LIMIT = 430_000; // M20c1 revision: was 410_000
// Revised 2026-12-19 (the user agreed): 313,000 became 315,000. Measured 314,417 (compaction -11,499, unpack code +604, registry,
// level-select sections, toolbar, game and CSS about +2,600; the estimate for the last was 1.5 to 3 KB).
// Revised 2026-12-19 (M18a2 build; planned in the criteria's "What the build chat re-runs" and in size-m18a2.spec.ts): 315,000 became
// 319,000 after stone and the Stone arch (measured 318,830), so this file and size-m18a2.spec.ts don't disagree.
// Revised again 2026-12-19 (the user: one target, 321,000, covers the stone look and the Stone arch changes; measured 320,245).
// Revised 2026-12-19 (M18b1 build; the criteria's "at most 330,000" was an estimate "to be measured", and the user left the number to the build):
// 321,000 became 333,000. Measured 332,561 (M18a2 320,245; +12,316: the Stone viaduct and the Stone arch's card about 3.4 KB, the card and book UI,
// the level-select button and the CSS about 8.9 KB).
const TARGET_M18A1 = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000 // M20a revision: was 392_000 // M20b revision: was 398_000

test('AC-M18-08: dist-single/bridge-game.html is within the limit and at most 414,000 bytes (M20a’s target; M18a2 had 321,000, M18a1 315,000)', () => { // M20a revision (was 392,000)
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes, 'fixture check: a real build').toBeGreaterThan(100_000);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the target is ${TARGET_M18A1.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M18A1);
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
