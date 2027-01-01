// M36: one view for every vehicle (B-022).
//
// Contract: nothing new. Existing test ids (`vehicle-picker`, `fit-view` through tests/support/grid.ts, `test-start`,
// `result-panel`, `result-replay`, `replay-close`, `result-back`, `destroy-edit`, `destroy-done-edit`, `destroy-restore`)
// and hook methods (getCamera, getLayout, screenToWorld, loadLevel). Where you pick the vehicle (Create, Destroy it,
// Discover: `menu-discover`, `discover-splash-close`, `discover-card`, `levels-button`), the camera is the one Car gets. Levels with a fixed vehicle keep today's scene of interest.
import { expect, test, type Page } from '@playwright/test';
import { combinedVehicle, VEHICLES, wheelbase, type VehicleId } from '../../../src/core/vehicles';
import { loadLevel } from '../../../src/core/level-schema';
import { sceneOfInterest } from '../../../src/render/scene-of-interest';
import { fastForwardUntil } from '../../support/clock';
import { openFreeBuild } from '../../support/free-build';
import { loadFixture, useTestBuild } from '../../support/game';
import { fitView } from '../../support/grid';
import { layout } from '../../support/hook-m13';
import { drawnVehicles } from '../../support/hook-m14b';
import { bundledLevelJson } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { openReplay, pauseReplay } from '../../support/replay';
import { worldFiles } from '../../support/world-ids';
import { d, open, press } from '../s04/room';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.describe.configure({ timeout: 60_000 });

const CHOICES = ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy', 'train'];
const VIEWS = [
  { name: '1024 × 768 touch', viewport: { width: 1024, height: 768 }, hasTouch: true },
  { name: '1366 × 768', viewport: { width: 1366, height: 768 }, hasTouch: false },
];
type Cam = { center: { x: number; y: number }; zoom: number };

const camera = async (page: Page): Promise<Cam> => {
  await page.clock.runFor(100); // any re-framing has been drawn
  return page.evaluate(() => window.__bridgeTest!.getCamera());
};
const fitted = async (page: Page) => {
  await fitView(page);
  return camera(page);
};
function same(actual: Cam, expected: Cam, what: string) {
  expect.soft(actual.zoom, `${what}: zoom`).toBeCloseTo(expected.zoom, 6);
  expect.soft(actual.center.x, `${what}: center x`).toBeCloseTo(expected.center.x, 6);
  expect.soft(actual.center.y, `${what}: center y`).toBeCloseTo(expected.center.y, 6);
}
const picker = (page: Page) => page.getByTestId('vehicle-picker');
async function choose(page: Page, id: string) {
  await picker(page).selectOption(id);
  await expect(picker(page)).toHaveValue(id);
}
async function openCreate(page: Page) {
  await page.addInitScript(() => localStorage.setItem('bridge-game.test.open-all', '1'));
  await openApp(page, build.url());
  await openFreeBuild(page);
  await useDesign(page, loadFixture('sandbox/monster-sturdy.json'));
  expect(await picker(page).locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value)), 'fixture check: the six choices').toEqual(CHOICES);
}
const BRIDGES = ['Sydney Harbour Bridge', 'Brooklyn Bridge', 'Bandra-Worli Sea Link', 'Golden Gate Bridge'];
const offered = (page: Page) => picker(page).locator('option').evaluateAll((os) =>
  os.filter((o) => !(o as HTMLOptionElement).hidden).map((o) => (o as HTMLOptionElement).value));
async function openChooser(page: Page) {
  await page.addInitScript(() => localStorage.setItem('bridge-game.test.open-all', '1'));
  await openApp(page, build.url());
  await page.getByTestId('menu-discover').click();
  await page.getByTestId('discover-splash-close').click();
}
async function openBridge(page: Page, name: string) {
  await page.getByTestId('discover-card').filter({ hasText: name }).click();
  await expect(picker(page)).toHaveValue('heavy-truck');
  expect(await offered(page), `${name}: fixture check: every choice but the train`).toEqual(CHOICES.slice(0, -1));
}
async function openDestroy(page: Page) {
  await page.addInitScript(() => localStorage.setItem('bridge-game.test.open-all', '1'));
  await open(page, build.url());
}

for (const { name, ...use } of VIEWS) test.describe(name, () => {
  test.use(use);

  test(`AC-M36-01: ${name}: in Build, Test and the replay every vehicle gets Car's view`, async ({ page }) => {
    await openCreate(page);
    const car: Record<string, Cam> = {};
    for (const id of CHOICES) {
      await choose(page, id);
      const views: Record<string, Cam> = { build: await fitted(page) };
      await page.getByTestId('test-start').click();
      expect(await page.evaluate(() => window.__bridgeTest!.getSim()?.vehicles.length), `${id}: fixture check: Test runs`).toBeGreaterThan(0);
      views.test = await fitted(page);
      await fastForwardUntil(page, () => page.getByTestId('result-panel').isVisible(), 60_000);
      await openReplay(page);
      await pauseReplay(page);
      views.replay = await fitted(page);
      await page.getByTestId('replay-close').click();
      await page.getByTestId('result-back').click();
      await expect(picker(page)).toBeVisible();
      for (const [mode, view] of Object.entries(views)) {
        if (id === 'car') car[mode] = view;
        else same(view, car[mode], `${id} in ${mode}`);
      }
    }
  });

  test(`AC-M36-02: ${name}: Destroy it opens, and shakes, with Car's view for every vehicle`, async ({ page }) => {
    await openDestroy(page);
    const car: Record<string, Cam> = { opening: await camera(page) };
    for (const id of CHOICES) {
      await press(page, 'edit');
      await choose(page, id);
      await press(page, 'done-edit');
      await expect(d(page, 'edit')).toBeVisible();
      const opening = await camera(page);
      const lead = id === 'truck-convoy' ? 'truck' : id === 'train' ? 'locomotive' : id;
      expect((await drawnVehicles(page))[0]?.type, `${id}: fixture check: Destroy it has the chosen vehicle`).toBe(lead);
      same(opening, car.opening, `${id} on opening`);
      // Edit's own Shake it!
      await press(page, 'edit');
      await page.getByTestId('test-start').click();
      await expect(d(page, 'restore')).toBeVisible();
      const shaking = await camera(page);
      if (id === 'car') car.shaking = shaking;
      else same(shaking, car.shaking, `${id} shaking`);
      await page.clock.runFor(1000); // a press just after a button appears is ignored
      await press(page, 'restore');
    }
  });

  test(`AC-M36-05: ${name}: every Discover bridge opens on Car's view, and every choice gets it`, async ({ page }) => {
    await openChooser(page);
    for (const bridge of BRIDGES) {
      await openBridge(page, bridge);
      const opening = await camera(page);
      await choose(page, 'car');
      const car = await fitted(page);
      same(opening, car, `${bridge} on opening`);
      for (const id of CHOICES.slice(1, -1)) {
        await choose(page, id);
        same(await fitted(page), car, `${bridge}: ${id}`);
      }
      await page.getByTestId('levels-button').click();
    }
  });
});

test.describe('picking', () => {
  test.use({ viewport: VIEWS[0].viewport, hasTouch: true });

  async function pickEach(page: Page, where: string) {
    const before = await camera(page);
    const ids = await offered(page);
    const first = await picker(page).inputValue();
    for (const id of [...ids.filter((v) => v !== first), first]) {
      await choose(page, id);
      same(await camera(page), before, `${where}: after picking ${id}`);
    }
  }

  test('AC-M36-03: picking another vehicle in Create leaves the camera where it is', async ({ page }) => {
    await openCreate(page);
    await fitView(page);
    await pickEach(page, 'Create');
  });

  test("AC-M36-03: picking another vehicle in Destroy it's Edit leaves the camera where it is", async ({ page }) => {
    await openDestroy(page);
    await press(page, 'edit');
    await expect(picker(page)).toHaveValue('car');
    await pickEach(page, 'Destroy it Edit');
  });
});

test.describe('picking in Discover', () => {
  test.use({ viewport: VIEWS[0].viewport, hasTouch: true });

  test('AC-M36-03: picking another vehicle on a Discover bridge leaves the camera where it is (AC-M36-05)', async ({ page }) => {
    await openChooser(page);
    for (const bridge of BRIDGES) {
      await openBridge(page, bridge);
      const before = await camera(page);
      for (const id of [...CHOICES.slice(0, -1).filter((v) => v !== 'heavy-truck'), 'heavy-truck']) {
        await choose(page, id);
        same(await camera(page), before, `${bridge}: after picking ${id}`);
      }
      await page.getByTestId('levels-button').click();
    }
  });
});

// A guard: this holds before M36 and must still hold after it.
test.describe('fixed vehicles', () => {
  test.use({ viewport: VIEWS[0].viewport, hasTouch: true });

  test('AC-M36-04: every campaign level still frames its own vehicle, and of the train only the locomotive', async ({ page }) => {
    const main = ['first-crossing', 'wider-gap', 'stronger-stuff', 'soft-ground', 'river-crossing', 'cable-stays', 'marsh', 'heavy-river', 'the-canyon', 'last-crossing'].map(bundledLevelJson);
    const levels = [...main, ...worldFiles().map((f) => f.json)] as unknown as { id: string; vehicles: VehicleId[]; road: { start: { x: number } } }[];
    const used = new Set(levels.flatMap((l) => l.vehicles));
    for (const v of ['car', 'truck', 'heavy-truck', 'locomotive']) expect(used, 'fixture check').toContain(v);
    await openApp(page, build.url());
    for (const json of levels) {
      await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), json as unknown);
      await page.clock.runFor(100);
      const { sceneBox: box } = await layout(page);
      const [a, b] = await page.evaluate(
        (ps) => ps.map((p) => window.__bridgeTest!.screenToWorld(p)),
        [{ x: box.x, y: box.y + box.height }, { x: box.x + box.width, y: box.y }],
      );
      const want = sceneOfInterest(loadLevel(json));
      for (const [k, got] of Object.entries({ minX: a.x, minY: a.y, maxX: b.x, maxY: b.y })) {
        expect.soft(got, `${json.id}: ${k}`).toBeCloseTo(want[k as keyof typeof want], 6);
      }
      const front = json.road.start.x - 1;
      const train = json.vehicles[0] === 'locomotive';
      const framed = (train ? json.vehicles.slice(0, 1) : json.vehicles).map((id) => VEHICLES[id]);
      expect.soft(a.x, `${json.id}: the whole vehicle's start`).toBeLessThanOrEqual(front - wheelbase(combinedVehicle(framed)));
      if (train) expect.soft(a.x, `${json.id}: not the wagons`).toBeGreaterThan(front - wheelbase(combinedVehicle(json.vehicles.map((id) => VEHICLES[id]))));
    }
  });
});
