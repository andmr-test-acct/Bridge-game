// M14b acceptance, the vehicles in the browser (AC-M14-10 and 11): each vehicle drawn as its type on its reported wheels, numbered in a
// convoy, in every look, and always behind the web members.
//
// Contract (tests/support/hook-m14b.ts; docs/acceptance/M14-visual-polish.md, M14b Conventions):
//   window.__bridgeTest.getDrawnVehicles(): DrawnVehicle[] for the last frame drawn on the main canvas; getDrawOrder() (M13d) lists
//   `vehicles` between `road-members` and `web-members`. Uses the fake clock (useTestBuild).
// Where the criteria and the hook differ: AC-M14-10 says the test-mode contacts match `getSim().vehicles[i].wheels`, but getSim()'s
// vehicles are names today and the criteria say it is unchanged. The test compares the paused frame with the replay's wheels on the same
// frame (the replay is the run, frame for frame; its vehicles carry wheels), converted with the camera read at the pause.
// Depends on M13d for getDrawOrder() (AC-M13-11) and for the analysis colour modes' layout; the fixed look/alpha/outline do not.
import { expect, test, type Page } from '@playwright/test';
import { Camera } from '../../../src/render/camera';
import { byTestId, useTestBuild } from '../../support/game';
import { drawOrder, LAPTOP } from '../../support/hook-m13';
import { replay as replayOf } from '../../support/hook-m07';
import { drawnVehicles, INK, type DrawnVehicle } from '../../support/hook-m14b';
import { bundledLevelJson } from '../../support/level-by-id';
import { runTest, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { pageCamera, pass, pauseRun, runUntilFrame } from '../../support/m14b-browser';
import { openReplay, pauseReplay, seek } from '../../support/replay';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { loadLevel } from '../../../src/core/level-schema';
import { fastForwardUntil } from '../../support/clock';

const build = useTestBuild();
const levelOf = (id: string) => loadLevel(bundledLevelJson(id));
const analysisOf = (page: Page) => page.evaluate(() => window.__bridgeTest!.getAnalysis());
const simOf = (page: Page) => page.evaluate(() => window.__bridgeTest!.getSim());
const len = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Each wheel of `dv` is the camera's screen point of one reported wheel (within 0.5 px), in some order. */
function expectContacts(dv: DrawnVehicle, reported: { x: number; y: number }[], cam: Camera, where: string): void {
  expect(dv.wheels.length, `${where}: wheel count`).toBe(reported.length);
  for (const [k, w] of reported.entries()) {
    const s = cam.worldToScreen(w);
    expect(dv.wheels.some((q) => len(q.contact, s) <= 0.5), `${where}: wheel ${k} contact ${JSON.stringify(s)} in ${JSON.stringify(dv.wheels.map((q) => q.contact))}`).toBe(true);
  }
}
function expectBox(dv: DrawnVehicle, lengthM: number, heightM: number, zoom: number, where: string): void {
  const [rb, fb, , rt] = dv.box;
  expect(Math.abs(len(rb, fb) - lengthM * zoom), `${where}: ${lengthM} m long`).toBeLessThanOrEqual(1);
  expect(Math.abs(len(rb, rt) - heightM * zoom), `${where}: ${heightM} m tall`).toBeLessThanOrEqual(1);
}

// ---- AC-M14-10 ----

test('AC-M14-10: Last crossing’s reference, paused after about 1 s: two trucks numbered 1 and 2 in the test look, on the physics’ wheels, 5.75 m × 2.6 m; Force Analysis draws the four-axle load as two trucks', async ({ page }) => {
  test.setTimeout(90_000);
  await openAt(page, build.url(), LAPTOP, 'last-crossing');
  await useDesign(page, bundledLevelJson('last-crossing').reference);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, 60);
  const frame = await pauseRun(page);
  await pass(page, 100); // a frame is drawn while paused
  const cam = await pageCamera(page);
  const zoom = (await page.evaluate(() => window.__bridgeTest!.getCamera())).zoom;
  const drawn = await drawnVehicles(page);
  expect(drawn.length, 'two vehicles').toBe(2);
  expect(drawn.map((d) => [d.index, d.type, d.number, d.look])).toEqual([[0, 'truck', 1, 'test'], [1, 'truck', 2, 'test']]);
  for (const d of drawn) expectBox(d, 5.75, 2.6, zoom, `truck ${d.number}`);

  // The reported wheels on that frame: the replay's frame `frame` is the run's (AC-M7-12), read after the run ends.
  await byTestId(page, 'sim-play').click(); // resume
  await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible());
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await openReplay(page);
  await pauseReplay(page);
  const r = await seek(page, frame);
  expect(r.frame, 'the replay is on the paused frame').toBe(frame);
  expect(r.vehicles.length).toBe(2);
  for (const [i, v] of r.vehicles.entries()) expectContacts(drawn[i], v.wheels, cam, `truck ${i + 1} at frame ${frame}`);
  await byTestId(page, 'replay-build').click();

  // Force Analysis, Vehicle at position: one four-axle static load, drawn as two trucks.
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await expect.poll(async () => (await analysisOf(page)).vehicle?.wheels.length, { message: 'a four-wheel static vehicle' }).toBe(4);
  const fa = (await analysisOf(page)).vehicle!;
  const faCam = await pageCamera(page);
  await expect.poll(async () => (await drawnVehicles(page)).length, { message: 'two trucks drawn in Force Analysis' }).toBe(2);
  const dfa = await drawnVehicles(page);
  expect(dfa.map((d) => [d.type, d.number, d.look])).toEqual([['truck', 1, 'fa'], ['truck', 2, 'fa']]);
  expectContacts(dfa[0], fa.wheels.slice(0, 2), faCam, 'Truck 1 (the first two wheels)');
  expectContacts(dfa[1], fa.wheels.slice(2, 4), faCam, 'Truck 2 (the next two)');
});

test('AC-M14-10: Soft ground’s wrong attempt, replay frame 144: the truck’s tilt is the angle between its replay wheels (within 0.01 rad) and its box runs along it', async ({ page }) => {
  test.setTimeout(90_000);
  await openAt(page, build.url(), LAPTOP, 'soft-ground');
  await useDesign(page, wrongDesign(levelOf('soft-ground'), wrongAttempt('soft-ground')));
  const res = await runTest(page);
  expect(res.passed, 'fixture check: the wrong attempt fails').toBe(false);
  await openReplay(page);
  await pauseReplay(page);
  const r = await seek(page, 144);
  expect(r.frame).toBe(144);
  expect(r.vehicles[0].state, 'fixture check: the truck is falling (probed)').toBe('falling');
  await expect.poll(async () => (await drawnVehicles(page)).some((d) => d.look === 'test'), { message: 'the real vehicle is drawn' }).toBe(true);
  const cam = await pageCamera(page);
  const zoom = (await page.evaluate(() => window.__bridgeTest!.getCamera())).zoom;
  const dv = (await drawnVehicles(page)).find((d) => d.look === 'test')!;
  const [rear, front] = [...r.vehicles[0].wheels].sort((a, b) => a.x - b.x).map((w) => cam.worldToScreen(w)) as [{ x: number; y: number }, { x: number; y: number }];
  const angle = Math.atan2(front.y - rear.y, front.x - rear.x);
  expect(Math.abs(dv.tilt - angle), `tilt ${dv.tilt} against ${angle}`).toBeLessThanOrEqual(0.01);
  expect(Math.abs(Math.abs(angle) * (180 / Math.PI) - 17), 'fixture check: about 17 degrees (probed)').toBeLessThanOrEqual(2);
  const [rb, fb] = dv.box;
  expect(Math.abs(Math.atan2(fb.y - rb.y, fb.x - rb.x) - angle), 'the box’s bottom edge runs along it').toBeLessThanOrEqual(0.01);
  expectContacts(dv, r.vehicles[0].wheels, cam, 'the falling truck');
  expectBox(dv, 5.75, 2.6, zoom, 'the falling truck');
});

// ---- AC-M14-11 ----

test('AC-M14-11: on Heavy river, a test paused mid-span draws the vehicle in the test look (alpha 1, solid ink outline) between the road and the web members; Force Analysis draws it at 0.4, and the worst case as a dashed ghost', async ({ page }) => {
  test.setTimeout(90_000);
  await openAt(page, build.url(), LAPTOP, 'heavy-river');
  await useDesign(page, bundledLevelJson('heavy-river').reference);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, 200);
  await pauseRun(page);
  await pass(page, 100);
  const sim = (await simOf(page))!;
  expect(sim.running && sim.paused, 'paused mid-run').toBe(true);
  const [v] = await drawnVehicles(page);
  expect([v.type, v.look, v.alpha], 'heavy truck, test look, opaque').toEqual(['heavy-truck', 'test', 1]);
  expect(v.outline, 'a solid ink outline 2.5 px wide').toEqual({ colour: INK, width: 2.5, dash: [] });
  const order = await drawOrder(page);
  const [a, b, c] = ['road-members', 'vehicles', 'web-members'].map((n) => order.indexOf(n));
  expect([a >= 0, a < b, b < c], `the order ${JSON.stringify(order)}`).toEqual([true, true, true]);
  expect(order.indexOf('terrain'), 'and the structure is above the terrain').toBeLessThan(a);

  await byTestId(page, 'sim-reset').click();
  await expect.poll(async () => await simOf(page), { message: 'back in Build' }).toBeNull();
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await expect.poll(async () => (await drawnVehicles(page))[0]?.look, { message: 'Vehicle at position' }).toBe('fa');
  const fa = (await drawnVehicles(page))[0];
  expect([fa.alpha, fa.outline]).toEqual([0.4, { colour: INK, width: 2.5, dash: [] }]);
  const faOrder = await drawOrder(page);
  expect(faOrder.indexOf('road-members') < faOrder.indexOf('vehicles') && faOrder.indexOf('vehicles') < faOrder.indexOf('web-members'), 'the same order in Force Analysis').toBe(true);

  await page.selectOption('[data-testid="load-case"]', 'envelope');
  await expect.poll(async () => (await drawnVehicles(page))[0]?.look, { message: 'Worst case' }).toBe('ghost');
  const worst = (await drawnVehicles(page))[0];
  expect([worst.alpha, worst.outline], 'a dashed ghost at 40%').toEqual([0.4, { colour: INK, width: 2, dash: [5, 4] }]);
});

test('AC-M14-11: on Heavy river’s wrong attempt in the replay the real vehicle is test and each failure ghost is a dashed ghost, in the same order as Test mode', async ({ page }) => {
  test.setTimeout(90_000);
  await openAt(page, build.url(), LAPTOP, 'heavy-river');
  await useDesign(page, wrongDesign(levelOf('heavy-river'), wrongAttempt('heavy-river')));
  const res = await runTest(page);
  expect(res.passed, 'fixture check: the wrong attempt fails').toBe(false);
  const rep = await openReplay(page);
  expect(rep.highlight?.ghost.length, 'fixture check: the replay opens at the moment of failure with one ghost').toBe(1);
  await pauseReplay(page);
  await expect.poll(async () => (await drawnVehicles(page)).length, { message: 'the vehicle and its ghost are drawn' }).toBe(2);
  const all = await drawnVehicles(page);
  const real = all.filter((d) => d.look === 'test');
  const ghosts = all.filter((d) => d.look === 'ghost');
  expect([real.length, ghosts.length]).toEqual([1, 1]);
  expect([real[0].alpha, real[0].outline]).toEqual([1, { colour: INK, width: 2.5, dash: [] }]);
  expect([ghosts[0].alpha, ghosts[0].outline]).toEqual([0.4, { colour: INK, width: 2, dash: [5, 4] }]);
  const order = await drawOrder(page);
  expect(order.indexOf('road-members') < order.indexOf('vehicles') && order.indexOf('vehicles') < order.indexOf('web-members'), `the order in the replay ${JSON.stringify(order)}`).toBe(true);
  const after = await seek(page, Math.min(rep.frameCount - 1, rep.frame + 30));
  expect(after.frame).toBeGreaterThan(rep.frame);
  expect((await replayOf(page))!.highlight?.ghost.length, 'the ghosts stay on later frames').toBe(1);
  expect((await drawnVehicles(page)).filter((d) => d.look === 'ghost').length).toBe(1);
});
