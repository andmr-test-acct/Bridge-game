// M5 acceptance: a run stops at its result (AC-M5-22), and the speed can be chosen before a test (AC-M5-24).
// Revised 2026-11-30 for AC-M13-12: the play-on is 1 s after a win and 2 s after a loss (it was 3 s).
//
// Contract: getSim().time stops at the time of the result; 1 simulated second later after a win, 2 after a loss, the run has ended
// (getSim().ended), nothing moves and only Reset works. A toggle button data-testid="test-speed" next to Test
// switches the starting speed between Normal and Slow-mo ¼× (aria-pressed="true" when slow).
import { expect, test, type Page } from '@playwright/test';
import { runAt } from '../../support/test-speed'; // M20b revision
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import type { SimInfo } from '../../support/hook';
import { simM7 } from '../../support/hook-m07';

const build = useTestBuild();
const sim = (page: Page): Promise<SimInfo | null> => page.evaluate(() => window.__bridgeTest!.getSim());

async function open(page: Page, material: 'wood' | 'steel', vehicle: string) {
  await openLevel(page, build.url(), { ...loadFixture<Record<string, unknown>>('levels/balance-12m.json'), vehicles: [vehicle] });
  const d = loadFixture<{ members: { material: string }[] }>('designs/balance-warren.json');
  for (const m of d.members) if (m.material === 'wood') m.material = material;
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(d));
}

for (const [material, vehicle, outcome] of [
  ['wood', 'truck', 'lose'],
  ['steel', 'car', 'win'],
] as const) {
  test(`AC-M5-22: the clock stops at the result (${material} + ${vehicle}: ${outcome}); ${outcome === 'win' ? '1 s' : '2 s'} later the run ends and only Reset works`, async ({ page }) => {
    await open(page, material, vehicle);
    await byTestId(page, 'test-start').click();
    await expect.poll(async () => (await sim(page))?.outcome?.outcome ?? null, { timeout: 20_000 }).toBe(outcome);
    const atResult = (await sim(page))!.time;
    await expect(byTestId(page, 'sim-clock')).toHaveText(`${atResult.toFixed(1)} s`);
    await expect(byTestId(page, 'sim-status')).not.toBeEmpty();

    // The scene plays on, but the clock doesn't. (Revised for AC-M13-12: a shorter play-on, so look sooner.)
    await page.waitForTimeout(outcome === 'win' ? 300 : 800);
    const playing = (await sim(page))!;
    expect(playing.time).toBe(atResult);
    expect(playing.ended).toBe(false);

    // Then the run ends: nothing moves, and only Reset is available.
    await expect.poll(async () => (await sim(page))!.ended, { timeout: 5_000 }).toBe(true);
    const ended = JSON.stringify(await sim(page));
    // It ended 60 frames (1 s) after a win's result, 120 (2 s) after a loss's.
    expect((await simM7(page))!.frame).toBe(Math.round(atResult * 60) + (outcome === 'win' ? 60 : 120));
    await page.waitForTimeout(500);
    expect(JSON.stringify(await sim(page))).toBe(ended);
    expect((await sim(page))!.time).toBe(atResult);
    // M20b revision: the result panel's Back to build is the way back, so the Test bar's buttons have gone (AC-M20-28).
    for (const id of ['sim-pause', 'sim-slowmo', 'sim-reset']) await expect(byTestId(page, id)).toBeHidden();
    // From M6 (AC-M6-13) the result panel appears over the stopped run, and leaving it is the way back to Build.
    const panel = byTestId(page, 'result-panel');
    await expect(panel).toBeVisible(); // M20b revision
    await byTestId(page, 'result-back').click();
    expect(await sim(page)).toBeNull();
  });
}

test('AC-M5-24: choosing Slow-mo before a test starts it at 0.25×; the choice is remembered; Normal starts at 1×', async ({ page }) => {
  await open(page, 'steel', 'car');
  const speed = byTestId(page, 'test-speed');
  await expect(speed).toHaveAttribute('aria-pressed', 'false');
  await speed.click();
  await expect(speed).toHaveAttribute('aria-pressed', 'true');

  await byTestId(page, 'test-start').click();
  expect((await sim(page))!).toMatchObject({ speed: 0.25, paused: false });
  await runAt(page, 1); // the Test bar still changes the speed during a run (M20b revision)
  expect((await sim(page))!.speed).toBe(1);
  await byTestId(page, 'sim-reset').click();

  await byTestId(page, 'test-start').click();
  expect((await sim(page))!.speed, 'remembered').toBe(0.25);
  await byTestId(page, 'sim-reset').click();

  await speed.click();
  await expect(speed).toHaveAttribute('aria-pressed', 'false');
  await byTestId(page, 'test-start').click();
  expect((await sim(page))!.speed).toBe(1);
});
