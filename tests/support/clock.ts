// Fake clock for browser tests (docs/TESTING.md §6; decided 2026-12-07, docs/test-speed-measurements.md).
//
// useTestBuild() installs Playwright's clock in every test's page before it loads. Time then flows as normal, so
// nothing else changes. Helpers that wait for a run to finish (runTest) call fastForwardUntil(), which runs the clock
// forward in short steps until the run is over. The game still steps its simulation in fixed 1/60 s frames from the
// time between animation frames, so the run, its result and its replay are exactly the same; they arrive sooner.
//
// Opt out for a whole file with useTestBuild({ realClock: true }) (for a test about real-time playback), or for a
// whole run with BRIDGE_REAL_CLOCK=1 (to compare, or to debug a suspected clock problem).
import type { Page } from '@playwright/test';

const installed = new WeakSet<Page>();

/** False when BRIDGE_REAL_CLOCK=1. */
export const fakeClockWanted = (): boolean => process.env.BRIDGE_REAL_CLOCK !== '1';

/** Install the fake clock in this page (before it navigates). */
export async function installClock(page: Page): Promise<void> {
  await page.clock.install();
  installed.add(page);
}

/** Whether this page has the fake clock (pages from other contexts, for example touch emulation, don't). */
export const hasFakeClock = (page: Page): boolean => installed.has(page);

/**
 * With the fake clock: run time forward in `stepMs` steps until `done()` is true, or `maxMs` of page time has passed.
 * Without it: return at once (the caller's own wait then waits in real time).
 */
export async function fastForwardUntil(page: Page, done: () => Promise<boolean>, maxMs = 30_000, stepMs = 500): Promise<void> {
  if (!installed.has(page)) return;
  for (let t = 0; t < maxMs && !(await done()); t += stepMs) await page.clock.runFor(stepMs);
}
