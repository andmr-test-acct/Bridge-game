// Setting the speed of a test run in browser tests, whatever the controls are: Pause, Play and Slow-mo as three buttons (until M20b), or
// one Pause/Play button and a Slow-mo that switches on and off (from M20b, AC-M20-30). Works before and after, so a test only says what it
// needs.
import { expect, type Page } from '@playwright/test';

const run = async (page: Page) => (await page.evaluate(() => window.__bridgeTest!.getSim()))!;

/** The run goes on at this speed, whether it was paused or not. */
export async function runAt(page: Page, speed: 1 | 0.25, how: 'click' | 'tap' = 'click'): Promise<void> {
  const press = (id: string) => page.locator(`[data-testid="${id}"]`)[how]();
  const threeButtons = (await page.locator('[data-testid="sim-play"]').count()) === 1 && (await page.locator('[data-testid="sim-pause"]').count()) === 1;
  if (threeButtons) await press(speed === 1 ? 'sim-play' : 'sim-slowmo');
  else {
    if ((await run(page)).speed !== speed) await press('sim-slowmo');
    if ((await run(page)).paused) await press('sim-play');
  }
  expect(await run(page), 'the speed set').toMatchObject({ paused: false, speed });
}
