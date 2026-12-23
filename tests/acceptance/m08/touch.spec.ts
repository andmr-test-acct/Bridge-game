// M19b1 revision, 2026-12-22: with "Why?" on hints 1 and 2 the panel can scroll, so AC-M8-20 scrolls each control into view before measuring it, and measures "Why?" too (AC-M19-11).
// M8 acceptance: hints work by touch (AC-M8-20), in iPad emulation (touch, DPR 2) in both orientations.
// Revised 2026-11-30 for AC-M13-01: "half the canvas in portrait" is dropped (portrait isn't a target since M9 decision 10); in landscape the hint panel lives in the left rail and the free scene rectangle keeps its minimum size.
//
// Contract: see hints.spec.ts, confirm.spec.ts, load.spec.ts and assisted.spec.ts. Every M8 control ("hint-button",
// "hint-toggle", "hint-guide-partial", "hint-guide-full", "solution-load", "hint-confirm-ok", "hint-confirm-cancel")
// and the result panel's buttons with the M8 lines showing meet the M12 touch rules (at least 44 × 44 px, inside the
// viewport). "hint-panel" doesn't overlap the toolbar (.toolbar), the HUD (.hud), the Force Analysis bar
// ("analysis-bar") or the free body diagram panel ("fbd-panel"), and scrolls (overflow-y auto or scroll) when it is
// taller than its box. In portrait, with all four hints revealed and the panel expanded, the toolbar, "level-note" and
// "hint-panel" leave at least half the canvas's height clear below them. Taps on the canvas go through the guide;
// two-finger pan and pinch move the guide with the scene. A tap outside "hint-confirm" cancels it.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { byTestId, design, toScreen, useTestBuild } from '../../support/game';
import type { Vec2 } from '../../support/hook';
import { drawnOverlay, hints } from '../../support/hook-m08';
import { nextFrame, referencePositions, revealTo, showGuide, starter, toScreenAll } from '../../support/help';
import { skipGuide } from '../../support/guide-flag';
import { useDesign } from '../../support/loop';
import { contains, layout } from '../../support/hook-m13';
import { expectTouchable, Fingers, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';

const build = useTestBuild();
test.use(IPAD);
const ORIENTATIONS = [
  ['landscape', IPAD_LANDSCAPE],
  ['portrait', IPAD_PORTRAIT],
] as const;
type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const HINT_CONTROLS = ['hint-button', 'hint-toggle', 'hint-guide-partial', 'hint-guide-full', 'solution-load', 'hint-why-toggle'].map((id) => `[data-testid="${id}"]`).join(', ');

/** M19b1 revision: the hint panel scrolls, so each of its controls is brought into view and then measured. */
async function expectReachable(page: Page, controls: Locator) { // M19b1 revision
  for (const c of await controls.all()) { // M19b1 revision
    if (!(await c.isVisible())) continue; // M19b1 revision
    await c.scrollIntoViewIfNeeded(); // M19b1 revision
    await expectTouchable(page, c); // M19b1 revision
  } // M19b1 revision
} // M19b1 revision

/** Open level 1 by touch alone, in the given viewport. */
async function openLevel1(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await skipGuide(page); // M19b2 revision
  await page.goto(build.url());
  await page.waitForFunction(() => typeof window.__bridgeTest === 'object');
  await byTestId(page, 'menu-play').tap();
  await byTestId(page, 'level-tile').first().tap();
  await expect(byTestId(page, 'hint-button')).toBeVisible();
}

/** The hint panel overlaps none of these, and scrolls if it is taller than its box. */
async function expectPanelClear(page: Page, others: Locator[], where: string) {
  const panel = byTestId(page, 'hint-panel');
  await expect(panel, where).toBeVisible();
  const p = (await panel.boundingBox())!;
  for (const o of others) {
    if (!(await o.isVisible())) continue;
    const name = (await o.getAttribute('data-testid')) ?? (await o.getAttribute('class'));
    expect(overlap(p, (await o.boundingBox())!), `${where}: the hint panel overlaps ${name}`).toBe(false);
  }
  const overflow = await panel.evaluate((el) => ({ tall: el.scrollHeight > el.clientHeight + 1, y: getComputedStyle(el).overflowY }));
  if (overflow.tall) expect(['auto', 'scroll'], `${where}: the hint panel scrolls`).toContain(overflow.y);
}

for (const [name, size] of ORIENTATIONS) {
  test(`AC-M8-20: iPad ${name}: every hint control and both confirmation buttons are at least 44 × 44 px and not cut off; the panel overlaps nothing`, async ({ page }) => {
    await openLevel1(page, size);
    await expectTouchable(page, byTestId(page, 'hint-button'));
    await revealTo(page, 2, 'tap');
    await byTestId(page, 'hint-button').tap();
    await expect(byTestId(page, 'hint-confirm')).toBeVisible();
    for (const id of ['hint-confirm-ok', 'hint-confirm-cancel']) await expect(byTestId(page, id)).toBeVisible();
    await expectTouchable(page, page.locator('[data-testid="hint-confirm"] button'));
    await byTestId(page, 'hint-confirm-ok').tap();
    await revealTo(page, 4, 'tap');
    for (const id of ['hint-toggle', 'hint-guide-partial', 'hint-guide-full', 'solution-load']) await expect(byTestId(page, id), id).toBeVisible();
    await expectReachable(page, page.locator(HINT_CONTROLS)); // M19b1 revision

    const toolbar = page.locator('.toolbar');
    const hud = page.locator('.hud');
    await expectPanelClear(page, [toolbar, hud], 'Build');

    // With Force Analysis open, and a joint's free body diagram showing.
    await useDesign(page, starter(1).reference);
    await byTestId(page, 'analysis-toggle').tap();
    await byTestId(page, 'tool-select').tap();
    const fingers = await Fingers.on(page);
    await fingers.tap(await toScreen(page, { x: 4, y: 0 }));
    await expect(byTestId(page, 'fbd-panel')).toBeVisible();
    await expectPanelClear(page, [toolbar, hud, byTestId(page, 'analysis-bar'), byTestId(page, 'fbd-panel')], 'Force Analysis');
    await expectReachable(page, page.locator(HINT_CONTROLS)); // M19b1 revision
  });

  test(`AC-M8-20: iPad ${name}: the result panel’s buttons, Replay included, meet the touch rules with the M8 lines showing`, async ({ page }) => {
    await openLevel1(page, size);
    await revealTo(page, 4, 'tap');
    await showGuide(page, 'full', 'tap');
    await byTestId(page, 'solution-load').tap();
    await byTestId(page, 'test-start').tap();
    await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
    await expect(byTestId(page, 'result-assisted')).toBeVisible();
    await expect(byTestId(page, 'result-hints')).toBeVisible();
    await expect(byTestId(page, 'result-replay')).toBeVisible();
    await expectTouchable(page, page.locator('[data-testid="result-panel"] button'));
    for (const id of ['result-assisted', 'result-hints']) {
      const b = (await byTestId(page, id).boundingBox())!;
      expect(b.x, `${id} is not cut off`).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width, `${id} is not cut off`).toBeLessThanOrEqual(size.width + 0.5);
      expect(b.y + b.height, `${id} is not cut off`).toBeLessThanOrEqual(size.height + 0.5);
    }
  });
}

test('AC-M8-20: taps go through the guide to the builder; two-finger pan and pinch move the guide with the scene', async ({ page }) => {
  await openLevel1(page, IPAD_LANDSCAPE);
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 4, y: 0 }, zoom: 50 }));
  await revealTo(page, 3, 'tap');
  await byTestId(page, 'tool-build').tap();
  await byTestId(page, 'material-wood').tap();
  const fingers = await Fingers.on(page);

  // Tap, tap: a member through the guide (A1 to the guide's T1).
  await fingers.tap(await toScreen(page, { x: 0, y: 0 }));
  await fingers.tap(await toScreen(page, { x: 1, y: 1.5 }));
  expect((await design(page)).members, 'the taps reached the builder').toHaveLength(1);

  const pos = referencePositions(starter(1));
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
  await revealTo(page, 2, 'tap');
  const before = await design(page);
  await byTestId(page, 'hint-button').tap();
  const dialog = byTestId(page, 'hint-confirm');
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  const vp = page.viewportSize()!;
  // A point outside the dialog: below it if there's room, else above it.
  const outside = box.y + box.height + 30 < vp.height ? { x: vp.width / 2, y: vp.height - 10 } : { x: vp.width / 2, y: Math.max(5, box.y - 20) };
  await (await Fingers.on(page)).tap(outside);
  await expect(dialog).toBeHidden();
  expect(await hints(page)).toMatchObject({ revealed: 2, confirmOpen: false, visitAssisted: false, guide: 'off' });
  expect(await design(page), 'the tap edited nothing').toEqual(before);
});

test('AC-M8-20: iPad landscape: with all four hints showing, the hint panel stays in the left rail and leaves the free scene rectangle at least 560 × 480 px (AC-M13-01, 02)', async ({ page }) => {
  await openLevel1(page, IPAD_LANDSCAPE);
  await revealTo(page, 4, 'tap');
  await expect(byTestId(page, 'hint-panel').locator('[data-testid="hint-item"]')).toHaveCount(4);
  const l = await layout(page);
  const rail = l.regions.find((r) => r.id === 'left-rail')!;
  expect(rail.open).toBe(true);
  const panel = (await byTestId(page, 'hint-panel').boundingBox())!;
  expect(contains(rail.rect, panel, 1), 'the hint panel is inside the left rail').toBe(true);
  expect(l.freeRect.width).toBeGreaterThanOrEqual(560);
  expect(l.freeRect.height).toBeGreaterThanOrEqual(480);
});

test('AC-M8-20: iPad portrait isn’t a target (M9 decision 10): with all four hints showing, nothing crashes and every hint can be reached', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openLevel1(page, IPAD_PORTRAIT);
  await revealTo(page, 4, 'tap');
  await expect(byTestId(page, 'hint-panel').locator('[data-testid="hint-item"]')).toHaveCount(4);
  const item4 = byTestId(page, 'hint-panel').locator('[data-testid="hint-item"][data-index="4"]');
  await item4.scrollIntoViewIfNeeded();
  await expect(item4).toBeVisible();
  expect(errors).toEqual([]);
});
