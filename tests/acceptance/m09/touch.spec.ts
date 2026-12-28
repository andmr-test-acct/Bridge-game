// Revised 2026-12-25 (M23, Help me fix it; the user agreed): the strip and its buttons in place of Explain's panel. Its fit at every
// size, with the longest text, is m23/fix-strip.spec.ts.
// M9 acceptance: explanations by touch, in iPad landscape (AC-M9-21; decision 10: landscape only), and the same
// no-overlap rules on a laptop and a desktop screen.
//
// Contract: see explain.spec.ts, see-it.spec.ts and why.spec.ts. In iPad landscape (1024 × 768, DPR 2) every M9 control
// ("result-fix", "replay-fix", the strip's own, "why-toggle", "why-compare", "compare-close") is
// at least 44 × 44 px and not cut off. "fix-panel" fits the screen and scrolls
// (overflow-y auto or scroll) when its text is longer. The replay scrubber is at least 300 px long.
// Each "compare-pane" is at least 300 px wide; two-finger pan and pinch zoom work in either pane. iPad portrait isn't a
// target: nothing may crash there.
import { expect, test, type Page } from '@playwright/test';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId, useTestBuild } from '../../support/game';
import { compare } from '../../support/hook-m09';
import { revealTo } from '../../support/help';
import { openApp, runTest, startLevel, useDesign } from '../../support/loop';
import { expectTouchable, Fingers, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';
import { boxOf, expectPanelClear, failFixture, panel, PANEL_NEIGHBOURS } from '../../support/explain';

const build = useTestBuild();

/** The strip's size and scrolling rules, and the neighbours it mustn't overlap. */
async function expectPanelFits(page: Page, where: string) {
  const vp = page.viewportSize()!;
  const p = (await boxOf(panel(page)))!;
  expect(p.x, `${where}: inside the screen`).toBeGreaterThanOrEqual(0);
  expect(p.y, `${where}: inside the screen`).toBeGreaterThanOrEqual(0);
  expect(p.y + p.height, `${where}: fits the screen's height`).toBeLessThanOrEqual(vp.height + 0.5);
  expect(p.x + p.width).toBeLessThanOrEqual(vp.width + 0.5);
  const overflow = await panel(page).evaluate((el) => ({ tall: el.scrollHeight > el.clientHeight + 1, y: getComputedStyle(el).overflowY }));
  if (overflow.tall) expect(['auto', 'scroll'], `${where}: it scrolls`).toContain(overflow.y);
  await expectPanelClear(page, PANEL_NEIGHBOURS(page), where);
}

test.describe('AC-M9-21: iPad landscape', () => {
  test.use(IPAD);

  test('AC-M9-21: Help me fix it and the strip’s buttons are finger-sized; it fits and scrolls; the scrubber is at least 300 px; nothing overlaps it', async ({ page }) => {
    await failFixture(page, build.url(), 'long-wood-strut', IPAD_LANDSCAPE);
    await expectTouchable(page, byTestId(page, 'result-fix'));
    await byTestId(page, 'result-replay').tap();
    await expect(byTestId(page, 'replay-bar')).toBeVisible();
    await expectTouchable(page, byTestId(page, 'replay-fix'));
    const track = (await byTestId(page, 'replay-scrubber').boundingBox())!;
    expect(track.width, 'the scrubber track').toBeGreaterThanOrEqual(300);
    await byTestId(page, 'replay-fix').tap();
    await expect(panel(page)).toBeVisible();
    await expectTouchable(page, panel(page).locator('button'));
    await expectPanelFits(page, 'Try this');
    await byTestId(page, 'fix-why').tap();
    await expectTouchable(page, byTestId(page, 'fix-more'));
    await byTestId(page, 'fix-more').tap();
    await expect(byTestId(page, 'fix-physics')).toBeVisible();
    await expectPanelFits(page, 'The physics');
    await byTestId(page, 'fix-where').tap();
    await page.waitForTimeout(450); // a second tap at once is dropped (AC-M20-31)
    await byTestId(page, 'fix-more').tap();
    await expect(byTestId(page, 'fbd-panel'), 'the free body diagram').toBeVisible();
    // M23 revision (AC-M23-72; the user agreed): it's in Force Analysis's strip, which scrolls inside. Its last line can be reached.
    await byTestId(page, 'fbd-sum-y').scrollIntoViewIfNeeded();
    const fbd = (await byTestId(page, 'fbd-sum-y').boundingBox())!;
    expect((await byTestId(page, 'forces-panel').boundingBox())!.y, 'inside the strip').toBeLessThanOrEqual(fbd.y);
    const vp = page.viewportSize()!;
    expect(fbd.x).toBeGreaterThanOrEqual(0);
    expect(fbd.y + fbd.height, 'the free body diagram can be reached').toBeLessThanOrEqual(vp.height + 0.5);
  });

  test('AC-M9-21: Why this works and the compare view by touch: finger-sized controls, panes at least 300 px wide, two-finger pan and pinch in a pane', async ({ page }) => {
    await page.setViewportSize(IPAD_LANDSCAPE);
    await openApp(page, build.url());
    await startLevel(page, 1);
    await revealTo(page, 4, 'tap');
    await expectTouchable(page, byTestId(page, 'why-toggle'));
    await byTestId(page, 'why-toggle').tap();
    await expectTouchable(page, byTestId(page, 'why-compare'));
    await byTestId(page, 'why-compare').tap();
    await expect(byTestId(page, 'compare-view')).toBeVisible();
    await expectTouchable(page, byTestId(page, 'compare-close'));
    let c = (await compare(page))!;
    for (const p of c.panes) expect(p.rect.width, `${p.side} pane width`).toBeGreaterThanOrEqual(300);

    const fingers = await Fingers.on(page);
    const r = c.panes[0].rect;
    const mid = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    const before = c.panes[0].camera;
    await fingers.gesture(
      [
        { x: mid.x - 40, y: mid.y },
        { x: mid.x + 40, y: mid.y },
      ],
      [
        { x: mid.x - 10, y: mid.y + 30 },
        { x: mid.x + 70, y: mid.y + 30 },
      ],
    );
    c = (await compare(page))!;
    expect(c.panes[0].camera.center, 'a two-finger pan').not.toEqual(before.center);
    const zoom = c.panes[1].camera.zoom;
    const r2 = c.panes[1].rect;
    const m2 = { x: r2.x + r2.width / 2, y: r2.y + r2.height / 2 };
    await fingers.gesture(
      [
        { x: m2.x - 30, y: m2.y },
        { x: m2.x + 30, y: m2.y },
      ],
      [
        { x: m2.x - 90, y: m2.y },
        { x: m2.x + 90, y: m2.y },
      ],
    );
    c = (await compare(page))!;
    expect(c.panes[1].camera.zoom, 'a pinch zoom').toBeGreaterThan(zoom * 1.5);
    await byTestId(page, 'compare-close').tap();
    await expect(byTestId(page, 'compare-view')).toBeHidden();
  });
});

test.describe('AC-M9-21: iPad portrait isn’t a target, but nothing crashes', () => {
  test.use(IPAD);

  test('AC-M9-21: iPad portrait: Help me fix it, Why this works and the compare view work without errors', async ({ page }) => {
    const problems = trackProblems(page);
    await page.setViewportSize(IPAD_PORTRAIT);
    await openApp(page, build.url());
    await startLevel(page, 1);
    await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
    expect((await runTest(page)).passed).toBe(false);
    await byTestId(page, 'result-fix').tap();
    await expect(panel(page)).toBeVisible();
    await byTestId(page, 'fix-back').scrollIntoViewIfNeeded();
    await byTestId(page, 'fix-back').tap();
    await revealTo(page, 4, 'tap');
    await byTestId(page, 'why-toggle').scrollIntoViewIfNeeded();
    await byTestId(page, 'why-toggle').tap();
    await byTestId(page, 'why-compare').scrollIntoViewIfNeeded();
    await byTestId(page, 'why-compare').tap();
    await expect(byTestId(page, 'compare-view')).toBeVisible();
    await byTestId(page, 'compare-close').scrollIntoViewIfNeeded();
    await byTestId(page, 'compare-close').tap();
    expect(problems.pageErrors).toEqual([]);
  });
});

for (const size of [
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
]) {
  test(`AC-M9-21: at ${size.width} × ${size.height}, the same no-overlap rules hold`, async ({ page }) => {
    const problems = trackProblems(page);
    await failFixture(page, build.url(), 'long-wood-strut', size);
    await byTestId(page, 'result-fix').click();
    await expect(panel(page)).toBeVisible();
    for (const step of ['where', 'why', 'rewatch', 'try']) {
      await byTestId(page, `fix-${step}`).click();
      await expectPanelFits(page, step);
    }
    expectNoProblems(problems);
  });
}
