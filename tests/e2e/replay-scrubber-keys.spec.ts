// Regression test (2026-12-22, found by a CI failure of AC-M7-05): "." and "," move the replay at once, but the
// scrubber's value was only brought up to date on the next animation frame. An arrow key pressed on the focused scrubber
// before then stepped from the old value, so the replay moved two frames (or none) instead of one.
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../support/game';
import { replay } from '../support/hook-m07';
import { runTest } from '../support/loop';
import { openReplay, openWarren, pauseReplay, scrubber, seek } from '../support/replay';

const build = useTestBuild();

test('the focused scrubber steps one frame from the frame shown, even before the bar has redrawn', async ({ page }) => {
  await openWarren(page, build.url(), 'steel', ['car']);
  await runTest(page);
  await openReplay(page);
  await pauseReplay(page);

  for (const { button, key, end } of [
    { button: 'replay-step-forward', key: 'ArrowLeft', end: 200 },
    { button: 'replay-step-back', key: 'ArrowRight', end: 200 },
    { button: 'replay-step-forward', key: 'ArrowRight', end: 202 },
  ]) {
    await seek(page, 200);
    await scrubber(page).focus();
    // Step the replay inside the key press itself, before the scrubber sees the key: no animation frame can come between.
    await page.evaluate((id) => {
      const step = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
      window.addEventListener('keydown', () => step.click(), { capture: true, once: true });
    }, button);
    await page.keyboard.press(key);
    expect((await replay(page))!.frame, `${button}, then ${key}`).toBe(end);
  }
});
