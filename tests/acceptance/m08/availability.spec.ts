// M8 acceptance: a solution is offered only when there is one (AC-M8-09, the hook's side), and the sandbox and custom
// levels (AC-M8-19).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions):
//   Sandbox: "hint-button" and "solution-button" are hidden; getHints().total is 0 and getSolution().available false.
//   A level with no hints: "hint-button" is disabled, title "This level has no hints", and "hint-panel" never shows.
//   A level with no reference: "solution-button" is disabled, title "This level has no solution to show".
//   A custom level (hook.loadLevel) with hints and a reference: hints, the guide and Load into editor all work, an
//   assisted pass shows "result-assisted", and nothing is saved.
// Fixture levels/m8-help.json: First crossing's gap and reference with three hints of its own.
import { expect, test } from '@playwright/test';
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { designM8, drawnOverlay, hints, resultM8, solution } from '../../support/hook-m08';
import { assistedLine, helpLevel, loadSolution, referenceCost, revealHints, showSolution, storage } from '../../support/help';
import { openApp, runTest, startLevel } from '../../support/loop';

const build = useTestBuild();

const withoutHints = () => {
  const l = helpLevel() as unknown as Record<string, unknown>;
  delete l.hints;
  return { ...l, id: 'm8-no-hints' };
};
const withoutReference = () => {
  const l = helpLevel() as unknown as Record<string, unknown>;
  delete l.reference;
  return { ...l, id: 'm8-no-reference' };
};

// ---- AC-M8-09 ----

test('AC-M8-09: getSolution().available is true exactly when the level has a reference; without one its cost is null', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  expect(await solution(page)).toMatchObject({ available: true });
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), withoutReference());
  expect(await solution(page)).toMatchObject({ available: false, cost: null, piers: [], panelOpen: false, overlayOn: false });
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), helpLevel());
  expect(await solution(page)).toMatchObject({ available: true, cost: referenceCost(helpLevel()) });
});

// ---- AC-M8-19 ----

test('AC-M8-19: in the sandbox, Hint and Show solution are hidden, with no hints and no solution', async ({ page }) => {
  await openApp(page, build.url());
  await byTestId(page, 'menu-sandbox').click();
  await expect(byTestId(page, 'tool-build'), 'fixture check: the Build toolbar is showing').toBeVisible();
  await expect(byTestId(page, 'hint-button')).toBeHidden();
  await expect(byTestId(page, 'solution-button')).toBeHidden();
  await expect(byTestId(page, 'hint-panel')).toBeHidden();
  expect((await hints(page)).total).toBe(0);
  expect((await solution(page)).available).toBe(false);
});

test('AC-M8-19: on a level with no hints, Hint is disabled with the title "This level has no hints", and the panel never shows', async ({ page }) => {
  await openLevel(page, build.url(), withoutHints());
  const button = byTestId(page, 'hint-button');
  await expect(button).toBeVisible();
  await expect(button).toBeDisabled();
  await expect(button).toHaveAttribute('title', 'This level has no hints');
  await button.click({ force: true });
  await expect(byTestId(page, 'hint-panel')).toBeHidden();
  expect(await hints(page)).toEqual({ total: 0, revealed: [], panelOpen: false });
  await expect(byTestId(page, 'solution-button'), 'its solution is still offered').toBeEnabled();
});

test('AC-M8-19: on a level with no reference, Show solution is disabled with the title "This level has no solution to show"', async ({ page }) => {
  await openLevel(page, build.url(), withoutReference());
  const button = byTestId(page, 'solution-button');
  await expect(button).toBeVisible();
  await expect(button).toBeDisabled();
  await expect(button).toHaveAttribute('title', 'This level has no solution to show');
  await button.click({ force: true });
  await expect(byTestId(page, 'solution-confirm')).toBeHidden();
  await expect(byTestId(page, 'solution-panel')).toBeHidden();
  expect(await drawnOverlay(page)).toBeNull();
  await expect(byTestId(page, 'hint-button'), 'its hints are still offered').toBeEnabled();
});

test('AC-M8-19: on a custom level with hints and a reference, hints, the guide and Load into editor work; an assisted pass shows the line; nothing is saved', async ({ page }) => {
  await openLevel(page, build.url(), helpLevel());
  const before = await storage(page);
  const level = helpLevel();

  await revealHints(page, 2);
  expect((await hints(page)).revealed).toEqual(level.hints.slice(0, 2));
  await showSolution(page);
  expect(await solution(page)).toMatchObject({ available: true, panelOpen: true, overlayOn: true, cost: referenceCost(level) });
  await expect.poll(async () => (await drawnOverlay(page))?.members.length ?? 0).toBe(level.reference.members.length);
  await loadSolution(page);
  const d = await designM8(page);
  expect(d.origin).toBe('solution');
  expect(d.members.map((m) => m.id).sort()).toEqual(level.reference.members.map((m) => m.id).sort());

  const r = await runTest(page);
  expect(r.passed, 'fixture check: the reference passes').toBe(true);
  expect(await resultM8(page)).toMatchObject({ assisted: true, hintsUsed: 2 });
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine(r.stars));
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 2 of 3');
  await byTestId(page, 'result-back').click();
  expect(await storage(page), 'localStorage is exactly as it was').toEqual(before);

  // Loading another level and this one again: nothing was kept for it either.
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), loadFixture('levels/m6-valid.json'));
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), helpLevel());
  expect((await hints(page)).revealed).toEqual([]);
  expect((await designM8(page)).members).toEqual([]);
  expect(await storage(page)).toEqual(before);
});
