// M18b2 play-test changes (AC-M18-58 to 60, 2026-12-23, the user's play-test), on screen: the closer opening view, the land under the
// whole train, and the couplings. Pixels are read from the scene canvas; the fake clock drives the run.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { nextFrame, pixelAt } from '../../support/help';
import { LAPTOP } from '../../support/hook-m13';
import { drawnVehicles } from '../../support/hook-m14b';
import { useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { pageCamera, pass, pauseRun, runUntilFrame } from '../../support/m14b-browser';
import { IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const reference = () => loadFixture<{ reference: unknown }>('m18/railway-truss-draft.json').reference;
const screenOf = async (page: Page, x: number, y: number) => (await pageCamera(page)).worldToScreen({ x, y });
/** The colour of the scene canvas at a world point, which must be on it. */
async function colourAt(page: Page, x: number, y: number) {
  const p = await screenOf(page, x, y);
  const size = page.viewportSize()!;
  expect(p.x >= 0 && p.x < size.width && p.y >= 0 && p.y < size.height, `(${x}, ${y}) is on the canvas, at ${Math.round(p.x)}, ${Math.round(p.y)}`).toBe(true);
  return pixelAt(page, p);
}
const differ = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
async function openTruss(page: Page, size: { width: number; height: number }) {
  await openAt(page, build.url(), size, 'railway-truss');
  await useDesign(page, reference());
  await pass(page, 400);
  await nextFrame(page);
}

test('AC-M18-58: at 1024 × 768 the Railway truss opens at 18 px a metre or more (it was 13), with the locomotive’s start and the build area in view', async ({ page }) => {
  await openTruss(page, IPAD_LANDSCAPE);
  expect((await pageCamera(page)).zoom).toBeGreaterThanOrEqual(18);
  for (const [x, y] of [[-9, 0], [-1, 5], [25, -4]]) {
    const p = await screenOf(page, x, y);
    expect(p.x, `x of (${x}, ${y})`).toBeGreaterThanOrEqual(0);
    expect(p.x).toBeLessThanOrEqual(1024);
  }
});

test('AC-M18-59: the land goes on under the wagons as the train arrives and under the train after the finish', async ({ page }) => {
  test.setTimeout(120_000);
  await openTruss(page, LAPTOP);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, 30);
  await pauseRun(page);
  await pass(page, 400);
  expect(differ(await colourAt(page, -8, -0.8), await colourAt(page, -3, -0.8)), 'left of the old edge at -6').toBeLessThanOrEqual(30);
  await byTestId(page, 'sim-play').click();
  await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible());
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  // Zoomed out past the old edge, as a player can be after a pinch or a scroll.
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 30, y: 0 }, zoom: 30 }));
  await pass(page, 600);
  await nextFrame(page);
  expect(differ(await colourAt(page, 34, -0.8), await colourAt(page, 27, -0.8)), 'right of the old edge at 30').toBeLessThanOrEqual(30);
});

test('AC-M18-60: a coupling joins each carriage to the next', async ({ page }) => {
  test.setTimeout(90_000);
  await openTruss(page, IPAD_LANDSCAPE);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, 30);
  await pauseRun(page);
  await pass(page, 400);
  const zoom = (await pageCamera(page)).zoom;
  const drawn = await drawnVehicles(page);
  expect(drawn).toHaveLength(3);
  for (const k of [0, 1]) {
    // Half way between the rear of the carriage ahead and the front of the one behind, 0.85 m above the track.
    const a = drawn[k].box[0];
    const b = drawn[k + 1].box[1];
    const p = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 0.85 * zoom };
    expect(p.x >= 0, `gap ${k + 1} is on the canvas`).toBe(true);
    const rgb = await pixelAt(page, p);
    expect(Math.max(...rgb), `gap ${k + 1}: a dark coupling, got ${rgb.join(',')}`).toBeLessThan(90);
  }
});
