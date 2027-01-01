import { expect, test, type Page } from '@playwright/test';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import type { VehicleId } from '../../../src/core/vehicles';
import { Camera } from '../../../src/render/camera';
import { VEHICLE_LOOKS } from '../../../src/render/vehicle-looks';
import { fastForwardUntil } from '../../support/clock';
import { openFreeBuild } from '../../support/free-build';
import { loadFixture, openLevel, useTestBuild } from '../../support/game';
import { revealTo } from '../../support/help';
import { compare } from '../../support/hook-m09';
import { drawOrder, labelsM13, layout } from '../../support/hook-m13';
import { drawnVehicles, type DrawnVehicle } from '../../support/hook-m14b';
import { openApp, useDesign } from '../../support/loop';
import { pageCamera, pauseRun, runUntilFrame } from '../../support/m14b-browser';
import { openReplay, pauseReplay, seek } from '../../support/replay';
import { inView, pick, truck } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1, viewport: { width: 1024, height: 768 }, hasTouch: true });
test.describe.configure({ timeout: 30000 });
const sturdy = () => loadFixture('sandbox/monster-sturdy.json');
async function setup(page: Page, bridge = sturdy()) {
  await openApp(page, build.url());
  await openFreeBuild(page);
  await useDesign(page, bridge);
  await pick(page);
}
type Point = { x: number; y: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
function check(v: DrawnVehicle, look: DrawnVehicle['look'], wheels: Point[], camera: Camera) {
  expect(v, look + ' drawing reported by getDrawnVehicles').toBeDefined();
  expect(v).toMatchObject({ type: truck, look, body: '#72ffb6', pattern: { kind: 'bolt', colour: '#f6ffcc' }, outline: { colour: '#1e1b2e' } });
  const spec = VEHICLE_LOOKS[truck as VehicleId];
  expect(wheels).toHaveLength(2);
  expect(v.wheels).toHaveLength(2);
  const [front, rear] = wheels.map(w => camera.worldToScreen(w));
  const angle = Math.atan2(front.y - rear.y, front.x - rear.x);
  expect(Math.abs(v.tilt - angle)).toBeLessThan(0.01);
  const [a, b, c] = v.box;
  expect(distance(a, b) / camera.zoom).toBeCloseTo(spec.lengthM, 2);
  expect(distance(b, c) / camera.zoom).toBeCloseTo(spec.heightM, 2);
  expect(distance(front, b) / camera.zoom).toBeCloseTo(spec.frontOverhangM, 2);
  expect(Math.atan2(b.y - a.y, b.x - a.x)).toBeCloseTo(angle, 2);
  for (const [i, p] of [front, rear].entries()) {
    const w = v.wheels[i];
    expect(distance(p, w.contact)).toBeLessThanOrEqual(0.5);
    expect(w.radius / camera.zoom).toBeCloseTo(spec.wheelRadiusM, 2);
    expect(distance(p, w.centre)).toBeCloseTo(w.radius, 2);
    expect(Math.atan2(w.centre.x - p.x, p.y - w.centre.y)).toBeCloseTo(angle, 2);
  }
}

// M36 revision (AC-S8-04, 2027-01-01): every vehicle gets the car's view, so a longer one's rear may be off screen to the
// left while it drives in. A fallen truck is wholly in view.
async function framed(page: Page, fallen = false) {
  const { x, y, width, height } = (await layout(page)).freeRect;
  const visible = await drawnVehicles(page);
  expect(visible.length).toBeGreaterThan(0);
  for (const v of visible) {
    expect(v.type).toBe(truck);
    inView(v, fallen ? x : -Infinity, y, x + width, y + height); // M36 revision
    const xs = v.box.map(p => p.x);
    for (const { box } of await labelsM13(page)) {
      if (box.x + box.width < Math.min(...xs) || box.x > Math.max(...xs)) continue;
      expect(box.y).toBeGreaterThanOrEqual(y - 0.5);
      expect(box.y + box.height).toBeLessThanOrEqual(y + height + 0.5);
    }
  }
}

test('AC-S8-04: 1024 × 768 frames Test, replay and the fallen truck in the gap', async ({ page }) => {
  await setup(page, loadFixture('sandbox/monster-just-enough.json'));
  await page.getByTestId('test-start').click();
  await runUntilFrame(page, 50);
  await framed(page);
  await fastForwardUntil(page, () => page.getByTestId('result-panel').isVisible());
  const replay = await openReplay(page);
  await pauseReplay(page);
  for (const k of [replay.resultFrame, 60, 0]) {
    const frame = await seek(page, k);
    if (k === replay.resultFrame) expect(frame.vehicles[0].state).toBe('falling');
    await framed(page, k === replay.resultFrame); // M36 revision
  }
});

test('AC-S8-05: Test draws the truck behind web members on the recorded wheels, with a failure ghost in replay', async ({ page }) => {
  await setup(page, loadFixture('sandbox/monster-just-enough.json'));
  await page.getByTestId('test-start').click();
  await runUntilFrame(page, 45);
  const k = await pauseRun(page);
  const [live] = await drawnVehicles(page);
  const camera = await pageCamera(page);
  const order = await drawOrder(page);
  const indices = ['road-members', 'vehicles', 'web-members'].map(id => order.indexOf(id));
  expect(indices[0]).toBeGreaterThanOrEqual(0);
  expect(indices[1]).toBeGreaterThan(indices[0]);
  expect(indices[2]).toBeGreaterThan(indices[1]);
  await page.getByTestId('sim-play').click();
  await fastForwardUntil(page, () => page.getByTestId('result-panel').isVisible());
  const replay = await openReplay(page);
  await pauseReplay(page);
  expect(replay.highlight?.ghost).toHaveLength(1);
  const ghost = (await drawnVehicles(page)).find(v => v.look === 'ghost');
  check(ghost!, 'ghost', replay.highlight!.ghost[0].wheels, await pageCamera(page));
  const frame = await seek(page, k);
  check(live, 'test', frame.vehicles[0].wheels, camera);
});

test('AC-S8-05: Force Analysis places the truck on the two load points 3.5 m apart', async ({ page }) => {
  await setup(page);
  await page.getByTestId('analysis-toggle').click();
  await page.getByTestId('load-case').selectOption('vehicle');
  const load = await page.evaluate(() => window.__bridgeTest!.getAnalysis().vehicle);
  expect(load?.id).toBe(truck);
  expect(load!.wheels[0].x - load!.wheels[1].x).toBeCloseTo(3.5, 3);
  check((await drawnVehicles(page))[0], 'fa', load!.wheels, await pageCamera(page));
});

test('AC-S8-05: compare reports the truck on the player pane’s load points', async ({ page }) => {
  // The normal sandbox has no guide. Give the sandbox site its own custom guide to exercise Compare.
  await openLevel(page, build.url(), { ...DEFAULT_LEVEL, id: 's8-compare', reference: sturdy(),
    hints: { text: ['Check the road.', 'Check the posts.'], partial: ['M1'] }, why: 'The posts connect the two chords.' });
  await useDesign(page, sturdy());
  await pick(page);
  await revealTo(page, 4);
  await page.getByTestId('why-compare').click();
  await page.getByTestId('load-case').selectOption('vehicle');
  const mine = (await compare(page))!.panes.find(p => p.side === 'mine')!;
  expect(mine.vehicle?.wheels).toHaveLength(2);
  const camera = new Camera({ ...mine.camera, viewport: { width: mine.rect.width, height: mine.rect.height } });
  // The hook must include the player pane in pane-local CSS pixels while Compare is open.
  const vehicle = (await drawnVehicles(page)).find(v => v.look === 'compare');
  check(vehicle!, 'compare', mine.vehicle!.wheels, camera);
});
