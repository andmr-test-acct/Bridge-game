import { openFreeBuild } from '../../support/free-build';
// M7 acceptance: the replay opens from the result panel (AC-M7-09), leaving it (AC-M7-07), and saved data
// Revised 2026-11-30 for AC-M13-12 (a 1 s play-on after a win) and AC-M13-13 (the scene behind the result panel shows the moment of failure, and shows it again on leaving the replay).
// (AC-M7-15).
//
// Contract (data-testid): the M6 result panel ("result-panel") gains "result-replay". Replay hides the panel and
// shows "replay-bar" over the same scene, holding "replay-pause", "replay-play", "replay-slowmo",
// "replay-step-back", "replay-step-forward", "replay-jump-failure" (only with a failure mark), "replay-prev-mark",
// "replay-next-mark", "replay-clock", "replay-banner", "replay-close" (back to the result panel) and "replay-build"
// (Back to build), and the scrubber "replay-scrubber" (<input type="range"> from 0 to frameCount − 1, step 1, whose
// value is the frame shown). Result, Esc and the browser's Back go back one screen, to the result panel.
// Hook: getReplay() (null unless the replay is open) and getSim().frame / .joints: see tests/support/hook-m07.ts.
// The replay is dropped whenever you return to Build, by any route, and whenever another level is loaded.
import { expect, test, type Page } from '@playwright/test';
import { runAt } from '../../support/test-speed'; // M20b revision
import { trackProblems, expectNoProblems } from '../../support/browser';
import { analysis, byTestId, design, editor, loadFixture, useTestBuild } from '../../support/game';
import { replay, simM7 } from '../../support/hook-m07';
import { resultScene } from '../../support/hook-m13';
import { openApp, passWithReference, result, runTest, screen, startLevel, starterLevel, useDesign } from '../../support/loop';
import { clickAndRead, failureMarkFrame, openReplay, openWarren, seek, warrenDesign } from '../../support/replay';
import { passCurrentLevel } from '../../support/level-by-id';

const build = useTestBuild();
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const storage = (page: Page) =>
  page.evaluate(() => {
    const out: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      out[k] = localStorage.getItem(k);
    }
    return out;
  });

// ---- AC-M7-09 ----

// Assumes decision 2: after a failure the replay lands paused on the last frame before the break.
test('AC-M7-09: after a failure, Replay hides the panel and opens paused at the moment of failure, with the first failure highlighted', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  const r = await runTest(page);
  expect(r.failure?.memberId, 'fixture check: a member breaks').toBeTruthy();
  const stopped = await simM7(page);
  await expect(byTestId(page, 'result-replay')).toBeVisible();

  const opened = await openReplay(page);
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expect(byTestId(page, 'scene-canvas')).toBeVisible();
  const b = failureMarkFrame(opened);
  expect(b, 'there is a failure mark').not.toBeNull();
  expect(opened.frame, 'the moment of failure: the frame before the break').toBe(b! - 1);
  expect(opened.playing).toBe(false);
  expect(opened.highlight?.member).toBe(r.failure!.memberId);
  // The Build toolbar stays disabled, as in Test mode; getSim() still describes the stopped run.
  await expect(byTestId(page, 'tool-build')).toBeDisabled();
  await expect(byTestId(page, 'tool-select')).toBeDisabled();
  expect(await simM7(page)).toEqual(stopped);
});

// Assumes decision 4: Replay is offered after every result, wins included.
test('AC-M7-09: after a win, Replay opens at frame 0 and plays at the starting speed (Normal: 1×)', async ({ page }) => {
  await openWarren(page, build.url(), 'steel', ['car']);
  const r = await runTest(page);
  expect(r.outcome).toBe('win');
  const opened = await clickAndRead(page, 'result-replay');
  expect(opened).toMatchObject({ frame: 0, playing: true, speed: 1 });
  expect(opened.marks.some((m) => m.kind === 'failure')).toBe(false);
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expect(byTestId(page, 'tool-build')).toBeDisabled();
});

// Assumes decision 4: Replay is offered after every result, wins included.
test('AC-M7-09: with Slow-mo chosen as the starting speed, a win replays at 0.25× even when the run was sped up', async ({ page }) => {
  await openWarren(page, build.url(), 'steel', ['car']);
  await byTestId(page, 'test-speed').click(); // Slow-mo ¼× start
  await byTestId(page, 'test-start').click();
  expect((await simM7(page))!.speed).toBe(0.25);
  await runAt(page, 1); // finish the run at 1×; the starting speed is still Slow-mo (M20b revision)
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  const opened = await clickAndRead(page, 'result-replay');
  expect(opened).toMatchObject({ frame: 0, playing: true, speed: 0.25 });
});

// Assumes decision 4: Replay is offered after every result, wins included.
// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M7-09: Replay is offered in the sandbox', async ({ page }) => {
  await openApp(page, build.url());
  await openFreeBuild(page);
  await useDesign(page, warrenDesign('steel'));
  await runTest(page);
  await expect(byTestId(page, 'result-replay')).toBeVisible();
  await openReplay(page);
});

test('AC-M7-09: Replay is offered after a loss on a starter level', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] }); // no bridge at all: a loss
  const r = await runTest(page);
  expect(r.passed).toBe(false);
  await expect(byTestId(page, 'result-replay')).toBeVisible();
  await openReplay(page);
});

// Assumes decision 8: no scrubbing during a live run, and no replay of a run that never reached a result.
test('AC-M7-09: there is no replay during a live run, and none after a run ended early with Reset', async ({ page }) => {
  await openWarren(page, build.url(), 'steel', ['car']);
  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await simM7(page))?.time ?? 0).toBeGreaterThan(0.5);
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(byTestId(page, 'replay-scrubber')).toBeHidden();
  expect(await replay(page)).toBeNull();
  await byTestId(page, 'sim-reset').click();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expect(byTestId(page, 'result-replay')).toBeHidden();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  expect(await replay(page)).toBeNull();
});

// ---- AC-M7-07 ----

test('AC-M7-07: Result, Esc and the browser’s Back go back to the result panel exactly as it was', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  const before = await design(page);
  const r = await runTest(page);
  const stopped = await resultScene(page);
  expect(stopped?.kind, 'fixture check: the wood truss fails, so the scene shows the moment of failure').toBe('failure');
  const panelText = await byTestId(page, 'result-panel').innerText();

  for (const leave of ['result', 'esc', 'back'] as const) {
    const opened = await openReplay(page);
    await seek(page, 10);
    await seek(page, opened.frameCount - 1);
    expect(await design(page), 'the replay never changes the design').toEqual(before);
    if (leave === 'result') await byTestId(page, 'replay-close').click();
    if (leave === 'esc') await page.keyboard.press('Escape');
    if (leave === 'back') await page.goBack();

    await expect(byTestId(page, 'replay-bar'), leave).toBeHidden();
    await expect(byTestId(page, 'result-panel'), leave).toBeVisible();
    expect(await replay(page), leave).toBeNull();
    expect(await result(page), leave).toEqual(r);
    expect(await byTestId(page, 'result-panel').innerText(), leave).toBe(panelText);
    for (const b of ['result-back', 'result-levels', 'result-replay']) await expect(byTestId(page, b), `${leave}: ${b}`).toBeVisible();
    expect(await resultScene(page), `${leave}: the moment of failure again, as it was (AC-M13-13)`).toEqual(stopped);
  }
});

// Assumes decision 3: leaving the replay offers both Result and Back to build.
test('AC-M7-07: Back to build returns to Build exactly as before the test, with the replay dropped', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  await byTestId(page, 'tool-select').click();
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 5, y: 1 }, zoom: 55 }));
  const before = { design: await design(page), camera: await camera(page), tool: (await editor(page)).tool };

  await runTest(page);
  await openReplay(page);
  await seek(page, 50);
  await byTestId(page, 'replay-build').click();

  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  expect(await replay(page)).toBeNull();
  expect(await simM7(page)).toBeNull();
  expect(await result(page)).toBeNull();
  expect(await design(page)).toEqual(before.design);
  expect(await camera(page)).toEqual(before.camera);
  expect((await editor(page)).tool).toBe(before.tool);
  expect(await analysis(page)).toMatchObject({ open: true, loadCase: 'vehicle' });
  await expect(byTestId(page, 'tool-build')).toBeEnabled();
});

// Assumes decision 8: no replaying the last run from Build.
test('AC-M7-07: the replay is dropped on every way back to Build (Back, a new test, Next, Level select) and when another level loads', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);

  // Back to build from the panel, after a replay: nothing to replay in Build.
  await passWithReference(page, 1);
  await openReplay(page);
  await byTestId(page, 'replay-close').click();
  await byTestId(page, 'result-back').click();
  expect(await replay(page)).toBeNull();
  expect(await simM7(page)).toBeNull();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(byTestId(page, 'result-replay')).toBeHidden();

  // A new test (Back to build, then Test; Retry was removed by M8 decision 16): the old replay goes, and the new
  // live run has none to show yet.
  await passWithReference(page, 1);
  await openReplay(page);
  await byTestId(page, 'replay-close').click();
  await byTestId(page, 'result-back').click();
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  expect(await replay(page)).toBeNull();
  expect((await simM7(page))!.frame, 'a new run, from its start').toBeLessThan(120);
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });

  // Next.
  await openReplay(page);
  await byTestId(page, 'replay-close').click();
  await byTestId(page, 'result-next').click();
  expect(await screen(page)).toBe('build');
  expect(await replay(page)).toBeNull();
  expect(await simM7(page)).toBeNull();

  // Level select. (On the level Next opened, whichever it is: M11 decision 1.)
  await passCurrentLevel(page);
  await openReplay(page);
  await byTestId(page, 'replay-close').click();
  await byTestId(page, 'result-levels').click();
  expect(await screen(page)).toBe('levels');
  expect(await replay(page)).toBeNull();
  expect(await simM7(page)).toBeNull();

  // Another level loaded while the replay is open.
  await startLevel(page, 1);
  await passWithReference(page, 1);
  await openReplay(page);
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), loadFixture('levels/balance-12m.json'));
  expect(await replay(page)).toBeNull();
  expect(await simM7(page)).toBeNull();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
});

test('AC-M7-07: a new test makes a new replay', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  await runTest(page);
  const first = await openReplay(page);
  expect(failureMarkFrame(first), 'fixture check: the wood truss fails').not.toBeNull();
  await byTestId(page, 'replay-build').click();

  await useDesign(page, warrenDesign('steel'));
  const r = await runTest(page);
  expect(r.outcome).toBe('win');
  const second = await openReplay(page);
  expect(second.frameCount).toBe(second.resultFrame + 61); // a win: 1 s of play-on (AC-M13-12)
  expect(second.resultFrame).not.toBe(first.resultFrame);
  expect(second.marks.map((m) => m.kind)).toEqual(['result']);
  expect((await seek(page, 0)).members.every((m) => !m.broken)).toBe(true);
  await seek(page, second.frameCount - 1);
  expect((await replay(page))!.members.every((m) => !m.broken), 'no frame from the old run').toBe(true);
});

// ---- AC-M7-15 ----

test('AC-M7-15: the result is saved before any replay; opening, scrubbing and leaving the replay leaves localStorage exactly as it was', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starterLevel(1).reference);
  const beforeTest = await storage(page); // the last design is already saved
  const r = await runTest(page);
  expect(r.passed, 'fixture check: the reference design passes').toBe(true);
  const atPanel = await storage(page);
  expect(atPanel, 'the result is saved when the panel first appears').not.toEqual(beforeTest);
  expect((await page.evaluate(() => window.__bridgeTest!.getProgress()))[0].stars).toBe(r.stars);

  const opened = await openReplay(page);
  await seek(page, Math.floor(opened.frameCount / 2));
  await byTestId(page, 'replay-step-forward').click();
  await byTestId(page, 'replay-step-back').click();
  await byTestId(page, 'replay-play').click();
  await page.waitForTimeout(300);
  await byTestId(page, 'replay-pause').click();
  await byTestId(page, 'replay-close').click();
  expect(await storage(page)).toEqual(atPanel);
  await openReplay(page);
  await page.keyboard.press('Escape');
  expect(await storage(page)).toEqual(atPanel);
});

test('AC-M7-15: replays are never saved: reloading during a replay opens the game as after any reload, with no error', async ({ page }) => {
  const problems = trackProblems(page);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await passWithReference(page, 1);
  const saved = await storage(page);
  await openReplay(page);
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  expect(await replay(page)).toBeNull();
  expect(await simM7(page)).toBeNull();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  expect(await storage(page)).toEqual(saved);
  expectNoProblems(problems);
});
