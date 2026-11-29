// M8 acceptance: hints and the guide during a test, on the result panel and in the replay (AC-M8-22).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions): the visit's help state (assisted, guide off /
// partial / full, the hint panel collapsed or not) lives on Game, is never saved, and is saved and restored around a
// test like Force Analysis (AC-M6-13). In Test mode, on the result panel and in the replay, "hint-button" is
// disabled, "hint-panel" and "hint-confirm" are hidden and the guide isn't drawn (getDrawnOverlay() is null). Every
// way back to Build (sim-reset, result-back, Esc, a tap outside the result panel, the replay's replay-build) restores
// the panel and the guide exactly. Testing again with the Test button stays on the same visit; Next and Level select
// end it (AC-M8-23). There is no Retry on the result panel (decision 16). The result,
// including `assisted` and the star counts, is saved when the result panel first appears; opening the replay changes
// nothing (AC-M7-15).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { drawnOverlay, hints, progressM8, resultM8 } from '../../support/hook-m08';
import { loadSolution, nextFrame, revealTo, showGuide, starter, storage } from '../../support/help';
import { openApp, progress, result, runTest, startLevel, useDesign } from '../../support/loop';
import { openReplay, seek } from '../../support/replay';

const build = useTestBuild();
const sim = (page: Page) => page.evaluate(() => window.__bridgeTest!.getSim());

/** Everything about help that Back to build must restore. */
async function helpState(page: Page) {
  await nextFrame(page);
  const pressed = async (id: string) => ((await byTestId(page, id).isVisible()) ? await byTestId(page, id).getAttribute('aria-pressed') : null);
  return {
    hints: await hints(page),
    hintPanel: await byTestId(page, 'hint-panel').isVisible(),
    hintToggle: (await byTestId(page, 'hint-toggle').isVisible()) ? await byTestId(page, 'hint-toggle').innerText() : null,
    partial: await pressed('hint-guide-partial'),
    full: await pressed('hint-guide-full'),
    overlay: await drawnOverlay(page),
  };
}

/** While testing, on the result panel and in the replay: help is disabled, hidden and not drawn. */
async function expectHelpAway(page: Page, where: string) {
  await expect(byTestId(page, 'hint-button'), where).toBeDisabled();
  await expect(byTestId(page, 'hint-panel'), where).toBeHidden();
  await expect(byTestId(page, 'hint-confirm'), where).toBeHidden();
  await nextFrame(page);
  expect(await drawnOverlay(page), `${where}: the guide isn't drawn`).toBeNull();
}

async function startAndWait(page: Page) {
  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await sim(page))?.time ?? 0).toBeGreaterThan(0.2);
}

test('AC-M8-22: in Test mode, on the result panel and in the replay, help is disabled and hidden; replay-build restores the full guide and the expanded panel', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await revealTo(page, 4);
  const before = await helpState(page);
  expect(before, 'fixture check: panel expanded, full guide on').toMatchObject({ hintPanel: true, hintToggle: 'Hide hints', full: 'true', partial: 'false' });
  expect(before.overlay?.kind).toBe('full');

  await startAndWait(page);
  await expectHelpAway(page, 'Test mode');
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expectHelpAway(page, 'the result panel');
  const opened = await openReplay(page);
  await seek(page, Math.floor(opened.frameCount / 2));
  await expectHelpAway(page, 'the replay');
  await byTestId(page, 'replay-build').click();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  expect(await helpState(page), 'restored exactly').toEqual(before);
  await expect(byTestId(page, 'hint-button')).toBeDisabled(); // all four revealed: "No more hints"
  await expect(byTestId(page, 'hint-button')).toHaveText('No more hints');
});

test('AC-M8-22: every way back to Build (Reset, Back to build, Esc, a tap outside) restores a collapsed panel with the partial guide, and a guide that is off', async ({ page }) => {
  test.setTimeout(150_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await revealTo(page, 3);
  await byTestId(page, 'hint-toggle').click(); // collapsed, the partial guide on
  let before = await helpState(page);
  expect(before, 'fixture check').toMatchObject({ hintPanel: true, hintToggle: 'Show hints (3)' });
  expect(before.hints.guide).toBe('partial');
  expect(before.overlay?.kind).toBe('partial');

  const back = async (route: 'reset' | 'back' | 'esc' | 'outside') => {
    if (route === 'reset') {
      await startAndWait(page);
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
  };
  for (const route of ['reset', 'back', 'esc', 'outside'] as const) {
    await back(route);
    expect(await helpState(page), `${route}: restored exactly`).toEqual(before);
  }

  // The guide off, the panel expanded.
  await byTestId(page, 'hint-toggle').click();
  await byTestId(page, 'hint-guide-partial').click();
  before = await helpState(page);
  expect(before.hints.guide, 'fixture check').toBe('off');
  expect(before.overlay).toBeNull();
  for (const route of ['back', 'esc'] as const) {
    await back(route);
    expect(await helpState(page), `${route}, guide off: restored exactly`).toEqual(before);
  }
});

test('AC-M8-22: testing again with the Test button stays on the same visit, so an assisted visit gives an assisted result again; there is no Retry', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await revealTo(page, 3); // an assisted visit, with your own design
  const first = await runTest(page);
  expect(await resultM8(page)).toMatchObject({ passed: true, assisted: true });
  // Decision 16: Retry is removed from the result panel.
  await expect(byTestId(page, 'result-retry'), 'no Retry on the result panel').toHaveCount(0);
  await byTestId(page, 'result-back').click();
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expectHelpAway(page, 'the second run');
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  expect(await resultM8(page)).toMatchObject({ passed: true, assisted: true, stars: first.stars, cost: first.cost });
  await byTestId(page, 'result-back').click();
  expect((await hints(page)).visitAssisted).toBe(true);
});

test('AC-M8-22: Next and Level select end the visit: back on the level it isn’t assisted and the guide is off; revealed hints stay', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await revealTo(page, 3);
  const expectNewVisit = async (where: string) => {
    expect(await hints(page), where).toMatchObject({ visitAssisted: false, guide: 'off', confirmOpen: false });
    await nextFrame(page);
    expect(await drawnOverlay(page), where).toBeNull();
  };

  await runTest(page);
  await byTestId(page, 'result-next').click();
  // Level 2, whichever level that is (M11 decision 1: Soft ground before M11, Wider gap after).
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe((await progress(page))[1].id);
  await expectNewVisit('level 2 after Next');
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  await expectNewVisit('level 1 after Next');
  expect((await hints(page)).revealed, 'revealed hints stay').toBe(3);

  await showGuide(page, 'partial'); // asks again, then the visit is assisted
  expect((await hints(page)).visitAssisted).toBe(true);
  await runTest(page);
  expect((await resultM8(page))!.assisted).toBe(true);
  await byTestId(page, 'result-levels').click();
  await startLevel(page, 1);
  await expectNewVisit('level 1 after Level select');
  const r = await runTest(page);
  expect(r.passed).toBe(true);
  expect((await resultM8(page))!.assisted, 'a pass of your own on the new visit').toBe(false);
});

test('AC-M8-22: the result, including assisted and the star counts, is saved when the panel first appears; the replay changes nothing', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  const beforeTest = await storage(page);
  await runTest(page);
  const atPanel = await storage(page);
  expect(atPanel, 'saved when the panel appears').not.toEqual(beforeTest);
  expect((await progressM8(page))[0]).toMatchObject({ stars: 3, ownStars: 0, assistedStars: 3 });
  const saved = JSON.parse(atPanel['bridge-game.progress']!);
  expect(saved.levels['first-crossing'], 'the star counts are saved').toMatchObject({ stars: 3, ownStars: 0, assistedStars: 3 });

  const opened = await openReplay(page);
  await seek(page, Math.floor(opened.frameCount / 2));
  await byTestId(page, 'replay-close').click();
  expect(await storage(page)).toEqual(atPanel);
  await openReplay(page);
  await byTestId(page, 'replay-build').click();
  expect(await storage(page)).toEqual(atPanel);

  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  expect((await progressM8(page))[0]).toMatchObject({ stars: 3, ownStars: 0, assistedStars: 3 });
});

// Added 2026-11-21 in the review after M7 was built: Back from the replay only goes back to the result panel
// (AC-M7-07), so it doesn't end the visit (AC-M8-23).
test('AC-M8-23: the browser’s Back from the replay goes back to the result panel and keeps the visit', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 3);
  expect((await hints(page)).visitAssisted, 'fixture check: the visit is assisted').toBe(true);
  await useDesign(page, starter(1).reference); // your own design (origin 'player'): assisted only through the visit
  const r = await runTest(page);
  expect(r.passed).toBe(true);
  expect((await resultM8(page))!.assisted).toBe(true);

  await openReplay(page);
  await page.goBack();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  expect((await hints(page)).visitAssisted, 'still the same visit').toBe(true);

  await byTestId(page, 'result-back').click();
  await expect(byTestId(page, 'hint-panel')).toBeVisible();
  const h = await hints(page);
  expect(h).toMatchObject({ visitAssisted: true, guide: 'partial' });
  // Testing again on the same visit: still assisted.
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  expect((await resultM8(page))!.assisted).toBe(true);
});
