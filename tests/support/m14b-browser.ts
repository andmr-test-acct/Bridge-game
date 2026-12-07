// Helpers for M14b's browser tests (vehicles.spec.ts, effects.spec.ts): stepping a live run to a frame under the fake clock, pausing
// it there, and reading a Camera the hook reports as a src Camera (so a test converts metres to CSS px as the app does). Uses the
// M7 hook part (getSim().frame) and the M13 layout (viewport); no app logic is copied.
import type { Page } from '@playwright/test';
import { Camera } from '../../src/render/camera';
import { hasFakeClock } from './clock';
import { byTestId } from './game';
import { layout } from './hook-m13';
import { simM7 } from './hook-m07';

/** Let `ms` of page time pass: the fake clock's runFor, or a real wait when the clock isn't faked (BRIDGE_REAL_CLOCK=1). */
export const pass = (page: Page, ms: number): Promise<void> => (hasFakeClock(page) ? page.clock.runFor(ms) : page.waitForTimeout(ms));

/**
 * With a test running: let time pass in short steps until the live run's frame is `target` (at most about a frame over). Steps shrink as
 * the target nears, so a frame that matters (a win, a break) can be asked for exactly. Returns the frame reached.
 */
export async function runUntilFrame(page: Page, target: number): Promise<number> {
  for (let i = 0; i < 2000; i++) {
    const s = await simM7(page);
    const at = s?.frame ?? 0;
    if (at >= target) return at;
    await pass(page, Math.max(16, Math.min(500, (target - at) * 12)));
  }
  throw new Error(`the run never reached frame ${target}`);
}

/** Press Pause on a live run and confirm it stopped; returns the frame it stopped on. */
export async function pauseRun(page: Page): Promise<number> {
  await byTestId(page, 'sim-pause').click();
  const s = (await simM7(page))!;
  if (!s.paused) throw new Error('the run did not pause');
  return s.frame;
}

/** The hook's camera as a src Camera on the page's viewport (what the app converts metres with). */
export async function pageCamera(page: Page): Promise<Camera> {
  const c = await page.evaluate(() => window.__bridgeTest!.getCamera());
  const l = await layout(page);
  return new Camera({ center: c.center, zoom: c.zoom, viewport: l.viewport });
}
