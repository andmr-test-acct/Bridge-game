// Replay fix acceptance (review R1): going back in a replay doesn't freeze the page (AC-M19-25).
//
// Contract: the replay bar of M7 (replay-step-back, replay-step-forward, replay-scrubber, replay-pause) and getReplay(). No new hook.
// The runs use the fake clock, so they arrive quickly; the timings use the browser's own performance.now(), kept from before the fake
// clock went in. What's timed is the event itself: the script that runs before the page can do anything else. Drawing is AC-M14-26's.
// Limits: 10 ms on the laptop, 20 ms on the iPad stand-in (CPU slowed 4 times), the middle of five. Prototype: at most 0.3 and 1.7 ms.
// Before the fix: 237 to 1,226 ms and 925 to 5,144 ms.
import { expect, test, type Page } from '@playwright/test';
import { installClock } from '../../support/clock';
import { byTestId, useTestBuild } from '../../support/game';
import { replay } from '../../support/hook-m07';
import { LAPTOP } from '../../support/hook-m13';
import { openReplay, pauseReplay } from '../../support/replay';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { median } from '../../support/trusses';
import { keepRealClock, openHeavy, scrubberBlocks, stepAndJump, toResult, watchScrubber, type Heavy, type Size } from './support/replay-fix-browser';

const build = useTestBuild({ realClock: true }); // the fake clock goes in below, after the real one is kept

async function check(page: Page, which: Heavy, size: Size, limit: number, slowed: number): Promise<void> {
  await keepRealClock(page);
  await installClock(page);
  await openHeavy(page, build.url(), size, which);
  await toResult(page);
  const { frameCount } = await openReplay(page);
  await pauseReplay(page);
  const last = frameCount - 1;
  if (slowed > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slowed });

  const timed = await stepAndJump(page, last, limit * 5);
  const byAction = new Map<string, number[]>();
  for (const t of timed) {
    expect(t.shown, `${t.what}: the frame shown`).toBe(t.want);
    expect(t.ms, `${t.what} blocked the page for ${t.ms.toFixed(1)} ms`).toBeLessThanOrEqual(limit * 5);
    byAction.set(t.what, [...(byAction.get(t.what) ?? []), t.ms]);
  }
  expect(timed, 'fixture check: five rounds of five actions').toHaveLength(25);
  for (const [what, ms] of byAction) expect(median(ms), `${what}: the middle of ${ms.map((x) => x.toFixed(1)).join(', ')} ms`).toBeLessThanOrEqual(limit);

  // Drag the thumb from the end to the middle.
  await watchScrubber(page);
  const box = (await byTestId(page, 'replay-scrubber').boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 10, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, y, { steps: 12 });
  await page.mouse.up();
  const blocks = await scrubberBlocks(page);
  expect(blocks.length, 'fixture check: the drag moved the scrubber').toBeGreaterThanOrEqual(3);
  expect(Math.max(...blocks), `the slowest of ${blocks.length} scrubber events`).toBeLessThanOrEqual(limit);
  const shown = (await replay(page))!.frame;
  expect(shown, 'the frame shown is the one under the thumb').toBe(Number(await byTestId(page, 'replay-scrubber').inputValue()));
  expect(Math.abs(shown - last / 2), 'which is about the middle').toBeLessThan(last * 0.05);
}

const RUNS: [Heavy, string][] = [
  ['last-crossing', 'Last crossing'],
  ['large-sandbox', 'a large sandbox design'],
];

test.describe('on the laptop', () => {
  test.use({ viewport: LAPTOP, deviceScaleFactor: 1 });
  for (const [id, name] of RUNS) {
    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-M19-25: ${name}: stepping, jumping and dragging back block the page for at most 10 ms`, async ({ page }) => {
      await check(page, id, LAPTOP, 10, 1);
    });
  }
});

test.describe('on the iPad stand-in, CPU slowed 4 times', () => {
  test.use({ ...IPAD, viewport: IPAD_LANDSCAPE });
  for (const [id, name] of RUNS) {
    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-M19-25: ${name}: the same, for at most 20 ms with the CPU slowed 4 times`, async ({ page }) => {
      await check(page, id, IPAD_LANDSCAPE, 20, 4);
    });
  }
});
