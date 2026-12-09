// M14d acceptance, AC-M14-25 (browser parts): the scenery cache is rebuilt only when the view changes.
//
// Contract (tests/support/hook-m14d.ts; docs/acceptance/M14-visual-polish.md, M14d Conventions):
//   window.__bridgeTest.getFrameStats() -> { frames, intervals, rebuilds: { count, maxMs }, cache: { state: 'valid' | 'stale' | 'off', width, height } },
//   resetFrameStats(), setSceneryCache(on). cache.width / height are device px of each layer (the canvas's backing store).
// Laptop (1280 x 800, DPR 1), fake clock (page.clock.runFor), scenery clock fixed at 0 (setSceneryClock).
// Meanings assumed: the camera is dragged with the middle mouse button (src/ui/input.ts: button 1, 2 or space+left pans); a live test has
// no Step button, so "step" is the replay's one-frame step; "hint" is the first hint (Hint button, accepting its confirmation if asked);
// "colour mode" is the Capacity button of Force Analysis (M13d).
import { expect, test, type Page } from '@playwright/test';
import { SCENE_CANVAS } from '../../support/hook';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, design, level, memberEnds, toScreen, useTestBuild } from '../../support/game';
import { revealTo } from '../../support/help';
import { LAPTOP } from '../../support/hook-m13';
import { frameStats, resetFrameStats, untilCacheValid } from '../../support/hook-m14d';
import { setSceneryClock } from '../../support/hook-m14c';
import { bundledLevelJson } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { pass, pauseRun, runUntilFrame } from '../../support/m14b-browser';
import { openReplay, seek } from '../../support/replay';

const build = useTestBuild();
const canvasPx = (page: Page) => page.evaluate((sel) => { const c = document.querySelector<HTMLCanvasElement>(sel)!; return { width: c.width, height: c.height }; }, SCENE_CANVAS);

/** First crossing at the laptop size, the scenery clock fixed, and the first rebuild done. */
async function openSettled(page: Page, id = 'first-crossing') {
  await openAt(page, build.url(), LAPTOP, id);
  await setSceneryClock(page, 0);
  await pass(page, 200);
}

test('AC-M14-25: opening a level rebuilds the cache once and it is valid; then nothing the player does besides moving the camera rebuilds it', async ({ page }) => {
  await openSettled(page);
  const first = await frameStats(page);
  expect(first.rebuilds.count, 'one rebuild 200 ms after the level opened').toBe(1);
  expect(first.cache.state).toBe('valid');
  const px = await canvasPx(page);
  expect([first.cache.width, first.cache.height], 'each layer is the backing store’s size').toEqual([px.width, px.height]);

  await resetFrameStats(page);
  const ref = bundledLevelJson('first-crossing').reference;
  await useDesign(page, ref); // load the reference
  await pass(page, 50);

  // select a member (Select tool, click its middle)
  await byTestId(page, 'tool-select').click();
  const d = await design(page);
  const lv = await level(page);
  const m = d.members[Math.floor(d.members.length / 2)];
  const [a, b] = memberEnds(d, lv, m);
  const at = await toScreen(page, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  await page.mouse.click(at.x, at.y);
  await pass(page, 50);

  // Force Analysis re-frames the camera when it opens and closes (AC-M13-02), so each is a camera change: one rebuild, 150 ms after.
  // Revised 2026-12-09 (Force Analysis re-frames the camera, AC-M13-02; the user agreed). Its colour mode never rebuilds.
  await byTestId(page, 'analysis-toggle').click();
  await pass(page, 200);
  await byTestId(page, 'analysis-mode-capacity').click();
  await pass(page, 50);
  await byTestId(page, 'analysis-toggle').click();
  await pass(page, 200);
  expect((await frameStats(page)).rebuilds.count, 'Force Analysis opening and closing: one rebuild each').toBe(2);
  await resetFrameStats(page);

  await byTestId(page, 'grid-size').click();
  await pass(page, 50);
  await revealTo(page, 1);
  await pass(page, 50);

  // A test: start, 1 s, pause, play on to the end.
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, 60);
  await pauseRun(page);
  await pass(page, 50);
  await byTestId(page, 'sim-play').click();
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible());
  await expect(panel, 'fixture check: the run ended').toBeVisible();

  // The replay: open, step, scrub, close.
  await openReplay(page);
  await byTestId(page, 'replay-step-forward').click();
  await seek(page, 30);
  await pass(page, 50);
  await byTestId(page, 'replay-close').click();
  await pass(page, 50);

  // The scenery clock runs for 1 s, then reduced motion.
  await setSceneryClock(page, null);
  await pass(page, 1000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pass(page, 400);

  const s = await frameStats(page);
  expect(s.frames.count, 'fixture check: frames were drawn meanwhile').toBeGreaterThan(30);
  expect(s.rebuilds.count, 'no rebuild in all that').toBe(0);
  expect(s.cache.state).toBe('valid');
});

test('AC-M14-25: a drag leaves the cache stale and costs one rebuild 150 ms after release; three wheel-zoom steps cost one more; a viewport resize costs one more', async ({ page }) => {
  await openSettled(page);
  expect((await frameStats(page)).cache.state, 'fixture check: valid before the drag').toBe('valid');
  await resetFrameStats(page);

  const c = (await page.locator(SCENE_CANVAS).boundingBox())!;
  const x0 = c.x + c.width / 2;
  const y0 = c.y + c.height / 2;
  await page.mouse.move(x0, y0);
  await page.mouse.down({ button: 'middle' });
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(x0 + 5 * i, y0);
    await pass(page, 16);
  }
  const during = await frameStats(page);
  expect(during.cache.state, 'stale during the drag').toBe('stale');
  expect(during.rebuilds.count, 'nothing rebuilt during the drag').toBe(0);
  await page.mouse.up({ button: 'middle' });
  await pass(page, 200);
  const after = await frameStats(page);
  expect(after.rebuilds.count, 'one rebuild after the drag').toBe(1);
  expect(after.cache.state).toBe('valid');

  for (let i = 0; i < 3; i++) {
    await page.mouse.wheel(0, -100);
    await pass(page, 50);
  }
  await pass(page, 200);
  const zoomed = await frameStats(page);
  expect(zoomed.rebuilds.count, 'three wheel steps 50 ms apart add exactly one rebuild').toBe(2);
  expect(zoomed.cache.state).toBe('valid');

  await page.setViewportSize({ width: 1024, height: 768 });
  await pass(page, 400);
  const resized = await untilCacheValid(page);
  expect(resized.rebuilds.count, 'the resize adds exactly one rebuild').toBe(3);
  expect(resized.cache.width, 'the layers take the new size').toBe(1024);
  expect(resized.cache.width).toBe((await canvasPx(page)).width);
});
