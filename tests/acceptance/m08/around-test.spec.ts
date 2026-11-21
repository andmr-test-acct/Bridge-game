// M8 acceptance: hints and the guide during a test, on the result panel and in the replay (AC-M8-22).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions): the help state for the current visit to a level
// (confirmation given, solution panel open, guide on, hint panel collapsed) lives on Game. It is saved when Test is
// pressed and restored on every way back to Build (sim-reset, result-back, Esc, a tap outside the result panel, the
// replay's replay-build), as AC-M6-13 does for Force Analysis. In Test mode, on the result panel and in the replay,
// "hint-button" and "solution-button" are disabled, "hint-panel" and "solution-panel" are hidden and the guide isn't
// drawn (getDrawnOverlay() is null). Next and Level select leave the level: the panel closes, the guide turns off and
// the confirmation is asked again on the next visit; revealed hints stay revealed. The result, including
// `assisted`, is saved when the result panel first appears; opening the replay changes nothing (AC-M7-15).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { drawnOverlay, hints, progressM8, resultM8, solution } from '../../support/hook-m08';
import { loadSolution, nextFrame, revealHints, showSolution, starter, starterHints, storage } from '../../support/help';
import { openApp, result, runTest, startLevel, useDesign } from '../../support/loop';
import { openReplay, seek } from '../../support/replay';

const build = useTestBuild();
const sim = (page: Page) => page.evaluate(() => window.__bridgeTest!.getSim());

/** Everything about help that Back to build must restore. */
async function helpState(page: Page) {
  await nextFrame(page);
  return {
    hints: await hints(page),
    solution: await solution(page),
    hintPanel: await byTestId(page, 'hint-panel').isVisible(),
    hintToggle: (await byTestId(page, 'hint-toggle').isVisible()) ? await byTestId(page, 'hint-toggle').innerText() : null,
    solutionPanel: await byTestId(page, 'solution-panel').isVisible(),
    guideToggle: (await byTestId(page, 'solution-overlay-toggle').isVisible()) ? await byTestId(page, 'solution-overlay-toggle').getAttribute('aria-pressed') : null,
    overlay: await drawnOverlay(page),
  };
}

/** While testing, on the result panel and in the replay: help is disabled, hidden and not drawn. */
async function expectHelpAway(page: Page, where: string) {
  await expect(byTestId(page, 'hint-button'), where).toBeDisabled();
  await expect(byTestId(page, 'solution-button'), where).toBeDisabled();
  await expect(byTestId(page, 'hint-panel'), where).toBeHidden();
  await expect(byTestId(page, 'solution-panel'), where).toBeHidden();
  await nextFrame(page);
  expect(await drawnOverlay(page), `${where}: the guide isn't drawn`).toBeNull();
}

test('AC-M8-22: in Test mode, on the result panel and in the replay, help is disabled and hidden; replay-build restores it exactly', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await revealHints(page, 2);
  await showSolution(page);
  const before = await helpState(page);
  expect(before, 'fixture check: hints expanded, panel open, guide on').toMatchObject({ hintPanel: true, hintToggle: 'Hide hints', solutionPanel: true, guideToggle: 'true' });
  expect(before.overlay).not.toBeNull();

  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await sim(page))?.time ?? 0).toBeGreaterThan(0.2);
  await expectHelpAway(page, 'Test mode');
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expectHelpAway(page, 'the result panel');
  const opened = await openReplay(page);
  await seek(page, Math.floor(opened.frameCount / 2));
  await expectHelpAway(page, 'the replay');
  await byTestId(page, 'replay-build').click();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  expect(await helpState(page), 'restored exactly').toEqual(before);
  await expect(byTestId(page, 'hint-button')).toBeEnabled();
  await expect(byTestId(page, 'solution-button')).toBeEnabled();
});

test('AC-M8-22: every way back to Build (Reset, Back to build, Esc, a tap outside) restores a collapsed hint panel and a guide turned off', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await revealHints(page, 1);
  await byTestId(page, 'hint-toggle').click(); // collapsed
  await showSolution(page);
  await byTestId(page, 'solution-overlay-toggle').click(); // guide off, panel still open
  const before = await helpState(page);
  expect(before, 'fixture check').toMatchObject({ hintPanel: true, hintToggle: 'Show hints (1)', solutionPanel: true, guideToggle: 'false', overlay: null });

  for (const route of ['reset', 'back', 'esc', 'outside'] as const) {
    if (route === 'reset') {
      await byTestId(page, 'test-start').click();
      await expect.poll(async () => (await sim(page))?.time ?? 0).toBeGreaterThan(0.2);
      await expectHelpAway(page, route);
      await byTestId(page, 'sim-reset').click();
    } else {
      await runTest(page);
      await expectHelpAway(page, route);
      if (route === 'back') await byTestId(page, 'result-back').click();
      if (route === 'esc') await page.keyboard.press('Escape');
      if (route === 'outside') await page.mouse.click(5, page.viewportSize()!.height - 5);
    }
    await expect(byTestId(page, 'result-panel'), route).toBeHidden();
    expect(await result(page), route).toBeNull();
    expect(await helpState(page), `${route}: restored exactly`).toEqual(before);
  }
});

test('AC-M8-22: Retry runs the same design again, and an assisted design gives an assisted result again', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  const first = await runTest(page);
  expect(first.passed).toBe(true);
  expect((await resultM8(page))!.assisted).toBe(true);
  await byTestId(page, 'result-retry').click();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expectHelpAway(page, 'the retried run');
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  expect(await resultM8(page)).toMatchObject({ passed: true, assisted: true, stars: first.stars, cost: first.cost });
});

test('AC-M8-22: Next and Level select leave the level: the panel closes, the guide turns off, the confirmation is asked again; hints stay', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  const one = starterHints(1);
  await useDesign(page, starter(1).reference);
  await revealHints(page, 1);
  await showSolution(page);
  const confirmAskedAgain = async (where: string) => {
    expect(await solution(page), where).toMatchObject({ panelOpen: false, overlayOn: false, confirmOpen: false });
    await expect(byTestId(page, 'solution-panel'), where).toBeHidden();
    expect(await drawnOverlay(page), where).toBeNull();
    await byTestId(page, 'solution-button').click();
    await expect(byTestId(page, 'solution-confirm'), `${where}: asked again`).toBeVisible();
    await byTestId(page, 'solution-confirm-cancel').click();
  };

  // Next: on level 2, and then back on level 1.
  await runTest(page);
  await byTestId(page, 'result-next').click();
  expect((await page.evaluate(() => window.__bridgeTest!.getLevel().id))).toBe('soft-ground');
  await confirmAskedAgain('level 2 after Next');
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  await confirmAskedAgain('level 1 after Next');
  expect((await hints(page)).revealed, 'revealed hints stay revealed').toEqual(one.slice(0, 1));

  // Level select from the result panel, then the same level again.
  await showSolution(page);
  await runTest(page);
  await byTestId(page, 'result-levels').click();
  await startLevel(page, 1);
  await confirmAskedAgain('level 1 after Level select');
  expect((await hints(page)).revealed).toEqual(one.slice(0, 1));
});

test('AC-M8-22: the result, including assisted, is saved when the panel first appears; the replay changes nothing', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  const beforeTest = await storage(page);
  await runTest(page);
  const atPanel = await storage(page);
  expect(atPanel, 'saved when the panel appears').not.toEqual(beforeTest);
  expect((await progressM8(page))[0]).toMatchObject({ assisted: true });
  const saved = JSON.parse(atPanel['bridge-game.progress']!);
  expect(saved.levels['first-crossing'].best.assisted, 'the saved best design is assisted').toBe(true);

  const opened = await openReplay(page);
  await seek(page, Math.floor(opened.frameCount / 2));
  await byTestId(page, 'replay-close').click();
  expect(await storage(page)).toEqual(atPanel);
  await openReplay(page);
  await byTestId(page, 'replay-build').click();
  expect(await storage(page)).toEqual(atPanel);

  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  expect((await progressM8(page))[0]).toMatchObject({ assisted: true });
});
