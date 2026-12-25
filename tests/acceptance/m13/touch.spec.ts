// M13 acceptance: touch and size (AC-M13-24), iPad landscape only (1024 × 768, DPR 2), plus the laptop at 1280 × 800.
//
// Contract (docs/acceptance/M13-usability.md, AC-M13-24): in iPad landscape every new or moved control meets the
// 44 × 44 px rule and isn't cut off: fit-view, left-rail-toggle, hint-more, analysis-mode-scaled and -capacity,
// the strip's buttons (M23 revision), clear-confirm-structure / -everything / -cancel, and the result panel's buttons.
// Chained placement works tap by tap; a two-finger gesture during a chain stops it with nothing placed (AC-M12-12).
// At 1280 × 800 the no-overlap and minimum-space rules of AC-M13-01 and 02 hold (also checked in layout.spec.ts).
// Portrait isn't a target, but nothing may crash or stop working there.
import { expect, test, type Page } from '@playwright/test';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId, design, toScreen, useTestBuild } from '../../support/game';
import { editorM13, layout, LAPTOP } from '../../support/hook-m13';
import { revealTo, showGuide } from '../../support/help';
import { openFix } from '../../support/explain';
import { bundledLevelJson } from '../../support/level-by-id';
import { runTest, useDesign } from '../../support/loop';
import { expectTouchable, Fingers, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';
import { expectFreeAtLeast, expectLayoutClean, openAt } from '../../support/m13-browser';

const build = useTestBuild();
const touchable = (page: Page, ids: string[]) => expectTouchable(page, page.locator(ids.map((id) => `[data-testid="${id}"]`).join(', ')));

test.describe('AC-M13-24: iPad landscape', () => {
  test.use(IPAD);

  test('AC-M13-24: Fit view, the rail’s tab, More below, the colour modes, The physics, Clear’s buttons and the result panel’s buttons in both forms are finger-sized and not cut off', async ({ page }) => {
    test.setTimeout(90_000);
    await openAt(page, build.url(), IPAD_LANDSCAPE, 'first-crossing');
    await revealTo(page, 4, 'tap');
    await showGuide(page, 'full', 'tap');
    await byTestId(page, 'why-toggle').tap();
    await touchable(page, ['grid-size', 'left-rail-toggle']);
    await byTestId(page, 'grid-size').tap(); // Revised 2026-12-24 (the View button; the user agreed): Fit view is in its menu
    await touchable(page, ['fit-view']);
    await byTestId(page, 'grid-size').tap();
    if (await byTestId(page, 'hint-more').isVisible()) await touchable(page, ['hint-more']);
    await byTestId(page, 'analysis-toggle').tap();
    await touchable(page, ['analysis-mode-scaled', 'analysis-mode-capacity']);
    await byTestId(page, 'analysis-toggle').tap();
    await useDesign(page, bundledLevelJson('first-crossing').reference);
    await byTestId(page, 'clear-design').tap();
    await touchable(page, ['clear-confirm-structure', 'clear-confirm-everything', 'clear-confirm-cancel']);
    await byTestId(page, 'clear-confirm-cancel').tap();
    await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
    await runTest(page);
    await expectTouchable(page, page.locator('[data-testid="result-panel"] button'));
    await openFix(page); // M23 revision: the strip, in place of Explain and the result's compact form
    await byTestId(page, 'fix-why').tap();
    await expectTouchable(page, page.locator('[data-testid="fix-panel"] button'));
    await touchable(page, ['fix-more']);
  });

  // Added 2026-12-08 (planning, the iPad play-test): with touch on, the 44 px minimum made the toolbar wrap to three rows,
  // and the lower rows fell out of the top bar, under the canvas, where a finger can't reach them.
  test('AC-M13-24: with touch on, each toolbar control is the topmost element at its centre and inside the top bar', async ({ page }) => {
    await openAt(page, build.url(), IPAD_LANDSCAPE, 'first-crossing');
    const bar = (await page.locator('#ui .top-bar').boundingBox())!;
    expect(bar.height, 'the top bar keeps its height').toBeLessThanOrEqual(104.5);
    const controls = await page.locator('#ui .toolbar button, #ui .toolbar select, #ui .toolbar input').evaluateAll((els) =>
      els
        .map((el) => {
          const r = (el as HTMLElement).getBoundingClientRect();
          // Controls that aren't there at the moment (Cancel outside a placement, the vehicle picker outside the sandbox) are hidden.
          if (r.width === 0 || r.height === 0 || getComputedStyle(el).visibility === 'hidden') return null;
          const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return { id: el.getAttribute('data-testid') ?? el.tagName, x: r.x, y: r.y, w: r.width, h: r.height, topmost: !!top && (top === el || el.contains(top)) };
        })
        .filter((c) => c !== null),
    );
    expect(controls.length, 'fixture check: the toolbar has controls').toBeGreaterThan(5);
    for (const c of controls) {
      expect(c.topmost, `${c.id} is the topmost element at its centre`).toBe(true);
      expect(c.y, `${c.id} starts inside the top bar`).toBeGreaterThanOrEqual(bar.y - 1);
      expect(c.y + c.h, `${c.id} ends inside the top bar`).toBeLessThanOrEqual(bar.y + bar.height + 1);
    }
  });

  test('AC-M13-24: chained placement tap by tap; a two-finger gesture during a chain stops it, with nothing placed', async ({ page }) => {
    await openAt(page, build.url(), IPAD_LANDSCAPE, 'first-crossing');
    await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
    const fingers = await Fingers.on(page);
    for (const p of [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 4, y: 0 },
    ]) {
      await fingers.tap(await toScreen(page, p));
      await page.waitForTimeout(120);
    }
    expect((await design(page)).members.length, 'two members by three taps').toBe(2);
    const chain = (await editorM13(page)).chain;
    expect(chain && Math.hypot(chain.x - 4, chain.y) < 1e-6, `the chain is at (4, 0): ${JSON.stringify(chain)}`).toBe(true);
    const a = await toScreen(page, { x: 5, y: 1 });
    const b = { x: a.x + 120, y: a.y };
    await fingers.gesture([a, b], [{ x: a.x - 20, y: a.y }, { x: b.x + 20, y: b.y }]);
    const e = await editorM13(page);
    expect([e.chain, e.placing], 'the gesture stops the chain').toEqual([null, null]);
    expect((await design(page)).members.length, 'nothing placed').toBe(2);
  });

  test('AC-M13-24: iPad portrait isn’t a target, but nothing crashes or stops working there', async ({ page }) => {
    const problems = trackProblems(page);
    await openAt(page, build.url(), IPAD_PORTRAIT, 'first-crossing');
    await useDesign(page, bundledLevelJson('first-crossing').reference);
    expect((await runTest(page)).passed).toBe(true);
    await layout(page);
    expectNoProblems(problems);
  });
});

test('AC-M13-24: on the laptop at 1280 × 800 the no-overlap and minimum-space rules hold', async ({ page }) => {
  await openAt(page, build.url(), LAPTOP, 'first-crossing');
  await revealTo(page, 2);
  const l = await expectLayoutClean(page, 'laptop, Build with hints');
  expectFreeAtLeast(l, 760, 520, 'laptop, Build with the left rail');
});
