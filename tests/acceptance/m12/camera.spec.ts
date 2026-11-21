// M12 acceptance: two-finger pan and pinch zoom, trackpad and wheel, keys, and gestures never editing
// (AC-M12-08 to AC-M12-12). Level m3-builder; camera 50 px/m centred on (4, 0).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, design, editor, openLevel, toScreen, useTestBuild } from '../../support/game';
import type { Vec2 } from '../../support/hook';
import { Fingers, IPAD, mid } from '../../support/touch';

const build = useTestBuild();
test.use(IPAD);

const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const toWorld = (page: Page, p: Vec2) => page.evaluate((q) => window.__bridgeTest!.screenToWorld(q), p);
const dist = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.y - b.y);

test('AC-M12-08: dragging with two fingers pans; the world point under their midpoint stays under it (2 px)', async ({ page }) => {
  await openLevel(page, build.url());
  const fingers = await Fingers.on(page);
  const from: [Vec2, Vec2] = [
    { x: 400, y: 300 },
    { x: 520, y: 300 },
  ];
  const to: [Vec2, Vec2] = [
    { x: 470, y: 360 },
    { x: 590, y: 360 },
  ];
  const grabbed = await toWorld(page, mid(...from));
  const zoom = (await camera(page)).zoom;
  await fingers.gesture(from, to);
  expect(dist(await toScreen(page, grabbed), mid(...to))).toBeLessThanOrEqual(2);
  expect((await camera(page)).zoom).toBeCloseTo(zoom, 6);
  expect((await design(page)).members).toHaveLength(0);
});

test('AC-M12-09: pinching zooms around the fingers, together with panning, within the zoom limits', async ({ page }) => {
  await openLevel(page, build.url());
  const fingers = await Fingers.on(page);
  const from: [Vec2, Vec2] = [
    { x: 450, y: 350 },
    { x: 550, y: 350 },
  ];
  const to: [Vec2, Vec2] = [
    { x: 420, y: 380 },
    { x: 620, y: 380 },
  ];
  const grabbed = await toWorld(page, mid(...from));
  await fingers.gesture(from, to);
  const c = await camera(page);
  expect(c.zoom).toBeCloseTo(100, 0); // fingers twice as far apart: twice the zoom
  expect(dist(await toScreen(page, grabbed), mid(...to))).toBeLessThanOrEqual(2);

  // Far beyond the limit: clamped.
  await fingers.gesture(
    [
      { x: 500, y: 350 },
      { x: 510, y: 350 },
    ],
    [
      { x: 100, y: 350 },
      { x: 900, y: 350 },
    ],
  );
  expect((await camera(page)).zoom).toBe(c.maxZoom);
});

test('AC-M12-10: the wheel zooms around the cursor; Ctrl + wheel (a trackpad pinch) zooms; a sideways scroll pans', async ({ page }) => {
  await openLevel(page, build.url());
  const cursor = { x: 600, y: 300 };
  await page.mouse.move(cursor.x, cursor.y);
  let under = await toWorld(page, cursor);
  let zoom = (await camera(page)).zoom;

  await page.mouse.wheel(0, -100);
  await expect.poll(async () => (await camera(page)).zoom).toBeGreaterThan(zoom);
  expect(dist(await toScreen(page, under), cursor)).toBeLessThanOrEqual(1);

  zoom = (await camera(page)).zoom;
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, -40);
  await page.keyboard.up('Control');
  await expect.poll(async () => (await camera(page)).zoom).toBeGreaterThan(zoom);
  expect(dist(await toScreen(page, under), cursor)).toBeLessThanOrEqual(1);

  zoom = (await camera(page)).zoom;
  under = await toWorld(page, cursor);
  // The page pans by the deltaX it receives. (Playwright's simulated wheel arrives scaled by 1/DPR, so read it back.)
  await page.evaluate(() => {
    (window as unknown as { dx: number }).dx = 0;
    window.addEventListener('wheel', (e) => ((window as unknown as { dx: number }).dx += e.deltaX), { capture: true });
  });
  await page.mouse.wheel(80, 0);
  await expect.poll(() => page.evaluate(() => (window as unknown as { dx: number }).dx)).toBeGreaterThan(0);
  const dx = await page.evaluate(() => (window as unknown as { dx: number }).dx);
  await expect.poll(async () => (await toScreen(page, under)).x).toBeCloseTo(cursor.x - dx, 0);
  expect((await toScreen(page, under)).y).toBeCloseTo(cursor.y, 0);
  expect((await camera(page)).zoom).toBe(zoom);
});

test('AC-M12-11: arrow keys pan by 10% of the view; + / = and - zoom around the centre', async ({ page }) => {
  await openLevel(page, build.url());
  const vp = page.viewportSize()!;
  const c0 = await camera(page);
  await page.keyboard.press('ArrowRight');
  let c = await camera(page);
  expect(c.center.x - c0.center.x).toBeCloseTo((0.1 * vp.width) / c0.zoom, 6);
  await page.keyboard.press('ArrowUp');
  c = await camera(page);
  expect(c.center.y - c0.center.y).toBeCloseTo((0.1 * vp.height) / c0.zoom, 6);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowDown');
  c = await camera(page);
  expect(c.center.x).toBeCloseTo(c0.center.x, 6);
  expect(c.center.y).toBeCloseTo(c0.center.y, 6);

  await page.keyboard.press('+');
  const zin = await camera(page);
  expect(zin.zoom).toBeGreaterThan(c0.zoom);
  expect(zin.center.x).toBeCloseTo(c0.center.x, 6);
  await page.keyboard.press('-');
  await page.keyboard.press('-');
  expect((await camera(page)).zoom).toBeLessThan(c0.zoom);
  await page.keyboard.press('=');
  expect((await camera(page)).zoom).toBeCloseTo(c0.zoom, 6);
});

test('AC-M12-12: a second finger during a placement or a joint drag cancels it, and the gesture pans instead', async ({ page }) => {
  await openLevel(page, build.url());
  const fingers = await Fingers.on(page);

  // Placement: one finger from A1, then a second finger lands.
  const a = await toScreen(page, { x: 0, y: -2 });
  const b = await toScreen(page, { x: 1, y: -1 });
  await fingers.down([a]);
  await fingers.slide([a], [b]);
  expect((await editor(page)).preview).not.toBeNull();
  const second = { x: b.x + 150, y: b.y };
  await fingers.down([b, second]);
  expect((await editor(page)).placing).toBeNull();
  const c0 = await camera(page);
  await fingers.slide([b, second], [{ x: b.x + 60, y: b.y + 40 }, { x: second.x + 60, y: second.y + 40 }]);
  await fingers.up();
  expect((await design(page)).members).toHaveLength(0);
  expect((await camera(page)).center).not.toEqual(c0.center);

  // Joint drag: make a joint, then drag it with one finger and add a second.
  await openLevel(page, build.url());
  await clickAt(page, { x: 0, y: -2 });
  await clickAt(page, { x: 1, y: -1 });
  const before = await design(page);
  await byTestId(page, 'tool-select').click();
  const j = await toScreen(page, { x: 1, y: -1 });
  const j2 = { x: j.x + 40, y: j.y - 40 };
  await fingers.down([j]);
  await fingers.slide([j], [j2]);
  await fingers.down([j2, { x: j2.x + 150, y: j2.y }]);
  await fingers.slide([j2, { x: j2.x + 150, y: j2.y }], [{ x: j2.x + 30, y: j2.y }, { x: j2.x + 180, y: j2.y }]);
  await fingers.up();
  expect(await design(page)).toEqual(before);
});
