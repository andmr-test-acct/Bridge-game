import { openFreeBuild } from '../../support/free-build';
// M2 acceptance: scene and camera (docs/acceptance/M02-scaffold.md).
// Runs against the test build, which exposes window.__bridgeTest.
import { expect, test, type Page } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectSceneDrawn, waitForHook } from '../../support/browser';
import { SCENE_CANVAS, type Vec2 } from '../../support/hook';
import { startStaticServer, type StaticServer } from '../../support/static-server';

// One server per file; a missing build is reported by every test, not just the first.
let server: StaticServer | undefined;
let setupError: unknown;

test.beforeAll(async () => {
  try {
    server = await startStaticServer(requireBuild('test'));
  } catch (e) {
    setupError = e;
  }
});
test.afterAll(async () => {
  await server?.close();
});

const VIEWPORT = { width: 1024, height: 700 };

async function openGame(page: Page): Promise<void> {
  if (!server) throw setupError;
  await page.setViewportSize(VIEWPORT);
  await page.goto(server.url);
  await waitForHook(page);
  await expectSceneDrawn(page);
  // From M6 the game opens on the main menu; the scene and camera criteria are about the game view, so enter the sandbox.
  await openFreeBuild(page);
}

const toWorld = (page: Page, p: Vec2) => page.evaluate((q) => window.__bridgeTest!.screenToWorld(q), p);
const toScreen = (page: Page, p: Vec2) => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());

/** Screen distance (CSS px) between where a world point is drawn and an expected screen point. */
async function screenError(page: Page, world: Vec2, expected: Vec2): Promise<number> {
  const s = await toScreen(page, world);
  return Math.hypot(s.x - expected.x, s.y - expected.y);
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M2-06: the demo scene has two terrain banks and a 1 m grid, both banks visible by default', async ({ page }) => {
  await openGame(page);
  const scene = await page.evaluate(() => window.__bridgeTest!.getScene());
  expect(scene.grid.spacing).toBe(1);
  expect(scene.terrain.banks).toHaveLength(2);

  const onScreen = (p: Vec2) => p.x >= 0 && p.x <= VIEWPORT.width && p.y >= 0 && p.y <= VIEWPORT.height;
  const banks = [...scene.terrain.banks].sort(
    (a, b) => Math.min(...a.polygon.map((v) => v.x)) - Math.min(...b.polygon.map((v) => v.x)),
  );
  for (const bank of banks) {
    const screenPts = await Promise.all(bank.polygon.map((v) => toScreen(page, v)));
    expect(screenPts.some(onScreen), 'each bank has at least one vertex on screen').toBe(true);
  }
  // The whole gap between the banks is on screen.
  const gapLeft = Math.max(...banks[0].polygon.map((v) => v.x));
  const gapRight = Math.min(...banks[1].polygon.map((v) => v.x));
  expect(gapRight).toBeGreaterThan(gapLeft);
  const y = Math.max(...banks[0].polygon.map((v) => v.y));
  expect(onScreen(await toScreen(page, { x: gapLeft, y }))).toBe(true);
  expect(onScreen(await toScreen(page, { x: gapRight, y }))).toBe(true);
});

test.describe('AC-M2-07: panning keeps the grabbed world point under the cursor', () => {
  const start = { x: 500, y: 350 };
  const end = { x: 620, y: 290 };

  for (const mode of ['right', 'middle', 'space+left'] as const) {
    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-M2-07: pan with ${mode} drag`, async ({ page }) => {
      await openGame(page);
      const grabbed = await toWorld(page, start);
      await page.mouse.move(start.x, start.y);
      if (mode === 'space+left') await page.keyboard.down('Space');
      await page.mouse.down({ button: mode === 'space+left' ? 'left' : mode });
      await page.mouse.move(end.x, end.y, { steps: 10 });
      await page.mouse.up({ button: mode === 'space+left' ? 'left' : mode });
      if (mode === 'space+left') await page.keyboard.up('Space');

      await expect.poll(() => screenError(page, grabbed, end)).toBeLessThanOrEqual(1);
    });
  }
});

// Revised 2026-12-28 (the hidden button kept the focus, so Space didn't pan; the user agreed)
test('AC-M2-07: the pressed Sandbox button lets go of the keyboard focus at once', async ({ page }) => {
  if (!server) throw setupError;
  await page.setViewportSize(VIEWPORT);
  await page.goto(server.url);
  await waitForHook(page);
  await expectSceneDrawn(page);
  await page.getByTestId('menu-sandbox').click();
  // Fixture check: the button holds the focus before it is pressed.
  await expect(page.getByTestId('sandbox-free')).toBeFocused();
  // One call, so that no frame can run between the click and the check.
  // Revised 2026-12-29 (S14): Build it opens the site chooser, whose Sandbox button is the one that opens Build. Before the
  // S14 build there is no chooser, and Build it is that button.
  const stillFocused = await page.evaluate(() => {
    const door = document.querySelector<HTMLElement>('[data-testid=sandbox-free]')!;
    const screen = door.closest('section')!;
    let button = door;
    door.click();
    const site = document.querySelector<HTMLElement>('[data-testid=sandbox-site-sandbox]');
    if (site?.checkVisibility()) {
      button = site;
      site.click();
    }
    const chooser = document.querySelector('[data-testid=sandbox-sites]');
    return document.activeElement === button || screen.contains(document.activeElement) || !!chooser?.contains(document.activeElement);
  });
  expect(stillFocused).toBe(false);
  // The press did open Build.
  await expect(page.getByTestId('sandbox-free')).toBeHidden();
  await expect(page.getByTestId('sandbox-sites')).toBeHidden(); // Revised 2026-12-29 (S14)
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M2-08: wheel zoom is anchored at the cursor and clamped to its limits', async ({ page }) => {
  await openGame(page);
  const cursor = { x: 300, y: 250 };
  await page.mouse.move(cursor.x, cursor.y);
  const anchor = await toWorld(page, cursor);
  const before = await camera(page);
  expect(before.minZoom).toBeLessThan(before.zoom);
  expect(before.zoom).toBeLessThan(before.maxZoom);

  // Zoom in: zoom changes and the world point under the cursor stays put.
  await page.mouse.wheel(0, -300);
  await expect.poll(async () => (await camera(page)).zoom).toBeGreaterThan(before.zoom);
  expect(await screenError(page, anchor, cursor)).toBeLessThanOrEqual(1);

  // Zoom out past the start: still anchored.
  await page.mouse.wheel(0, 600);
  await expect.poll(async () => (await camera(page)).zoom).toBeLessThan(before.zoom);
  expect(await screenError(page, anchor, cursor)).toBeLessThanOrEqual(1);

  // Clamping.
  for (let i = 0; i < 40; i++) await page.mouse.wheel(0, -2000);
  await expect.poll(async () => (await camera(page)).zoom).toBeCloseTo(before.maxZoom, 9);
  for (let i = 0; i < 40; i++) await page.mouse.wheel(0, 2000);
  await expect.poll(async () => (await camera(page)).zoom).toBeCloseTo(before.minZoom, 9);
});

test.describe('high-DPI display', () => {
  test.use({ deviceScaleFactor: 2 });

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test('AC-M2-09: the canvas fills the window and its backing store is CSS size × devicePixelRatio after resize', async ({ page }) => {
    await openGame(page);
    const sizes = () =>
      page.evaluate((sel) => {
        const c = document.querySelector<HTMLCanvasElement>(sel)!;
        const r = c.getBoundingClientRect();
        return { cssW: r.width, cssH: r.height, w: c.width, h: c.height, dpr: window.devicePixelRatio };
      }, SCENE_CANVAS);

    for (const vp of [VIEWPORT, { width: 800, height: 500 }]) {
      await page.setViewportSize(vp);
      await expect
        .poll(async () => {
          const s = await sizes();
          return (
            Math.abs(s.cssW - vp.width) <= 1 &&
            Math.abs(s.cssH - vp.height) <= 1 &&
            Math.abs(s.w - Math.round(s.cssW * s.dpr)) <= 1 &&
            Math.abs(s.h - Math.round(s.cssH * s.dpr)) <= 1
          );
        }, { message: `canvas should match ${vp.width}×${vp.height} at DPR 2` })
        .toBe(true);
      expect((await sizes()).dpr).toBe(2);
    }
  });
});
