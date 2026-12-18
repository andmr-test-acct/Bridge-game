// M18a2 acceptance: the shipped single file after stone and the Stone arch (AC-M18-08's size line, raised by M18a2).
//
// Contract (docs/acceptance/M18-real-bridges.md, "What the build chat re-runs", Size): dist-single/bridge-game.html stays within
// AC-M14-27's limit (370,143 bytes) and, after M18a2, at most 317,000 bytes (M18a1's size.spec.ts says 313,000; it was clarified
// 2026-12-19 that M18a2 raises that exact assertion). When this file is in, the build changes size.spec.ts's number to 317,000
// (or deletes the old test), so two files don't disagree. The second test checks the shipped build holds the Stone arch.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId } from '../../support/game';
import { useSavedProgressOn } from '../../support/m18-packs';

const LIMIT = 370_143;
const TARGET_M18A2 = 317_000;

test('AC-M18-08: dist-single/bridge-game.html is within the limit and at most 317,000 bytes (the M18a2 target)', () => {
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes, 'fixture check: a real build').toBeGreaterThan(100_000);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the M18a2 target is ${TARGET_M18A2.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M18A2);
});

test('AC-M18-08: the single file holds the Stone arch (compact reference, stone material): its tile is there and its level opens', async ({ page }) => {
  const problems = trackProblems(page);
  await useSavedProgressOn(page, 'm18-stars-1-to-8');
  await page.goto(pathToFileURL(requireBuild('single')).href);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  const tile = page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-tile"][data-level-id="stone-arch"]');
  await expect(tile).toHaveCount(1);
  await tile.click();
  await expect(byTestId(page, 'tool-build')).toBeVisible();
  await expect(byTestId(page, 'material-masonry')).toBeVisible();
  expectNoProblems(problems);
});
