// Revised 2026-12-18 for M18a2 (WF-11, AC-M11-10): the ten tiles are counted inside the main section. Changed lines end with "M18a2 revision". Needs the level select's pack sections (M18a1).
// WF-11 The full campaign (docs/TESTING.md §5; AC-M11-10): from a fresh profile, each of the ten levels in turn is opened
// from level select, its hints revealed to hint 4, the solution loaded into the editor and tested, and passed: every level
// unlocks in turn, every pass is assisted so its tile shows semi-solid stars, and there are no console errors. The same
// workflow as tests/acceptance/m11/campaign.spec.ts, kept here with the other workflows.
import { expect, test } from '@playwright/test';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId, useTestBuild } from '../../support/game';
import { loadSolution } from '../../support/help';
import { resultM8 } from '../../support/hook-m08';
import { openApp, runTest, screen } from '../../support/loop';
import { PLAN } from '../../support/m11';

const build = useTestBuild();

test('WF-11: the full campaign: all ten levels, each passed with hint 4’s solution, unlocking in turn', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const problems = trackProblems(page);
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  const tiles = page.locator('[data-testid="level-pack"][data-pack="main"] [data-testid="level-tile"]'); // M18a2 revision: the main section's ten tiles
  await expect(tiles).toHaveCount(PLAN.length);
  for (const [i, p] of PLAN.entries()) {
    await expect(tiles.nth(i), `level ${p.n} is unlocked in turn`).toHaveAttribute('data-locked', 'false');
    await tiles.nth(i).click();
    await expect.poll(() => screen(page)).toBe('build');
    await loadSolution(page);
    expect((await runTest(page)).passed, `level ${p.n} (${p.id}) passes with its solution`).toBe(true);
    expect((await resultM8(page))!.assisted).toBe(true);
    await byTestId(page, 'result-levels').click();
    await expect(tiles.nth(i), `level ${p.n}: semi-solid stars`).toHaveAttribute('data-stars', '0');
    if (i + 1 < PLAN.length) await expect(tiles.nth(i + 1), `level ${p.n + 1} unlocks`).toHaveAttribute('data-locked', 'false');
  }
  expectNoProblems(problems);
});
