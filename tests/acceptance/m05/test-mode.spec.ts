// M5 acceptance: Test mode in the browser (AC-M5-15 to AC-M5-17).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, loadFixture, openLevel, useTestBuild } from '../../support/game';
import type { SimInfo } from '../../support/hook';

const build = useTestBuild();
const sim = (page: Page): Promise<SimInfo | null> => page.evaluate(() => window.__bridgeTest!.getSim());

/** The reference 12 m Warren truss in steel: the car crosses it comfortably and slowly enough to observe. */
async function openSteelWarren(page: Page) {
  await openLevel(page, build.url(), loadFixture('levels/balance-12m.json'));
  const d = loadFixture<{ members: { material: string }[] }>('designs/balance-warren.json');
  for (const m of d.members) if (m.material === 'wood') m.material = 'steel';
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(d));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 6, y: 0 }, zoom: 70 }));
}

/** Simulated seconds that pass during `ms` of real time, measured inside the page. */
async function simSecondsOver(page: Page, ms: number): Promise<number> {
  return page.evaluate(async (duration) => {
    const hook = window.__bridgeTest!;
    const t0 = performance.now();
    const s0 = hook.getSim()!.time;
    while (performance.now() - t0 < duration) await new Promise((r) => requestAnimationFrame(r));
    const realElapsed = performance.now() - t0;
    return ((hook.getSim()!.time - s0) * duration) / realElapsed; // normalised to exactly `duration`
  }, ms);
}

test('AC-M5-15: Test starts the simulation; members are coloured by utilisation band (60% / 90%)', async ({ page }) => {
  await openSteelWarren(page);
  expect(await sim(page)).toBeNull();
  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await sim(page))?.time ?? 0).toBeGreaterThan(0.5);

  const s = (await sim(page))!;
  expect(s.running).toBe(true);
  expect(s.members.length).toBe(23);
  const colourOf: Record<string, Set<string>> = { ok: new Set(), warn: new Set(), danger: new Set() };
  for (const m of s.members) {
    const expected = m.utilisation > 0.9 ? 'danger' : m.utilisation >= 0.6 ? 'warn' : 'ok';
    expect(m.band, `${m.id} at ${(m.utilisation * 100).toFixed(0)}%`).toBe(expected);
    colourOf[m.band].add(m.colour);
  }
  // One colour per band, and different bands look different.
  for (const set of Object.values(colourOf)) expect(set.size).toBeLessThanOrEqual(1);
  const used = Object.values(colourOf).flatMap((set) => [...set]);
  expect(new Set(used).size).toBe(used.length);
});

test('AC-M5-16: Pause stops time; Slow-mo runs at 0.25× (±5%); Play resumes', async ({ page }) => {
  await openSteelWarren(page);
  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await sim(page))?.time ?? 0).toBeGreaterThan(0.2);

  await byTestId(page, 'sim-pause').click();
  expect((await sim(page))!.paused).toBe(true);
  expect(await simSecondsOver(page, 500)).toBe(0);

  await byTestId(page, 'sim-slowmo').click();
  expect((await sim(page))!).toMatchObject({ paused: false, speed: 0.25 });
  const slow = await simSecondsOver(page, 4000);
  expect(Math.abs(slow - 1) / 1, `slow motion gave ${slow.toFixed(3)} s in 4 s`).toBeLessThanOrEqual(0.05);

  await byTestId(page, 'sim-play').click();
  expect((await sim(page))!).toMatchObject({ paused: false, speed: 1 });
  expect(await simSecondsOver(page, 1000)).toBeGreaterThan(0.8);
});

test('AC-M5-17: Reset returns to Build mode with the same design and camera', async ({ page }) => {
  await openSteelWarren(page);
  const before = await design(page);
  const camera = await page.evaluate(() => window.__bridgeTest!.getCamera());
  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await sim(page))?.time ?? 0).toBeGreaterThan(1);

  await byTestId(page, 'sim-reset').click();
  expect(await sim(page)).toBeNull();
  expect(await design(page)).toEqual(before);
  expect(await page.evaluate(() => window.__bridgeTest!.getCamera())).toEqual(camera);
  await expect(byTestId(page, 'tool-build')).toBeEnabled();
});
