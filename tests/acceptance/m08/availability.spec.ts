import { openFreeBuild } from '../../support/free-build';
// M8 acceptance: the solution comes only from the level's reference, through hint 4 (AC-M8-09, the game's side), and
// the sandbox and custom levels (AC-M8-19).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions):
//   There is no "solution-button" (decision 6A): hint 4 is the only way to see or load the solution. Before hint 4 is
//   revealed there is no visible "solution-load" or "solution-cost", and the guide is never the full one.
//   Sandbox: "hint-button" is hidden; getHints().available is false.
//   A level without hints (a custom level): "hint-button" is disabled, title "This level has no hints"; "hint-panel"
//   never shows.
//   A custom level (hook.loadLevel) with hints: all four hints, both guides and Load into editor work; visits follow
//   AC-M8-23 (loading it again is a new visit); the result panel shows its stars (semi-solid after an assisted pass:
//   a custom level has no stars of your own), "result-assisted" and "result-hints"; nothing is saved.
// Fixture levels/m8-help.json: First crossing's gap and reference with hints of its own.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { designM8, drawnOverlay, hints, resultM8 } from '../../support/hook-m08';
import { assistedLine, expectedStars, guideOf, helpLevel, loadSolution, nextFrame, referenceCost, revealTo, showGuide, starter, storage } from '../../support/help';
import { openApp, passWithReference, runTest, startLevel } from '../../support/loop';

const build = useTestBuild();
const withoutHints = () => {
  const l = helpLevel() as unknown as Record<string, unknown>;
  delete l.hints;
  return { ...l, id: 'm8-no-hints' };
};
const noSolutionButton = async (page: Page, where: string) => expect(page.locator('[data-testid="solution-button"]'), `${where}: no Show Solution button`).toHaveCount(0);

// ---- AC-M8-09 ----

// Decision 6A: hint 4 replaces the Show Solution button.
// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M8-09: there is no Show Solution button anywhere; before hint 4 nothing shows or loads the whole solution', async ({ page }) => {
  test.setTimeout(60_000);
  await openApp(page, build.url());
  await noSolutionButton(page, 'the menu');
  await byTestId(page, 'menu-play').click();
  await noSolutionButton(page, 'level select');
  await startLevel(page, 1);
  await noSolutionButton(page, 'Build');
  expect((await hints(page)).solutionCost, 'the reference’s cost').toBe(referenceCost(starter(1)));
  for (let n = 0; n <= 3; n++) {
    if (n) await revealTo(page, n);
    await nextFrame(page);
    await expect(byTestId(page, 'solution-load'), `after ${n} hints`).toBeHidden();
    await expect(byTestId(page, 'solution-cost'), `after ${n} hints`).toBeHidden();
    expect((await drawnOverlay(page))?.kind ?? 'none', `after ${n} hints`).not.toBe('full');
  }
  await passWithReference(page, 1);
  await noSolutionButton(page, 'the result panel');
  await byTestId(page, 'result-back').click();
  await byTestId(page, 'levels-button').click();
  await byTestId(page, 'level-select-back').click();
  await openFreeBuild(page);
  await noSolutionButton(page, 'the sandbox');
});

// ---- AC-M8-19 ----

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M8-19: in the sandbox the Hint button is hidden and there are no hints', async ({ page }) => {
  await openApp(page, build.url());
  await openFreeBuild(page);
  await expect(byTestId(page, 'tool-build'), 'fixture check: the Build toolbar is showing').toBeVisible();
  await expect(byTestId(page, 'hint-button')).toBeHidden();
  await expect(byTestId(page, 'hint-panel')).toBeHidden();
  expect(await hints(page)).toMatchObject({ available: false, revealed: 0, guide: 'off' });
});

test('AC-M8-19: on a level without hints, the Hint button is disabled with the title "This level has no hints", and the panel never shows', async ({ page }) => {
  await openLevel(page, build.url(), withoutHints());
  const button = byTestId(page, 'hint-button');
  await expect(button).toBeVisible();
  await expect(button).toBeDisabled();
  await expect(button).toHaveAttribute('title', 'This level has no hints');
  await button.click({ force: true });
  await expect(byTestId(page, 'hint-panel')).toBeHidden();
  expect(await hints(page)).toMatchObject({ available: false, revealed: 0, panelOpen: false, guide: 'off' });
  expect(await drawnOverlay(page)).toBeNull();
});

test('AC-M8-19: on a custom level with hints, all four hints, both guides and Load into editor work; visits follow AC-M8-23; nothing is saved', async ({ page }) => {
  await openLevel(page, build.url(), helpLevel());
  const before = await storage(page);
  const level = helpLevel();

  await revealTo(page, 2);
  expect((await hints(page)).texts).toEqual(level.hints.text);
  await revealTo(page, 3);
  await nextFrame(page);
  expect((await drawnOverlay(page))?.members.map((m) => m.id).sort()).toEqual(guideOf(level, 'partial').members.map((m) => m.id).sort());
  await revealTo(page, 4);
  await nextFrame(page);
  expect((await drawnOverlay(page))?.members).toHaveLength(level.reference.members.length);
  await showGuide(page, 'partial');
  await showGuide(page, 'full');
  await loadSolution(page);
  expect((await designM8(page)).origin).toBe('solution');

  const r = await runTest(page);
  expect(r.passed, 'fixture check: the reference passes').toBe(true);
  expect(await resultM8(page)).toMatchObject({ assisted: true, hintsUsed: 4, starStates: expectedStars(0, r.stars) });
  expect(r.stars, 'fixture check: stars to show').toBeGreaterThan(0);
  await expect(byTestId(page, 'result-stars')).toHaveAttribute('data-assisted', 'true');
  const stars = byTestId(page, 'result-stars').locator('[data-testid="result-star"]');
  await expect(stars).toHaveCount(3);
  for (let k = 0; k < 3; k++) await expect(stars.nth(k), `star ${k + 1}: semi-solid, since nothing is earned on your own here`).toHaveAttribute('data-state', expectedStars(0, r.stars)[k]);
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('visit', true));
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
  await byTestId(page, 'result-back').click();
  expect(await storage(page), 'localStorage is exactly as it was').toEqual(before);

  // Loading it again (through the hook) is a new visit, and nothing was kept for it.
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), loadFixture('levels/m6-valid.json'));
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), helpLevel());
  expect(await hints(page)).toMatchObject({ revealed: 0, visitAssisted: false, guide: 'off' });
  expect((await designM8(page)).members).toEqual([]);
  expect(await storage(page)).toEqual(before);
});
