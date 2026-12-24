// M14e2 acceptance, the sun sits in the free sky, clear of the bridge (AC-M14-39, the [Browser] half). docs/acceptance/M14-visual-polish.md.
//
// Contract (tests/support/hook-m14e.ts): getLayout() gains `framedBuildArea` (the level's build area on screen at the last framing, CSS px) and
// `sunPlacedAt` (the sun's centre placed then); M14c's getScenery().sun.at equals it. The sun is placed whenever the camera frames (a level
// opens, Fit view, an automatic re-frame) and when the viewport is resized; otherwise it stays fixed on the screen: when you pan or zoom, when
// the left rail changes or hides in Test mode, and in the result.
// Fixture: Soft ground (mood farmland-afternoon: sun on the right, 20% down) on the laptop with the rail collapsed, where the sun has to move
// up (probed 2026-12-08 for AC-M14-38's framing: 11.6 px of free sky above the disc, exactly 8 px clear of the build area).
// Depends on M14c (getScenery). Timing: three browser tests, about 10 s each.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { LAPTOP } from '../../support/hook-m13';
import { layoutE } from '../../support/hook-m14e';
import { scenery } from '../../support/hook-m14c';
import { fastForwardUntil } from '../../support/clock';
import { discGap, discInside } from '../../support/m14e-disc';
import { bundledLevelJson } from '../../support/level-by-id';
import { openAt } from '../../support/m13-browser';
import { useDesign } from '../../support/loop';
import { fitView } from '../../support/grid'; // Revised 2026-12-24 (the View button; the user agreed)

const build = useTestBuild();
const RADIUS = 26;

const sunNow = async (page: Page) => {
  const s = await scenery(page);
  const l = await layoutE(page);
  return { sun: s.sun, placed: l.sunPlacedAt, area: l.framedBuildArea, free: l.freeRect, l };
};

/** The sun is where it was placed, in the free rectangle, 8 px clear of the framed build area, on its side at 88% of the width. */
async function expectPlaced(page: Page, where: string) {
  // The scenery is the last frame drawn and the layout is read live, so after a framing the two can differ for one frame: wait until they agree.
  await expect
    .poll(async () => {
      const m = await sunNow(page);
      return m.sun && m.placed ? Math.hypot(m.sun.at.x - m.placed.x, m.sun.at.y - m.placed.y) : Infinity;
    }, { message: `${where}: sun.at follows getLayout().sunPlacedAt` })
    .toBeLessThan(1e-6);
  const n = await sunNow(page);
  expect(n.sun, `${where}: the scenery has a sun`).not.toBeNull();
  expect(n.placed, `${where}: getLayout().sunPlacedAt`).not.toBeNull();
  expect(n.area, `${where}: getLayout().framedBuildArea`).not.toBeNull();
  expect(n.sun!.at.x, `${where}: sun.at.x is sunPlacedAt`).toBeCloseTo(n.placed!.x, 6);
  expect(n.sun!.at.y, `${where}: sun.at.y is sunPlacedAt`).toBeCloseTo(n.placed!.y, 6);
  expect(n.sun!.radius).toBe(RADIUS);
  expect(discInside(n.sun!.at, RADIUS, n.free), `${where}: the disc ${JSON.stringify(n.sun!.at)} is inside the free rectangle ${JSON.stringify(n.free)}`).toBe(true);
  expect(discGap(n.sun!.at, RADIUS, n.area!), `${where}: at least 8 px from the framed build area ${JSON.stringify(n.area)}`).toBeGreaterThanOrEqual(8 - 0.01);
  expect(Math.abs(n.sun!.at.x - (n.free.x + 0.88 * n.free.width)), `${where}: afternoon: 88% of the free rectangle's width`).toBeLessThanOrEqual(0.5);
  expect(n.sun!.at.y, `${where}: never lower than 20% of the free rectangle's height`).toBeLessThanOrEqual(n.free.y + 0.2 * n.free.height + 0.5);
  return n;
}

/** Soft ground on the laptop with the left rail collapsed, and the sun placed there. */
async function softGroundCollapsed(page: Page) {
  await openAt(page, build.url(), LAPTOP, 'soft-ground');
  await byTestId(page, 'left-rail-toggle').click();
  await expect.poll(async () => (await layoutE(page)).freeRect.x, { message: 'the rail has collapsed to its tab' }).toBeLessThan(60);
  await expect.poll(async () => (await layoutE(page)).sunPlacedAt, { message: 'the sun was placed' }).not.toBeNull();
  return expectPlaced(page, 'rail collapsed');
}

test('AC-M14-39: Soft ground, rail collapsed: the sun moved up, is placed and clear; a 100 px drag leaves it alone; reopening the rail too; Fit view places it again', async ({ page }) => {
  test.setTimeout(60_000);
  const first = await softGroundCollapsed(page);
  expect(first.sun!.at.y, 'fixture check: the sun had to move up from its 20% place').toBeLessThan(first.free.y + 0.2 * first.free.height - 1);
  // The hook's build area is the level's, on screen (a guard on what framedBuildArea means).
  const b = (await page.evaluate(() => window.__bridgeTest!.getLevel().buildArea))!;
  const [tl, br] = await page.evaluate((a) => [window.__bridgeTest!.worldToScreen({ x: a.minX, y: a.maxY }), window.__bridgeTest!.worldToScreen({ x: a.maxX, y: a.minY })], b);
  const area = first.area!;
  expect([area.x, area.y, area.width, area.height].map((v) => Math.round(v))).toEqual([tl.x, tl.y, br.x - tl.x, br.y - tl.y].map((v) => Math.round(v)));

  // Drag the scene 100 px (right mouse button, as M14c's pan test): the camera moves, the sun does not.
  const cam0 = await page.evaluate(() => window.__bridgeTest!.getCamera().center.x);
  await page.mouse.move(640, 450);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(740, 450, { steps: 10 });
  await page.mouse.up({ button: 'right' });
  await expect.poll(async () => Math.abs((await page.evaluate(() => window.__bridgeTest!.getCamera().center.x)) - cam0), { message: 'the camera moved with the drag' }).toBeGreaterThan(0.5);
  expect((await layoutE(page)).autoFrame, 'fixture check: you moved the camera').toBe(false);
  const dragged = await sunNow(page);
  expect(dragged.sun!.at, 'the drag leaves sun.at').toEqual(first.sun!.at);
  expect(dragged.placed, 'and sunPlacedAt').toEqual(first.placed);

  // The rail opens again: the free rectangle changes, the camera isn't re-framed (you moved it), the sun stays fixed on the screen.
  await byTestId(page, 'left-rail-toggle').click();
  await expect.poll(async () => (await layoutE(page)).freeRect.x, { message: 'the rail is open again' }).toBeGreaterThan(200);
  const reopened = await sunNow(page);
  expect(reopened.sun!.at, 'opening the rail leaves the sun where it was').toEqual(first.sun!.at);

  // Fit view frames the scene in the new free rectangle, and places the sun again: at 88% of the new width.
  await fitView(page);
  await expect.poll(async () => (await layoutE(page)).autoFrame).toBe(true);
  await expect.poll(async () => (await layoutE(page)).sunPlacedAt?.x, { message: 'Fit view placed the sun again' }).not.toBeCloseTo(first.placed!.x, 0);
  const fitted = await expectPlaced(page, 'after Fit view');
  expect(fitted.free.x, 'fixture check: the rail is open now').toBeGreaterThan(200);
});

test('AC-M14-39: starting a test hides the rail and leaves the sun where it was, through the run and in the result', async ({ page }) => {
  test.setTimeout(60_000);
  const before = await softGroundCollapsed(page);
  await useDesign(page, (bundledLevelJson('soft-ground') as unknown as { reference: unknown }).reference);
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'sim-bar'), 'Test mode').toBeVisible();
  await expect.poll(async () => (await layoutE(page)).freeRect.x, { message: 'fixture check: the rail hid, so the free rectangle moved' }).toBeLessThan(before.free.x - 20);
  const during = await sunNow(page);
  expect(during.sun!.at, 'the sun stays fixed during the run').toEqual(before.sun!.at);
  expect(during.placed, 'sunPlacedAt too').toEqual(before.placed);

  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible());
  await expect(panel).toBeVisible({ timeout: 30_000 });
  const after = await sunNow(page);
  expect(after.sun!.at, 'and in the result').toEqual(before.sun!.at);
  expect(after.placed).toEqual(before.placed);
});

test('AC-M14-39: resizing the viewport places the sun again, at 88% of the new free rectangle', async ({ page }) => {
  test.setTimeout(60_000);
  await openAt(page, build.url(), LAPTOP, 'soft-ground');
  await expect.poll(async () => (await layoutE(page)).sunPlacedAt, { message: 'the sun was placed' }).not.toBeNull();
  const before = (await layoutE(page)).sunPlacedAt!;
  await page.setViewportSize({ width: 1100, height: 760 });
  await expect.poll(async () => (await layoutE(page)).sunPlacedAt?.x, { message: 'the sun was placed again for the new size' }).not.toBeCloseTo(before.x, 0);
  await expectPlaced(page, 'after the resize');
});
