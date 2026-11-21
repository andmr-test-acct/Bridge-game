// M8 acceptance: help works by touch (AC-M8-20), in iPad emulation (touch, DPR 2) in both orientations.
//
// Contract: see hints.spec.ts, solution.spec.ts and assisted.spec.ts. Every M8 control meets the M12 touch rules
// (at least 44 × 44 px, inside the viewport). "hint-panel" and "solution-panel" don't overlap the toolbar (.toolbar),
// the HUD (.hud), the Force Analysis bar ("analysis-bar") or the free body diagram panel ("fbd-panel"); either one
// scrolls (overflow-y auto or scroll) when it is taller than the space it has. Taps on the canvas go through the guide
// to the builder, and two-finger pan and pinch move the guide with the scene. A tap outside "solution-confirm"
// cancels it. In portrait, with three hints revealed and the panel expanded, the toolbar, "level-note" and
// "hint-panel" together leave at least half the canvas's height clear below them.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { byTestId, design, toScreen, useTestBuild } from '../../support/game';
import type { Vec2 } from '../../support/hook';
import { drawnOverlay, solution } from '../../support/hook-m08';
import { nextFrame, referencePositions, showSolution, starter, toScreenAll } from '../../support/help';
import { useDesign } from '../../support/loop';
import { expectTouchable, Fingers, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';

const build = useTestBuild();
test.use(IPAD);
const ORIENTATIONS = [
  ['landscape', IPAD_LANDSCAPE],
  ['portrait', IPAD_PORTRAIT],
] as const;
type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Open level 1 by touch alone, in the given viewport. */
async function openLevel1(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.goto(build.url());
  await page.waitForFunction(() => typeof window.__bridgeTest === 'object');
  await byTestId(page, 'menu-play').tap();
  await byTestId(page, 'level-tile').first().tap();
  await expect(byTestId(page, 'hint-button')).toBeVisible();
}

async function tapHints(page: Page, n: number) {
  for (let i = 0; i < n; i++) await byTestId(page, 'hint-button').tap();
}

/** Neither help panel overlaps any of these; each scrolls if it is taller than its box. */
async function expectPanelsClear(page: Page, others: Locator[], where: string) {
  for (const id of ['hint-panel', 'solution-panel']) {
    const panel = byTestId(page, id);
    if (!(await panel.isVisible())) continue;
    const p = (await panel.boundingBox())!;
    for (const o of others) {
      if (!(await o.isVisible())) continue;
      const name = (await o.getAttribute('data-testid')) ?? (await o.getAttribute('class'));
      expect(overlap(p, (await o.boundingBox())!), `${where}: ${id} overlaps ${name}`).toBe(false);
    }
    const overflow = await panel.evaluate((el) => ({ tall: el.scrollHeight > el.clientHeight + 1, y: getComputedStyle(el).overflowY }));
    if (overflow.tall) expect(['auto', 'scroll'], `${where}: ${id} scrolls`).toContain(overflow.y);
  }
}

for (const [name, size] of ORIENTATIONS) {
  test(`AC-M8-20: iPad ${name}: every help control is at least 44 × 44 px and not cut off; the panels overlap nothing`, async ({ page }) => {
    await openLevel1(page, size);
    await expectTouchable(page, page.locator('[data-testid="hint-button"], [data-testid="solution-button"]'));
    await tapHints(page, 3);
    await expect(byTestId(page, 'hint-toggle')).toBeVisible();
    await expectTouchable(page, byTestId(page, 'hint-toggle'));

    await byTestId(page, 'solution-button').tap();
    await expect(byTestId(page, 'solution-confirm')).toBeVisible();
    for (const id of ['solution-confirm-ok', 'solution-confirm-cancel']) await expect(byTestId(page, id)).toBeVisible();
    await expectTouchable(page, page.locator('[data-testid="solution-confirm"] button'));
    await byTestId(page, 'solution-confirm-ok').tap();
    await expect(byTestId(page, 'solution-panel')).toBeVisible();
    const controls = page.locator('[data-testid="solution-panel"] :is(button, select, input)');
    expect(await controls.count(), 'the solution panel has its controls').toBeGreaterThanOrEqual(3);
    await expectTouchable(page, controls);

    const toolbar = page.locator('.toolbar');
    const hud = page.locator('.hud');
    await expectPanelsClear(page, [toolbar, hud], 'Build');

    // With Force Analysis open, and a joint's free body diagram showing.
    await useDesign(page, starter(1).reference);
    await byTestId(page, 'analysis-toggle').tap();
    await byTestId(page, 'tool-select').tap();
    const fingers = await Fingers.on(page);
    await fingers.tap(await toScreen(page, { x: 4, y: 0 }));
    await expect(byTestId(page, 'fbd-panel')).toBeVisible();
    await expectPanelsClear(page, [toolbar, hud, byTestId(page, 'analysis-bar'), byTestId(page, 'fbd-panel')], 'Force Analysis');
    await expectTouchable(page, page.locator('[data-testid="hint-button"], [data-testid="solution-button"], [data-testid="hint-toggle"]'));
    await expectTouchable(page, controls);
  });

  test(`AC-M8-20: iPad ${name}: the result panel’s buttons, Replay included, meet the touch rules with the M8 lines showing`, async ({ page }) => {
    await openLevel1(page, size);
    await tapHints(page, 1);
    await showSolution(page, 'tap');
    await byTestId(page, 'solution-load').tap();
    await byTestId(page, 'test-start').tap();
    await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
    await expect(byTestId(page, 'result-assisted')).toBeVisible();
    await expect(byTestId(page, 'result-hints')).toBeVisible();
    await expect(byTestId(page, 'result-replay')).toBeVisible();
    await expectTouchable(page, page.locator('[data-testid="result-panel"] button'));
    for (const id of ['result-assisted', 'result-hints']) {
      const b = (await byTestId(page, id).boundingBox())!;
      expect(b.x + b.width, `${id} is not cut off`).toBeLessThanOrEqual(size.width + 0.5);
      expect(b.y + b.height, `${id} is not cut off`).toBeLessThanOrEqual(size.height + 0.5);
    }
  });
}

test('AC-M8-20: taps go through the guide to the builder; two-finger pan and pinch move the guide with the scene', async ({ page }) => {
  await openLevel1(page, IPAD_LANDSCAPE);
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 4, y: 0 }, zoom: 50 }));
  await byTestId(page, 'material-wood').tap();
  await showSolution(page, 'tap');
  const fingers = await Fingers.on(page);

  // Tap, tap: a member through the guide (A1 to the guide's T1).
  await fingers.tap(await toScreen(page, { x: 0, y: 0 }));
  await fingers.tap(await toScreen(page, { x: 1, y: 1.5 }));
  expect((await design(page)).members, 'the taps reached the builder').toHaveLength(1);

  const first = starter(1);
  const pos = referencePositions(first);
  const expectGuideOnScene = async (what: string) => {
    await nextFrame(page);
    const o = (await drawnOverlay(page))!;
    expect(o, what).not.toBeNull();
    const at = await toScreenAll(page, o.joints.map((j) => pos.get(j.id)!));
    o.joints.forEach((j, i) => {
      expect(Math.abs(j.at.x - at[i].x), `${what}: ${j.id} x`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(j.at.y - at[i].y), `${what}: ${j.id} y`).toBeLessThanOrEqual(0.5);
    });
    return o;
  };
  const o0 = await expectGuideOnScene('before');
  const pan: [Vec2, Vec2] = [
    { x: 400, y: 500 },
    { x: 520, y: 500 },
  ];
  await fingers.gesture(pan, [
    { x: 460, y: 540 },
    { x: 580, y: 540 },
  ]);
  const o1 = await expectGuideOnScene('after a pan');
  expect(o1.joints[0].at, 'the guide moved').not.toEqual(o0.joints[0].at);
  const zoom0 = (await page.evaluate(() => window.__bridgeTest!.getCamera())).zoom;
  await fingers.gesture(
    [
      { x: 450, y: 500 },
      { x: 550, y: 500 },
    ],
    [
      { x: 400, y: 500 },
      { x: 600, y: 500 },
    ],
  );
  expect((await page.evaluate(() => window.__bridgeTest!.getCamera())).zoom, 'fixture check: the pinch zoomed').toBeGreaterThan(zoom0 * 1.5);
  await expectGuideOnScene('after a pinch');
  expect((await design(page)).members, 'the gestures edited nothing').toHaveLength(1);
});

test('AC-M8-20: tapping outside the confirmation cancels it', async ({ page }) => {
  await openLevel1(page, IPAD_PORTRAIT);
  const before = await design(page);
  await byTestId(page, 'solution-button').tap();
  const dialog = byTestId(page, 'solution-confirm');
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  const vp = page.viewportSize()!;
  // A point outside the dialog: below it if there's room, else above it.
  const outside = box.y + box.height + 30 < vp.height ? { x: vp.width / 2, y: vp.height - 10 } : { x: vp.width / 2, y: Math.max(5, box.y - 20) };
  const fingers = await Fingers.on(page);
  await fingers.tap(outside);
  await expect(dialog).toBeHidden();
  expect(await solution(page)).toMatchObject({ confirmOpen: false, panelOpen: false, overlayOn: false });
  await expect(byTestId(page, 'solution-panel')).toBeHidden();
  expect(await design(page), 'the tap edited nothing').toEqual(before);
});

test('AC-M8-20: iPad portrait: with all three hints showing, the toolbar, level note and hint panel leave at least half the canvas clear', async ({ page }) => {
  await openLevel1(page, IPAD_PORTRAIT);
  await tapHints(page, 3);
  await expect(byTestId(page, 'hint-panel').locator('[data-testid="hint-item"]')).toHaveCount(3);
  await expect(byTestId(page, 'hint-toggle')).toHaveText('Hide hints');
  const canvas = (await byTestId(page, 'scene-canvas').boundingBox())!;
  let bottom = canvas.y;
  for (const el of [page.locator('.toolbar'), byTestId(page, 'level-note'), byTestId(page, 'hint-panel')]) {
    if (!(await el.isVisible())) continue;
    const b = (await el.boundingBox())!;
    bottom = Math.max(bottom, b.y + b.height);
  }
  expect(canvas.y + canvas.height - bottom, `clear below them, of ${canvas.height} px`).toBeGreaterThanOrEqual(canvas.height / 2);
});
