// M19a revision, 2026-12-22 (AC-M19-04): AC-M14-24 walks the grid sizes from the new opening size, 0.5 m.
// M14c acceptance, the browser wiring (AC-M14-19 to 24): the scenery the hook reports, what below the line looks like, motion on
// the clock, the sky and parallax, Force Analysis's wash, and the grid.
//
// Contract (tests/support/hook-m14c.ts; docs/acceptance/M14-visual-polish.md, M14c Conventions):
//   window.__bridgeTest.getScenery(): Scenery & { crossings }, for the last frame drawn on the main canvas;
//   window.__bridgeTest.setSceneryClock(seconds | null); getDrawOrder() gains sky, far, near, terrain, water, wash, grid.
//   getDrawnStructure() (M14a, tests/support/hook-m14.ts) gives each joint's screen position and fill.
// Everything uses the fake clock (useTestBuild). The shared setup will freeze the scenery clock at 0 before each test (decision P1,
// done when M14c is built); each test here also does it itself through the hook, so the file doesn't depend on that, and the
// motion test unfreezes it. Under the fake clock, "1 s apart" is page.clock.runFor(1000).
// Depends on M13d for the colour modes (AC-M13-16) used by the AC-M14-23 test: `analysis-mode-scaled` and `analysis-mode-capacity`.
import { expect, test, type Page } from '@playwright/test';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { Camera } from '../../../src/render/camera';
import { sceneryOf } from '../../../src/render/scenery';
import { SCENE_CANVAS } from '../../support/hook';
import { hasFakeClock } from '../../support/clock';
import { byTestId, editor, useTestBuild } from '../../support/game';
import { drawOrder, IPAD_LANDSCAPE_M13, LAPTOP, layout } from '../../support/hook-m13';
import { drawnStructure } from '../../support/hook-m14';
import { layoutE } from '../../support/hook-m14e';
import { scenery, setSceneryClock } from '../../support/hook-m14c';
import { replay } from '../../support/hook-m07';
import { bundledLevelJson } from '../../support/level-by-id';
import { runTest, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { openReplay, pauseReplay, seek } from '../../support/replay';
import { IPAD } from '../../support/touch';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { setGrid } from '../../support/grid'; // M20a revision

const build = useTestBuild();
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const sim = (page: Page) => page.evaluate(() => window.__bridgeTest!.getSim());
/** A bundled level as the app loads it (the spec can't import src/levels: Playwright's loader doesn't take JSON modules). */
const levelOf = (id: string): LevelSpec => loadLevel(bundledLevelJson(id));
const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Open a level at a size and freeze the scenery clock at 0. */
async function open(page: Page, size: { width: number; height: number }, id: string): Promise<void> {
  await openAt(page, build.url(), size, id);
  await setSceneryClock(page, 0);
}

/** Let `ms` of page time pass: the fake clock's runFor, or a real wait when the clock isn't faked (BRIDGE_REAL_CLOCK=1). */
const pass = (page: Page, ms: number) => (hasFakeClock(page) ? page.clock.runFor(ms) : page.waitForTimeout(ms));

const pixel = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([sel, px, py]) => {
      const c = document.querySelector<HTMLCanvasElement>(sel as string)!;
      const d = c.getContext('2d')!.getImageData(Math.floor(px as number), Math.floor(py as number), 1, 1).data;
      return [d[0], d[1], d[2]];
    },
    [SCENE_CANVAS, x, y] as const,
  );
const within = (got: number[], want: number[], tol: number) => got.every((v, i) => Math.abs(v - want[i]) <= tol);

// ---- AC-M14-19 ----

test('AC-M14-19: on Soft ground, getScenery() reports mood farmland-afternoon from the level and two soil banks (A1 and A3, A2 and A4; revised 2026-12-16, M15), and equals sceneryOf for that frame', async ({ page }) => {
  await open(page, LAPTOP, 'soft-ground');
  await expect.poll(async () => (await scenery(page)).mood.id, { message: 'the scenery has been drawn' }).toBe('farmland-afternoon');
  const s = await scenery(page);
  expect(s.mood.source).toBe('level');
  expect(s.banks.map((b) => [b.ground, b.soilAnchors])).toEqual([['soil', ['A1', 'A3']], ['soil', ['A2', 'A4']]]);
  expect(s.look).toBe('build');

  const c = await camera(page);
  const level = levelOf('soft-ground');
  const cam = new Camera({ center: c.center, zoom: c.zoom, viewport: (await layout(page)).viewport });
  // Revised 2026-12-09 for AC-M14-39 (M14e2 build; the user agreed): the sun is placed in the free sky at each framing, so pass the
  // place the app chose (getLayout().sunPlacedAt). Before M14e2 it is undefined and sceneryOf keeps M14c's fixed sun.
  const sunAt = (await layoutE(page)).sunPlacedAt ?? undefined;
  const want = sceneryOf(level, cam, { look: 'build', clock: s.motionClock, reducedMotion: s.reducedMotion, gridSize: (await editor(page)).gridSize, coarsePointer: false, ...(sunAt ? { sunAt } : {}) } as Parameters<typeof sceneryOf>[2]);
  const { crossings, ...got } = s;
  expect(crossings, 'no crossings while building').toEqual([]);
  expect(got).toEqual(JSON.parse(JSON.stringify(want)));
});

// ---- AC-M14-20 ----

test('AC-M14-20: Heavy river’s wrong attempt in the replay at frame 210: a joint below the line inside the free rectangle is not drawn (its pixel isn’t white), the hook still reports it, and a line crossing is listed', async ({ page }) => {
  await open(page, LAPTOP, 'heavy-river');
  await useDesign(page, wrongDesign(levelOf('heavy-river'), wrongAttempt('heavy-river')));
  const r = await runTest(page);
  expect(r.passed, 'fixture check: the wrong attempt fails').toBe(false);
  await openReplay(page);
  await pauseReplay(page);
  const rep = await seek(page, 210);
  expect(rep.frame, 'the replay is on frame 210').toBe(210);

  const s = await scenery(page);
  const free = (await layout(page)).freeRect;
  await expect.poll(async () => (await drawnStructure(page)).joints.length, { message: 'the replay frame is drawn' }).toBeGreaterThan(0);
  const drawn = await drawnStructure(page);
  const inFree = (p: { x: number; y: number }) => p.x >= free.x + 4 && p.x <= free.x + free.width - 4 && p.y >= free.y + 4 && p.y <= free.y + free.height - 4;
  const below = rep.joints.filter((j) => j.y < s.floor.lineY);
  const hidden = below.map((j) => ({ j, d: drawn.joints.find((q) => q.id === j.id)! })).filter(({ d }) => d && inFree(d.at));
  expect(below.length, 'fixture check: joints below the line in the hook (probed: LT3, LJ1, LJ3, LT2, LT4 …)').toBeGreaterThan(0);
  expect(hidden.length, 'fixture check: at least one is inside the free scene rectangle').toBeGreaterThan(0);
  for (const { j, d } of hidden) {
    expect(within(await pixel(page, d.at.x, d.at.y), hexToRgb(d.fill), 40), `${j.id} at y ${j.y.toFixed(2)} m, below the line (${s.floor.lineY}), is hidden`).toBe(false);
  }
  // Control: a joint above the line, inside the rectangle, is drawn (its pixel is its fill).
  const above = rep.joints.map((j) => ({ j, d: drawn.joints.find((q) => q.id === j.id)! })).filter(({ j, d }) => j.y > s.floor.lineY + 0.5 && d && inFree(d.at));
  expect(above.length, 'fixture check: a joint above the line is in view').toBeGreaterThan(0);
  const a = above[0];
  expect(within(await pixel(page, a.d.at.x, a.d.at.y), hexToRgb(a.d.fill), 40), `${a.j.id} above the line is drawn white`).toBe(true);

  const after = await replay(page);
  expect(after!.joints.find((q) => q.id === hidden[0].j.id)!.y, 'the hook still reports the joint where it is').toBeLessThan(s.floor.lineY);
  expect(s.crossings.some((c) => c.edge === 'line' && c.kind === 'splash'), `a line crossing in ${JSON.stringify(s.crossings.slice(0, 3))}`).toBe(true);
});

// ---- AC-M14-21 ----

test('AC-M14-21: with the clock running, a paused test’s clouds and water move while the simulation stands still; with reduced motion, nothing moves', async ({ page }) => {
  await open(page, LAPTOP, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  await byTestId(page, 'test-start').click();
  await byTestId(page, 'sim-pause').click();
  const frozen = (await sim(page))!;
  expect(frozen.paused, 'the test is paused').toBe(true);

  await setSceneryClock(page, null);
  await pass(page, 100);
  const a = await scenery(page);
  await pass(page, 1000);
  const b = await scenery(page);
  expect(b.motionClock - a.motionClock, 'motionClock advanced about a second').toBeGreaterThanOrEqual(0.8);
  expect(b.motionClock - a.motionClock).toBeLessThanOrEqual(1.2);
  expect(a.clouds.length, 'fixture check: there are clouds').toBeGreaterThan(0);
  expect(Math.max(...a.clouds.map((c, i) => Math.abs(b.clouds[i].at.x - c.at.x))), 'a cloud moved at least 2 px').toBeGreaterThanOrEqual(2);
  expect((await sim(page))!.time, 'the simulation did not move').toBe(frozen.time);
  expect([a.reducedMotion, b.reducedMotion]).toEqual([false, false]);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pass(page, 100);
  const c = await scenery(page);
  expect([c.reducedMotion, c.motionClock], 'reduced motion takes effect on the next frame').toEqual([true, 0]);
  await pass(page, 1000);
  const d = await scenery(page);
  expect(d.motionClock).toBe(0);
  expect(d.clouds.map((q) => q.at), 'the clouds stand still').toEqual(c.clouds.map((q) => q.at));
  expect((await sim(page))!.time).toBe(frozen.time);
});

// ---- AC-M14-22 ----

test('AC-M14-22: on First crossing the sun is on the left with 3 clouds; a 100 px drag moves the far ridge 30 px and the near ridge 60 px but not the sun or clouds; Build draws sky, far, near, terrain, water, grid first', async ({ page }) => {
  await open(page, LAPTOP, 'first-crossing');
  await expect.poll(async () => (await scenery(page)).clouds.length, { message: 'the scenery has been drawn' }).toBeGreaterThan(0);
  const a = await scenery(page);
  expect(a.sun?.side, 'the sun').toBe('left');
  expect(a.clouds.length).toBe(3);

  await page.mouse.move(640, 450);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(740, 450, { steps: 10 });
  await page.mouse.up({ button: 'right' });
  await expect.poll(async () => (await scenery(page)).parallax.far - a.parallax.far, { message: 'the far ridge followed the pan' }).toBeGreaterThan(5);
  const b = await scenery(page);
  expect(Math.abs(b.parallax.far - a.parallax.far - 30), `far moved ${b.parallax.far - a.parallax.far}`).toBeLessThanOrEqual(0.5);
  expect(Math.abs(b.parallax.near - a.parallax.near - 60), `near moved ${b.parallax.near - a.parallax.near}`).toBeLessThanOrEqual(0.5);
  expect(b.sun, 'the sun stays put').toEqual(a.sun);
  expect(b.clouds, 'the clouds stay put (the clock is fixed)').toEqual(a.clouds);

  const order = await drawOrder(page);
  expect(order.slice(0, 6), `the draw order ${JSON.stringify(order)}`).toEqual(['sky', 'far', 'near', 'terrain', 'water', 'grid']);
  expect(order.length, 'the structure layers follow').toBeGreaterThan(6);
});

// ---- AC-M14-23 ----

test('AC-M14-23: in Force Analysis a sky pixel is the Build pixel mixed 65% towards white, in both colour modes, and back to the Build pixel once it is closed', async ({ page }) => {
  await open(page, LAPTOP, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  await expect.poll(async () => (await scenery(page)).mood.id).toBe('meadow-morning');
  const s = await scenery(page);
  expect(s.wash, 'no wash in Build').toBe(0);
  const lay = await layout(page);
  const area = s.sun ? [s.sun.at] : [];
  // A sky point at the top of the canvas, clear of the sun and every cloud, and outside the build area.
  const buildTop = (await page.evaluate(() => window.__bridgeTest!.worldToScreen({ x: 4, y: 4 }))).y;
  const y = Math.max(8, Math.min(40, buildTop - 20));
  const x = [160, 320, 480, 640, 800, 960, 1120].find((px) => [...area, ...s.clouds.map((c) => c.at)].every((p) => Math.abs(p.x - px) > 160 || Math.abs(p.y - y) > 90));
  expect(x, 'fixture check: a clear sky point exists').toBeDefined();
  expect(y, 'fixture check: the point is above the build area').toBeLessThan(buildTop);
  expect(lay.viewport.width, 'fixture check: laptop').toBeGreaterThanOrEqual(1280);
  const base = await pixel(page, x!, y);
  const washed = base.map((v) => v + (255 - v) * 0.65);

  await byTestId(page, 'analysis-toggle').click();
  for (const mode of ['scaled', 'capacity']) {
    await byTestId(page, `analysis-mode-${mode}`).click();
    await expect(byTestId(page, `analysis-mode-${mode}`)).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await scenery(page)).wash, { message: `${mode}: washed` }).toBe(0.65);
    await expect.poll(async () => within(await pixel(page, x!, y), washed, 4), { message: `${mode}: the sky pixel is the Build pixel ${base} mixed 65% towards white (${washed.map(Math.round)})` }).toBe(true);
    expect((await scenery(page)).look).toBe('fa');
  }
  await byTestId(page, 'analysis-toggle').click();
  await expect.poll(async () => (await scenery(page)).wash, { message: 'the wash is gone on the next frame' }).toBe(0);
  await expect.poll(async () => within(await pixel(page, x!, y), base, 2), { message: 'back to the Build pixel' }).toBe(true);
});

// ---- AC-M14-24 ----

test('AC-M14-24: on the laptop, grid.step follows the grid menu through 0.5, 0.25 and 1 m, in the draw order in Build; null and out of the order in Test mode and Force Analysis; getScene() keeps the level’s spacing', async ({ page }) => { // M19a revision
  await open(page, LAPTOP, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  await expect.poll(async () => (await scenery(page)).grid?.minPx, { message: 'a grid in Build' }).toBe(8);
  const zoom = (await camera(page)).zoom;
  expect(zoom * 0.25, 'fixture check: at the default zoom 0.25 m lines are 8 px or more apart (probed 16.9 px)').toBeGreaterThanOrEqual(8);
  for (const want of [0.5, 0.25, 1]) { // M19a revision: First crossing opens on 0.5 m
    await expect.poll(async () => (await editor(page)).gridSize, { message: `the grid size is ${want}` }).toBe(want);
    await expect.poll(async () => (await scenery(page)).grid?.step, { message: `grid.step follows the snap size ${want}` }).toBe(want);
    if (want !== 1) await setGrid(page, want === 0.5 ? 0.25 : 1); // M20a revision
  }
  expect(await drawOrder(page), 'grid is in the draw order in Build').toContain('grid');
  const g = (await scenery(page)).grid!;
  expect(g.area, 'only inside the build area').toEqual(levelOf('first-crossing').buildArea);
  expect(await page.evaluate(() => window.__bridgeTest!.getScene().grid.spacing), 'getScene() keeps the level’s grid spacing').toBe(1);

  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await sim(page))?.running, { message: 'a test is running' }).toBe(true);
  await expect.poll(async () => (await scenery(page)).look, { message: 'the test look' }).toBe('test');
  expect((await scenery(page)).grid, 'no grid in Test mode').toBeNull();
  expect(await drawOrder(page), 'and not in the draw order').not.toContain('grid');
  await byTestId(page, 'sim-reset').click();
  await expect.poll(async () => (await scenery(page)).grid !== null, { message: 'the grid is back in Build' }).toBe(true);

  await byTestId(page, 'analysis-toggle').click();
  await expect.poll(async () => (await scenery(page)).look, { message: 'the Force Analysis look' }).toBe('fa');
  expect((await scenery(page)).grid, 'no grid in Force Analysis').toBeNull();
  const order = await drawOrder(page);
  expect(order, 'and not in the draw order').not.toContain('grid');
  expect(order, 'but the wash is').toContain('wash');
});

test.describe('on the iPad', () => {
  test.use(IPAD);
  test('AC-M14-24: on the iPad viewport (touch) grid.minPx is 12', async ({ page }) => {
    await open(page, IPAD_LANDSCAPE_M13, 'first-crossing');
    await expect.poll(async () => (await scenery(page)).grid?.minPx, { message: 'a grid in Build, with the coarse threshold' }).toBe(12);
  });
});
