import { openFreeBuild } from '../../support/free-build';
// M18b2 acceptance: the train's look (AC-M18-24): three carriages in Test mode, the replay and Force Analysis, and in the sandbox by touch.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-24, "M18b2" Conventions; tests/support/hook-m14b.ts for getDrawnVehicles):
//   getDrawnVehicles() reports types locomotive, wagon, wagon and numbers null, 1, 2 (the wagons' roundels, counted from the
//   locomotive); body #446655; about 9 m long (a target, "check in play-test": asserted 8.5 to 9.5 m). In Force Analysis (Vehicle at
//   position) the 12 wheel points are drawn as the three carriages, 4 each. The sandbox picker ([data-testid="vehicle-picker"])
//   offers "train". tests/fixtures/m18/sandbox-train-bridge.json is a steel bridge on the sandbox's 12 m gap that carries it
//   (probed 2026-12-23 with the two vehicles: $11,691, static 30%, crosses in 14.7 s).
import { expect, test, type Page } from '@playwright/test';
import type { Camera } from '../../../src/render/camera';
import { deltaE2000, MATERIAL_LOOKS } from '../../../src/render/looks';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, design, loadFixture, useTestBuild } from '../../support/game';
import { LAPTOP } from '../../support/hook-m13';
import { drawnVehicles, type DrawnVehicle } from '../../support/hook-m14b';
import { openApp, result, screen, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { pageCamera, pass, pauseRun, runUntilFrame } from '../../support/m14b-browser';
import { openReplay, pauseReplay, seek } from '../../support/replay';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const BODY = '#446655';
const referenceJson = () => loadFixture<{ reference: unknown }>('m18/railway-truss-draft.json').reference;
/** The hook's vehicle type, widened: the new names aren't in VehicleType until the build widens it. */
const kinds = (ds: DrawnVehicle[]) => ds.map((d) => [d.type as string, d.number as number | null, d.look]);
const carriages = (look: string) => [['locomotive', null, look], ['wagon', 1, look], ['wagon', 2, look]];
const len = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

function expectContacts(dv: DrawnVehicle, reported: { x: number; y: number }[], cam: Camera, where: string): void {
  expect(dv.wheels.length, `${where}: wheel count`).toBe(reported.length);
  for (const [k, w] of reported.entries()) {
    const s = cam.worldToScreen(w);
    expect(dv.wheels.some((q) => len(q.contact, s) <= 0.5), `${where}: wheel ${k}`).toBe(true);
  }
}
async function openTruss(page: Page) {
  await openAt(page, build.url(), LAPTOP, 'railway-truss');
  await useDesign(page, referenceJson());
}

test('AC-M18-24: a test on the Railway truss draws a locomotive and two wagons (numbers 1 and 2), slate green, about 9 m long, on the physics’ wheels; the replay agrees', async ({ page }) => {
  test.setTimeout(120_000);
  await openTruss(page);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, 300);
  const frame = await pauseRun(page);
  await pass(page, 100);
  const cam = await pageCamera(page);
  const zoom = (await page.evaluate(() => window.__bridgeTest!.getCamera())).zoom;
  const drawn = await drawnVehicles(page);
  expect(kinds(drawn)).toEqual(carriages('test'));
  for (const d of drawn) {
    expect(d.body, `${d.type}'s body`).toBe(BODY);
    const metres = len(d.box[0], d.box[1]) / zoom;
    expect(metres, `${d.type}'s length (target about 9 m)`).toBeGreaterThanOrEqual(8.5);
    expect(metres).toBeLessThanOrEqual(9.5);
    expect(d.wheels).toHaveLength(4);
  }
  await byTestId(page, 'sim-play').click();
  await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible());
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  expect((await result(page))!.passed, 'the reference passes').toBe(true);
  await openReplay(page);
  await pauseReplay(page);
  const r = await seek(page, frame);
  expect(r.frame).toBe(frame);
  expect(r.vehicles).toHaveLength(3);
  await pass(page, 100);
  const replayed = await drawnVehicles(page);
  expect(replayed.filter((d) => d.look === 'test').map((d) => d.type as string)).toEqual(['locomotive', 'wagon', 'wagon']);
  for (const [i, v] of r.vehicles.entries()) expectContacts(drawn[i], v.wheels, cam, `carriage ${i} at frame ${frame}`);
});

test('AC-M18-24: Force Analysis, Vehicle at position: the train’s 12 wheel points are drawn as the three carriages, 4 each', async ({ page }) => {
  test.setTimeout(90_000);
  await openTruss(page);
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await expect.poll(async () => (await page.evaluate(() => window.__bridgeTest!.getAnalysis())).vehicle?.wheels.length, { message: 'a 12-wheel static train' }).toBe(12);
  const fa = (await page.evaluate(() => window.__bridgeTest!.getAnalysis())).vehicle!;
  await expect.poll(async () => (await drawnVehicles(page)).length, { message: 'three carriages drawn' }).toBe(3);
  const cam = await pageCamera(page);
  const drawn = await drawnVehicles(page);
  expect(kinds(drawn)).toEqual(carriages('fa'));
  for (const k of [0, 1, 2]) expectContacts(drawn[k], fa.wheels.slice(4 * k, 4 * k + 4), cam, `carriage ${k}`);
});

test('AC-M18-24: rule C4: the carriages’ body is at least ΔE2000 15 from every material’s colour (passes once the looks exist)', async ({ page }) => {
  await openTruss(page);
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await expect.poll(async () => (await drawnVehicles(page)).length).toBe(3);
  const bodies = (await drawnVehicles(page)).map((d) => d.body);
  expect(bodies).toEqual([BODY, BODY, BODY]);
  for (const [material, look] of Object.entries(MATERIAL_LOOKS)) expect(deltaE2000(BODY, look.fill), material).toBeGreaterThanOrEqual(15);
});

test.describe('by touch', () => {
  test.use(IPAD);

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test('AC-M18-24: in the sandbox at 1024 × 768 the picker offers "Train (28.0 t)" last, and the train crosses a sandbox bridge', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(IPAD_LANDSCAPE);
    await openApp(page, build.url());
    await openFreeBuild(page, 'tap');
    await expect.poll(() => screen(page)).toBe('build');
    await useDesign(page, loadFixture('m18/sandbox-train-bridge.json'));
    expect((await design(page)).members.length, 'fixture check: the bridge loaded').toBeGreaterThan(30);
    const picker = byTestId(page, 'vehicle-picker');
    await expect(picker).toBeVisible();
    expect((await picker.locator('option').allTextContents()).at(-1)).toBe('Train (28.0 t)');
    const box = (await picker.boundingBox())!;
    expect(box.height, 'touchable').toBeGreaterThanOrEqual(44);
    await picker.selectOption('train');
    await byTestId(page, 'test-start').tap();
    expect(await page.evaluate(() => window.__bridgeTest!.getSim()!.vehicles)).toEqual(['locomotive', 'wagon', 'wagon']);
    await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible());
    await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
    expect((await result(page))!.passed, 'it crosses').toBe(true);
  });
});
