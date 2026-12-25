// Replay fix acceptance (review R1): the frames go when you leave (AC-M19-27, the memory half; the rest is in replay-no-physics.test.ts).
//
// A guard: this passes today, and has to keep passing. One run of this design keeps about 2.2 MB of frames
// (docs/ideas/2026-12-long-span-baseline.md), so holding on to even one earlier run breaks the 1 MB limit.
import { expect, test, type CDPSession } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { LAPTOP } from '../../support/hook-m13';
import { openReplay, pauseReplay, seek } from '../../support/replay';
import { openHeavy, toResult } from './support/replay-fix-browser';

const build = useTestBuild();
const MB = 1024 * 1024;

/** What the page holds after collecting garbage: the script heap plus typed arrays' own memory. */
async function held(cdp: CDPSession): Promise<number> {
  for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage');
  const u = (await cdp.send('Runtime.getHeapUsage')) as { usedSize: number; backingStorageSize?: number };
  return u.usedSize + (u.backingStorageSize ?? 0);
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M19-27: after three tests of a large design, each replayed and left with Back to build, the page holds at most 1 MB more than after the first', async ({ page }) => {
  await openHeavy(page, build.url(), LAPTOP, 'large-sandbox');
  const cdp = await page.context().newCDPSession(page);
  const after: number[] = [];
  let open = 0;
  for (let i = 0; i < 3; i++) {
    await toResult(page);
    const { frameCount } = await openReplay(page);
    await pauseReplay(page);
    await seek(page, frameCount - 1);
    await seek(page, 5);
    open = await held(cdp);
    await byTestId(page, 'replay-build').click();
    await expect(byTestId(page, 'replay-bar')).toBeHidden();
    after.push(await held(cdp));
  }
  expect(after[2] - after[0], `after each test: ${after.map((b) => (b / MB).toFixed(2)).join(', ')} MB`).toBeLessThanOrEqual(MB);
  expect(open - after[2], 'fixture check: with the replay open, the frames are there to be measured').toBeGreaterThan(1.5 * MB);
});
