// M13 acceptance: the vehicle is drawn behind the web members (AC-M13-11), a shorter wait for the result (AC-M13-12,
// in the browser), and the scene shows the moment of failure behind the result panel (AC-M13-13).
//
// Contract (docs/acceptance/M13-usability.md, Test hook; decisions 1 and 3): getDrawOrder() lists the layers of the last
// frame; in Build (Force Analysis's vehicle), Test mode, the replay and the scene behind the result panel,
// 'road-members' comes before 'vehicles', which comes before 'web-members'. After the result the scene plays on for
// 1 s after a win and 2 s after a loss, then the run stops and the result panel appears: getSim().frame is
// resultFrame + 60 or + 120, and the replay's frameCount resultFrame + 61 or + 121. getResultScene() is then
// { kind: 'failure', frame: b − 1, highlight } after a failure mark at frame b (M7's highlight: the member, its joints,
// the vehicles' ghosts), { kind: 'left-road', frame: round(leftRoad.time × 60) } after a vehicle left the road with
// nothing broken, else { kind: 'end', frame: the run's last frame }; shown within 0.5 s on the starter levels, and the
// same again on leaving the replay. The camera doesn't move, except up by the least amount to keep the failed member
// out from under the bottom band.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { replay, simM7 } from '../../support/hook-m07';
import { resultM9 } from '../../support/hook-m09';
import { contains, drawOrder, layout, resultScene } from '../../support/hook-m13';
import { failFixture, openFixture } from '../../support/explain';
import { bundledLevelJson, startLevelById } from '../../support/level-by-id';
import { openApp, runTest, useDesign } from '../../support/loop';
import { openReplay, pauseReplay, seek } from '../../support/replay';

const build = useTestBuild();
const EMPTY = { schemaVersion: 1, joints: [], members: [] };

function expectBehindWeb(order: string[], where: string) {
  const [r, v, w] = ['road-members', 'vehicles', 'web-members'].map((x) => order.indexOf(x));
  expect(v, `${where}: vehicles are drawn (${order.join(', ')})`).toBeGreaterThanOrEqual(0);
  expect(r, `${where}: road members before vehicles`).toBeLessThan(v);
  expect(w, `${where}: web members after vehicles`).toBeGreaterThan(v);
}
const nextFrame = (page: Page) => page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

// ---- AC-M13-11 ----

test('AC-M13-11: road members, then vehicles, then web members: in Build with Force Analysis’s vehicle, in Test mode, in the replay and behind the result panel', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await nextFrame(page);
  expectBehindWeb(await drawOrder(page), 'Build, Force Analysis on Vehicle at position');
  await byTestId(page, 'analysis-toggle').click();

  await byTestId(page, 'test-start').click();
  await expect.poll(() => simM7(page).then((s) => (s?.frame ?? 0) > 30)).toBe(true);
  await page.keyboard.press('p');
  await nextFrame(page);
  expectBehindWeb(await drawOrder(page), 'Test mode');
  await page.keyboard.press('p');
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await nextFrame(page);
  expectBehindWeb(await drawOrder(page), 'behind the result panel');
  await openReplay(page);
  await pauseReplay(page);
  await seek(page, 60);
  await nextFrame(page);
  expectBehindWeb(await drawOrder(page), 'the replay');
});

test('AC-M13-11: the replay’s ghost vehicles are drawn behind the web members too', async ({ page }) => {
  await failFixture(page, build.url(), 'long-wood-strut');
  await openReplay(page);
  const r = (await replay(page))!;
  expect(r.highlight?.ghost.length, 'fixture check: ghosts at the failure').toBeGreaterThan(0);
  await nextFrame(page);
  expectBehindWeb(await drawOrder(page), 'the replay with its ghosts');
});

// ---- AC-M13-12 ----

test('AC-M13-12: after a win the run stops 60 frames after the result; the replay has resultFrame + 61 frames', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  expect((await runTest(page)).passed, 'fixture check: a pass').toBe(true);
  const sim = (await simM7(page))!;
  const opened = await openReplay(page);
  expect(sim.ended).toBe(true);
  expect(sim.frame).toBe(opened.resultFrame + 60);
  expect(opened.frameCount).toBe(opened.resultFrame + 61);
});

test('AC-M13-12: after a loss the run stops 120 frames after the result; the replay has resultFrame + 121 frames', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, EMPTY);
  expect((await runTest(page)).passed).toBe(false);
  const sim = (await simM7(page))!;
  const opened = await openReplay(page);
  expect(sim.frame).toBe(opened.resultFrame + 120);
  expect(opened.frameCount).toBe(opened.resultFrame + 121);
});

// ---- AC-M13-13 ----

test('AC-M13-13: after a failure the scene shows the moment of failure, frame b − 1, with M7’s highlight; the same again after the replay', async ({ page }) => {
  await openFixture(page, build.url(), 'long-wood-strut');
  const camBefore = await page.evaluate(() => window.__bridgeTest!.getCamera());
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => resultScene(page).then((s) => s?.kind), { timeout: 500, message: 'within 0.5 s on a starter level' }).toBe('failure');
  const scene = (await resultScene(page))!;
  const opened = await openReplay(page);
  const b = opened.marks.find((m) => m.kind === 'failure')!.frame;
  expect(scene.frame).toBe(b - 1);
  expect(scene.highlight).toMatchObject({ member: 'M14', anchor: null });
  expect(scene.highlight).toEqual(opened.highlight);
  await pauseReplay(page);
  await seek(page, 10);
  await byTestId(page, 'replay-close').click();
  expect(await resultScene(page), 'leaving the replay shows the same frame').toEqual(scene);

  // The camera doesn't move (or only up), and the failed member is inside the free rectangle.
  const cam = await page.evaluate(() => window.__bridgeTest!.getCamera());
  expect(cam.zoom).toBeCloseTo(camBefore.zoom, 9);
  expect(cam.center.x).toBeCloseTo(camBefore.center.x, 9);
  expect(cam.center.y).toBeLessThanOrEqual(camBefore.center.y + 1e-9);
  const l = await layout(page);
  const d = await page.evaluate(() => window.__bridgeTest!.getDesign());
  const m = d.members.find((q) => q.id === 'M14')!;
  for (const id of [m.a, m.b]) {
    const j = d.joints.find((q) => q.id === id)!;
    const p = await page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), j);
    expect(contains(l.freeRect, { x: p.x, y: p.y, width: 0, height: 0 }, 1), `${id} of M14 inside the free rectangle, not under the band`).toBe(true);
  }
});

test('AC-M13-13: after a vehicle left the road with nothing broken, the frame it left; after a win, the run’s last frame', async ({ page }) => {
  test.setTimeout(90_000);
  await failFixture(page, build.url(), 'deck-gap');
  const r = (await resultM9(page))!;
  expect([r.failure, r.leftRoad !== null], 'fixture check: left the road, nothing broke').toEqual([null, true]);
  await expect.poll(() => resultScene(page).then((s) => s?.kind), { timeout: 500 }).toBe('left-road');
  expect((await resultScene(page))!.frame).toBe(Math.round(r.leftRoad!.time * 60));

  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  await runTest(page);
  await expect.poll(() => resultScene(page).then((s) => s?.kind), { timeout: 500 }).toBe('end');
  const opened = await openReplay(page);
  await byTestId(page, 'replay-close').click();
  expect((await resultScene(page))!.frame).toBe(opened.frameCount - 1);
});
