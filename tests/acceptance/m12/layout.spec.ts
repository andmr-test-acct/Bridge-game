// M19a revision (slice 2), 2026-12-22: AC-M12-19: Delete’s on-screen control is the Erase tool (AC-M19-03); on top of the slice 1 copy.
// M19a revision, 2026-12-22 (AC-M19-04): the sandbox opens on 0.5 m, so one tap of the grid button gives 0.25 m.
// M12 acceptance: iPad layout (AC-M12-13), no browser interference (AC-M12-14), Test mode and Force Analysis by
// touch (AC-M12-17, AC-M12-18), and an on-screen control for every keyboard shortcut (AC-M12-19).
import { expect, test, type Locator, type Page } from '@playwright/test';
import { runAt } from '../../support/test-speed'; // M20b revision
import { analysis, byTestId, clickAt, design, editor, loadFixture, openLevel, toScreen, useTestBuild } from '../../support/game';
import type { SimInfo } from '../../support/hook';
import { Fingers, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';
import { openFreeBuild } from '../../support/free-build';
import { openApp } from '../../support/loop';
import { setGrid } from '../../support/grid'; // M20a revision

const build = useTestBuild();
test.use(IPAD);
const ORIENTATIONS = [
  ['landscape', IPAD_LANDSCAPE],
  ['portrait', IPAD_PORTRAIT],
] as const;
const sim = (page: Page): Promise<SimInfo | null> => page.evaluate(() => window.__bridgeTest!.getSim());

async function openSandbox(page: Page) {
  await openLevel(page, build.url(), { ...loadFixture<Record<string, unknown>>('levels/balance-12m.json'), vehicleChoice: true });
  const d = loadFixture<{ members: { material: string }[] }>('designs/balance-warren.json');
  for (const m of d.members) if (m.material === 'wood') m.material = 'steel';
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(d));
}

// Revised 2026-12-27 (S8's wider vehicle picker: only the made-up level showed both the picker and Hint, which no real screen does;
// AC-M12-13 and -17 now use the real Free build; the user agreed)
async function openFree(page: Page) {
  await openApp(page, build.url());
  await openFreeBuild(page);
  const d = loadFixture<{ members: { material: string }[] }>('designs/balance-warren.json');
  for (const m of d.members) if (m.material === 'wood') m.material = 'steel';
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(d));
}

/** Every visible control is at least 44 × 44 px and inside the viewport. */
async function expectTouchable(page: Page, controls: Locator) {
  const vp = page.viewportSize()!;
  for (const c of await controls.all()) {
    if (!(await c.isVisible())) continue;
    const name = (await c.getAttribute('data-testid')) ?? (await c.textContent());
    const box = (await c.boundingBox())!;
    expect(box.width, `${name} width`).toBeGreaterThanOrEqual(44);
    expect(box.height, `${name} height`).toBeGreaterThanOrEqual(44);
    expect(box.x, `${name} left`).toBeGreaterThanOrEqual(0);
    expect(box.y, `${name} top`).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, `${name} right`).toBeLessThanOrEqual(vp.width + 0.5);
    expect(box.y + box.height, `${name} bottom`).toBeLessThanOrEqual(vp.height + 0.5);
  }
}

const overlap = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const [name, size] of ORIENTATIONS) {
  test(`AC-M12-13: iPad ${name}: toolbar and cost display don't overlap, nothing is cut off, buttons are at least 44 px`, async ({ page }) => {
    await openFree(page);
    await page.setViewportSize(size);
    await page.waitForTimeout(100);
    const hud = (await page.locator('.hud').boundingBox())!;
    // Revised 2026-12-07 (planning chat): in portrait only the overlap check is dropped; portrait isn't a target and the top bar's height is capped (AC-M13-01).
    if (name === 'landscape') { // M20a revision: they share a row, so each button is checked
      const buttons = page.locator('.toolbar button:visible, .toolbar select:visible');
      expect(await buttons.count(), 'fixture check: buttons').toBeGreaterThan(10);
      for (const b of await buttons.all()) expect(overlap((await b.boundingBox())!, hud), `${await b.getAttribute('data-testid')} overlaps the cost display`).toBe(false);
    }
    await expectTouchable(page, page.locator('#ui button, #ui select'));
    await byTestId(page, 'analysis-toggle').tap();
    await expectTouchable(page, page.locator('#ui button, #ui select'));
    for (const box of [await page.locator('.analysis-bar').boundingBox(), hud]) {
      expect(box!.x + box!.width).toBeLessThanOrEqual(size.width + 0.5);
    }
  });

  test(`AC-M12-17: iPad ${name}: Test mode controls are finger-sized and visible`, async ({ page }) => {
    await openFree(page);
    await page.setViewportSize(size);
    // Revised 2026-12-24 (a race: the controls were sometimes measured before the new layout; the user agreed). Wait as AC-M12-13 does.
    await page.waitForTimeout(100);
    await expectTouchable(page, page.locator('[data-testid="test-start"], [data-testid="test-speed"], [data-testid="vehicle-picker"]'));
    await byTestId(page, 'test-start').tap();
    await expect(byTestId(page, 'sim-bar')).toBeVisible();
    await expectTouchable(page, page.locator('[data-testid^="sim-"]:is(button)'));
  });
}

test('AC-M12-14: gestures on the canvas never scroll or zoom the page, select text, or open a long-press menu', async ({ page }) => {
  await openSandbox(page);
  const canvas = page.locator('[data-testid="scene-canvas"]');
  expect(await canvas.evaluate((c) => getComputedStyle(c).touchAction)).toBe('none');
  const fingers = await Fingers.on(page);
  await fingers.drag({ x: 300, y: 500 }, { x: 600, y: 200 });
  await fingers.gesture(
    [
      { x: 400, y: 400 },
      { x: 500, y: 400 },
    ],
    [
      { x: 300, y: 300 },
      { x: 700, y: 300 },
    ],
  );
  await page.mouse.move(100, 600);
  await page.mouse.down();
  await page.mouse.move(800, 100, { steps: 5 });
  await page.mouse.up();
  const state = await page.evaluate(() => ({
    scrollX: window.scrollX,
    scrollY: window.scrollY,
    scale: window.visualViewport?.scale ?? 1,
    selection: window.getSelection()?.toString() ?? '',
    userSelect: getComputedStyle(document.body).userSelect,
  }));
  expect(state).toEqual({ scrollX: 0, scrollY: 0, scale: 1, selection: '', userSelect: 'none' });
  const menuBlocked = await canvas.evaluate((c) => !c.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })));
  expect(menuBlocked, 'the long-press / right-click menu is suppressed on the canvas').toBe(true);
});

test('AC-M12-17: during a test, two-finger pan and pinch work and taps on the bridge edit nothing', async ({ page }) => {
  await openSandbox(page);
  const before = await design(page);
  await byTestId(page, 'test-start').tap();
  const c0 = await page.evaluate(() => window.__bridgeTest!.getCamera());
  const fingers = await Fingers.on(page);
  const deck = await toScreen(page, { x: 6, y: 0 });
  await fingers.tap(deck);
  await fingers.drag(deck, { x: deck.x + 50, y: deck.y });
  await fingers.gesture(
    [
      { x: 400, y: 400 },
      { x: 500, y: 400 },
    ],
    [
      { x: 460, y: 430 },
      { x: 620, y: 430 },
    ],
  );
  const c = await page.evaluate(() => window.__bridgeTest!.getCamera());
  expect(c.zoom).toBeGreaterThan(c0.zoom);
  expect((await sim(page))!.running).toBe(true);
  await byTestId(page, 'sim-reset').tap();
  expect(await design(page)).toEqual(before);
});

test('AC-M12-18: Force Analysis by touch: finger-sized slider that drags; tapping a joint opens its FBD; the panel fits in portrait', async ({ page }) => {
  await openSandbox(page);
  await page.setViewportSize(IPAD_PORTRAIT);
  await byTestId(page, 'analysis-toggle').tap();
  await page.locator('[data-testid="load-case"]').selectOption('vehicle');
  const slider = byTestId(page, 'vehicle-position');
  await expect(slider).toBeVisible();
  const box = (await slider.boundingBox())!;
  expect(box.height, 'slider thumb is finger-sized').toBeGreaterThanOrEqual(44);
  const fingers = await Fingers.on(page);
  const y = box.y + box.height / 2;
  await fingers.drag({ x: box.x + box.width * 0.5, y }, { x: box.x + box.width * 0.9, y });
  expect((await analysis(page)).vehiclePosition).toBeGreaterThan(0.75);

  await byTestId(page, 'tool-select').tap();
  await fingers.tap(await toScreen(page, { x: 6, y: 0 }));
  await expect(byTestId(page, 'fbd-panel')).toBeVisible();
  const panel = byTestId(page, 'forces-panel'); // M23 revision (AC-M23-72; the user agreed): it's in the strip, which scrolls inside
  const p = (await panel.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(p.y).toBeGreaterThanOrEqual(0);
  expect(p.y + p.height, 'panel bottom inside the screen').toBeLessThanOrEqual(vp.height + 0.5);
  expect(p.x + p.width).toBeLessThanOrEqual(vp.width + 0.5);
  // M23 revision: every line of the free body diagram can be reached.
  for (const id of ['fbd-sum-x', 'fbd-sum-y']) {
    await byTestId(page, id).scrollIntoViewIfNeeded();
    const line = (await byTestId(page, id).boundingBox())!;
    expect(line.y, id).toBeGreaterThanOrEqual(p.y);
    expect(line.y + line.height, id).toBeLessThanOrEqual(p.y + p.height + 1);
  }
});

test('AC-M12-19: every keyboard shortcut has an on-screen control that works by touch', async ({ page }) => {
  await openSandbox(page);
  const ed = () => editor(page);
  const fingers = await Fingers.on(page);
  // Build tools: B / V / M / G / F.
  await byTestId(page, 'tool-select').tap();
  expect((await ed()).tool).toBe('select');
  await byTestId(page, 'tool-build').tap();
  expect((await ed()).tool).toBe('build');
  await byTestId(page, 'mirror-toggle').tap();
  expect((await ed()).mirror).toBe(true);
  await byTestId(page, 'mirror-toggle').tap();
  await setGrid(page, 0.25, 'tap'); // M20a revision: G's on-screen control is the menu
  expect((await ed()).gridSize).toBe(0.25); // M19a revision
  await byTestId(page, 'analysis-toggle').tap();
  expect((await analysis(page)).open).toBe(true);
  await byTestId(page, 'analysis-toggle').tap();
  // Esc while placing: Cancel.
  await fingers.tap(await toScreen(page, { x: 0, y: 0 }));
  expect((await ed()).placing).not.toBeNull();
  await byTestId(page, 'cancel-placement').tap();
  expect((await ed()).placing).toBeNull();
  // Esc to clear a selection (tap empty space), with the Select tool; then E, Erase, which is Delete by touch. // M19a revision
  await byTestId(page, 'tool-select').tap();
  const n = (await design(page)).members.length;
  await fingers.tap(await toScreen(page, { x: 1, y: 0 }));
  expect((await ed()).selection?.kind).toBe('member');
  await fingers.tap(await toScreen(page, { x: 6, y: 3 }));
  expect((await ed()).selection).toBeNull();
  await byTestId(page, 'tool-erase').tap(); // M19a revision
  await expect(byTestId(page, 'tool-erase')).toHaveAttribute('aria-pressed', 'true'); // M19a revision
  await fingers.tap(await toScreen(page, { x: 1, y: 0 })); // M19a revision
  expect((await design(page)).members).toHaveLength(n - 1); // M19a revision
  // Ctrl+Z / Ctrl+Y.
  await byTestId(page, 'undo').tap();
  expect((await design(page)).members).toHaveLength(n);
  await byTestId(page, 'redo').tap();
  expect((await design(page)).members).toHaveLength(n - 1);
  await byTestId(page, 'undo').tap();
  // T / P / S / Esc in Test mode.
  await byTestId(page, 'test-start').tap();
  await byTestId(page, 'sim-pause').tap();
  expect((await sim(page))!.paused).toBe(true);
  await runAt(page, 0.25, 'tap'); // M20b revision
  await runAt(page, 1, 'tap'); // M20b revision
  await byTestId(page, 'sim-reset').tap();
  expect(await sim(page)).toBeNull();
  await clickAt(page, { x: 6, y: 3 }); // (mouse still works too)
});
