// Revised 2026-12-18 for M18a2 (AC-M11-10): the ten tiles are counted inside the main section (the second pack has a tile of its own). Changed lines end with "M18a2 revision". Needs the level select's pack sections (M18a1).
// M11 acceptance: WF-11, the full campaign (AC-M11-10).
//
// Contract (docs/acceptance/M11-levels.md, AC-M11-10; TESTING §5 WF-11): from a fresh profile, each of the ten levels
// is opened from level select in play order (by tile position: this workflow is about the order), and passed through
// the UI: hints 1 to 4 revealed, the confirmation accepted, hint 4's Load into editor ("solution-load"), Test. All ten
// unlock in turn; there are no console errors; every pass is assisted, so each tile then shows semi-solid stars
// (data-stars="0", data-assisted-stars at least 1). The whole workflow takes under 8 minutes, in real time.
// This is the acceptance test; the build adds WF-11 to tests/e2e/ as well.
import { expect, test } from '@playwright/test';
import { expectNoProblems, trackProblems } from '../../../support/browser';
import { byTestId, useTestBuild } from '../../../support/game';
import { loadSolution } from '../../../support/help';
import { resultM8 } from '../../../support/hook-m08';
import { PLAN } from '../../../support/m11';
import { openApp, runTest, screen } from '../../../support/loop';

const build = useTestBuild();

test('AC-M11-10: WF-11: from a fresh profile, every level in turn, passed with hint 4’s solution: each unlocks in order, its tile shows semi-solid stars, no errors, under 8 minutes', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const t0 = Date.now();
  const problems = trackProblems(page);
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  const tiles = page.locator('[data-testid="level-pack"][data-pack="main"] [data-testid="level-tile"]'); // M18a2 revision: the main section's ten tiles
  await expect(tiles, 'ten levels').toHaveCount(10);
  for (let i = 1; i < 10; i++) await expect(tiles.nth(i), `fixture check: a fresh profile: level ${i + 1} locked`).toHaveAttribute('data-locked', 'true');

  for (const [i, p] of PLAN.entries()) {
    await expect(tiles.nth(i), `level ${p.n} is unlocked in turn`).toHaveAttribute('data-locked', 'false');
    await expect(tiles.nth(i)).toHaveAttribute('data-level-id', p.id);
    await tiles.nth(i).click();
    await expect.poll(() => screen(page)).toBe('build');
    await loadSolution(page);
    const r = await runTest(page);
    expect(r.passed, `level ${p.n} (${p.id}) passes with its solution`).toBe(true);
    expect((await resultM8(page))!.assisted, `level ${p.n}: an assisted pass`).toBe(true);
    await byTestId(page, 'result-levels').click();
    await expect(tiles.nth(i), `level ${p.n}: semi-solid stars`).toHaveAttribute('data-stars', '0');
    expect(Number(await tiles.nth(i).getAttribute('data-assisted-stars')), `level ${p.n}: stars with help`).toBeGreaterThanOrEqual(1);
    if (i + 1 < PLAN.length) await expect(tiles.nth(i + 1), `level ${p.n + 1} unlocks`).toHaveAttribute('data-locked', 'false');
  }
  expectNoProblems(problems);
  const minutes = (Date.now() - t0) / 60_000;
  expect(minutes, `${minutes.toFixed(1)} minutes`).toBeLessThan(8);
});
