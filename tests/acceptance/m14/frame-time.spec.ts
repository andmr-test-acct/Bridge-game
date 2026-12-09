// M14d acceptance, AC-M14-26: a frame during a test is quick to draw. REAL CLOCK (useTestBuild({ realClock: true })): the criterion
// measures how long drawing takes and how many frames a slowed CPU manages, which a fake clock can't (decision 10; the bounds are
// loose in CI). Without CI set the brief's own 8 and 16 ms apply.
//
// Contract (tests/support/hook-m14d.ts): getFrameStats() -> { frames: { count, meanMs, p95Ms, maxMs }, intervals, rebuilds: { count,
// maxMs }, cache: { state, width, height } }, resetFrameStats(). frames are the script time of draw() (not bounded for the interval).
// Fixture: Heavy river's reference, paused once the simulation's time is at least 4.5 s, scenery clock fixed at 0, then 200 ms for the
// cache to become valid, then the CPU slowed 4x with CDP's Emulation.setCPUThrottlingRate (iPad tests only).
// The intervals are written to the test's output (console and an annotation), not bounded (Q4).
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { LAPTOP } from '../../support/hook-m13';
import { frameStats, openHeavyRiverPaused, resetFrameStats, untilCacheValid, type FrameStatsInfo } from '../../support/hook-m14d';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild({ realClock: true }); // real time: a frame's cost and a slowed CPU are the point of the test
const CI = !!process.env.CI;
const wait = (page: Page, ms: number) => page.waitForTimeout(ms);

async function throttle(page: Page, rate: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
}

/** Reset the stats, then wait for `want` drawn frames (at most `maxMs` of real time). */
async function collect(page: Page, want: number, maxMs: number): Promise<FrameStatsInfo> {
  await resetFrameStats(page);
  const t0 = Date.now();
  let s = await frameStats(page);
  while (s.frames.count < want && Date.now() - t0 < maxMs) {
    await wait(page, 250);
    s = await frameStats(page);
  }
  return s;
}

function record(name: string, s: FrameStatsInfo): void {
  const line = `${name}: frames ${JSON.stringify(s.frames)}; intervals ${JSON.stringify(s.intervals)}; rebuilds ${JSON.stringify(s.rebuilds)}`;
  console.log(line);
  test.info().annotations.push({ type: 'frame-stats', description: line });
}

test.describe('on the iPad canvas, CPU slowed 4x', () => {
  test.use({ ...IPAD, viewport: IPAD_LANDSCAPE });

  test('AC-M14-26: Heavy river’s paused test, 120 drawn frames on the iPad canvas with the CPU slowed 4x: mean ≤ 8 ms and p95 ≤ 16 ms (12 and 24 in CI), no rebuilds, cache valid', async ({ page }) => {
    await openHeavyRiverPaused(page, build.url(), IPAD_LANDSCAPE);
    await wait(page, 200);
    const settled = await untilCacheValid(page, 2000, 100);
    expect(settled.cache.state, 'fixture check: the cache is valid before the CPU is slowed').toBe('valid');
    expect([settled.cache.width, settled.cache.height], 'the layers are the iPad canvas at DPR 2: 2048 wide').toEqual([2048, settled.cache.height]);
    await throttle(page, 4);
    const s = await collect(page, 120, 20_000);
    record('iPad x4', s);
    expect(s.frames.count, 'at least 60 frames drawn in 20 s').toBeGreaterThanOrEqual(60);
    const [meanMax, p95Max] = CI ? [12, 24] : [8, 16];
    expect(s.frames.meanMs, `mean draw time (limit ${meanMax} ms; ${JSON.stringify(s.frames)})`).toBeLessThanOrEqual(meanMax);
    expect(s.frames.p95Ms, `p95 draw time (limit ${p95Max} ms; ${JSON.stringify(s.frames)})`).toBeLessThanOrEqual(p95Max);
    expect(s.rebuilds.count, 'no rebuild while the run is paused').toBe(0);
    expect(s.cache.state).toBe('valid');
  });

  test('AC-M14-26: with the CPU slowed 4x, resizing the viewport to 1024 × 700 and back rebuilds the cache, each rebuild taking ≤ 120 ms of script', async ({ page }) => {
    await openHeavyRiverPaused(page, build.url(), IPAD_LANDSCAPE);
    await wait(page, 200);
    expect((await untilCacheValid(page, 2000, 100)).cache.state, 'fixture check: valid first').toBe('valid');
    await throttle(page, 4);
    await resetFrameStats(page);
    await page.setViewportSize({ width: 1024, height: 700 });
    await wait(page, 400);
    const small = await untilCacheValid(page, 3000, 100);
    expect(small.rebuilds.count, 'the first resize rebuilt').toBeGreaterThanOrEqual(1);
    await page.setViewportSize(IPAD_LANDSCAPE);
    await wait(page, 400);
    const s = await untilCacheValid(page, 3000, 100);
    record('iPad x4 rebuilds', s);
    expect(s.rebuilds.count, 'and so did the resize back').toBeGreaterThanOrEqual(2);
    expect(s.cache.state).toBe('valid');
    expect(s.rebuilds.maxMs, `the slowest rebuild (${s.rebuilds.count} rebuilds)`).toBeGreaterThan(0);
    expect(s.rebuilds.maxMs, 'the slowest rebuild’s script time').toBeLessThanOrEqual(120);
  });
});

test.describe('on the laptop, not slowed', () => {
  test.use({ viewport: LAPTOP, deviceScaleFactor: 1 });

  test('AC-M14-26: the same paused test on the laptop (1280 × 800, DPR 1), 120 drawn frames: mean ≤ 4 ms (6 in CI), no rebuilds', async ({ page }) => {
    await openHeavyRiverPaused(page, build.url(), LAPTOP);
    await wait(page, 200);
    expect((await untilCacheValid(page, 2000, 100)).cache.state, 'fixture check: valid first').toBe('valid');
    const s = await collect(page, 120, 20_000);
    record('laptop', s);
    expect(s.frames.count, 'at least 60 frames drawn in 20 s').toBeGreaterThanOrEqual(60);
    const max = CI ? 6 : 4;
    expect(s.frames.meanMs, `mean draw time (limit ${max} ms; ${JSON.stringify(s.frames)})`).toBeLessThanOrEqual(max);
    expect(s.rebuilds.count).toBe(0);
    expect(s.cache.state).toBe('valid');
  });
});
