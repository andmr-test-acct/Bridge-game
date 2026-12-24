// M19b2 acceptance: the guide fits (AC-M19-21, browser part; revised 2026-12-23 after the play-test): at 1280 × 720 and 1024 × 768
// every step's text is fully visible; the card covers no toolbar control, Force Analysis bar, hint, result or test bar, nor the
// bridge from the lower supports to 2 m above the road; the marks cover no toolbar control; and the toolbar's boxes don't move.
//
// Contract: tests/acceptance/m19/support/guide.ts and tests/support/hook-m19b2.ts. "Don't move" is checked against the same
// screen with the guide skipped.
// Guide fixes revision, 2026-12-23: the new texts; Skip is measured wherever it shows, and is gone beside a pass (AC-M19-18).
import { expect, test, type Locator, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { guideMarks } from '../../support/hook-m19b2';
import { useDesign } from '../../support/loop';
import { expectTouchable, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { expectGuide, mouseHand, openWelcome, panel, screenOf, test_, touchHand, welcome, type Hand } from './support/guide';
import { clearNote, CLOSE, DONE, DONE_PLAIN, FELL, FOLDED_WOOD, FORCES, inspect, OVER_LIMIT, RETEST, ROAD, stopNote, stuck, stuckTops, TEST, tops, triangles, type Pointer } from './support/guide-texts';
import { toolbarBoxes, type Box, type Boxes } from './support/slice2-toolbar';

const build = useTestBuild();

const meet = (a: Box, b: Box) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;

/** Text in a card that's cut off in width or height: by the screen, or by any box around it that hides its overflow. */
const clippedText = (card: Locator) =>
  card.evaluate((root) => {
    const out: string[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent!.trim();
      if (!text) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        let cut = r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
        for (let e = node.parentElement; e && !cut; e = e.parentElement) {
          const style = getComputedStyle(e);
          const box = e.getBoundingClientRect();
          if (style.overflowX !== 'visible') cut = r.left < box.left - 1 || r.right > box.right + 1;
          if (!cut && style.overflowY !== 'visible') cut = r.top < box.top - 1 || r.bottom > box.bottom + 1;
        }
        if (cut) {
          out.push(text);
          break;
        }
      }
    }
    return out;
  });

/** What the card must never cover, besides the toolbar, when it's showing. */
const PANELS = ['analysis-bar', 'hint-panel', 'result-panel', 'sim-bar', 'message'];

async function expectFits(page: Page, where: string, toolbar: Boxes, card = panel(page)) {
  const vp = page.viewportSize()!;
  const box = (await card.boundingBox())!;
  expect(box.x, where).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, `${where}: inside the screen`).toBeLessThanOrEqual(vp.width + 0.5);
  expect(box.y + box.height, `${where}: inside the screen`).toBeLessThanOrEqual(vp.height + 0.5);
  expect(await clippedText(card), `${where}: text cut off`).toEqual([]);
  const now = await toolbarBoxes(page);
  const canvas = (await byTestId(page, 'scene-canvas').boundingBox())!;
  const marks = (await guideMarks(page)).map((m) => ({ x: canvas.x + m.screen.x - m.radius, y: canvas.y + m.screen.y - m.radius, width: 2 * m.radius, height: 2 * m.radius }));
  // M20b revision: beside a result the toolbar isn't shown (AC-M20-28).
  for (const [id, b] of (await byTestId(page, 'test-start').isVisible()) ? Object.entries(now) : []) {
    expect(meet(box, b), `${where}: the card covers ${id}`).toBe(false);
    for (const mark of marks) expect(meet(mark, b), `${where}: a mark covers ${id}`).toBe(false);
    const was = toolbar[id];
    if (was) for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - was[k]), `${where}: ${id} ${k} moved`).toBeLessThanOrEqual(0.5);
  }
  for (const id of PANELS) {
    const p = byTestId(page, id);
    if ((await p.count()) && (await p.isVisible())) expect(meet(box, (await p.boundingBox())!), `${where}: the card covers ${id}`).toBe(false);
  }
  for (const mark of marks) expect(meet(box, mark), `${where}: the card covers a mark`).toBe(false);
  if (!(await byTestId(page, 'result-panel').isVisible())) {
    const [a, b] = [await screenOf(page, { x: 0, y: 2 }), await screenOf(page, { x: 8, y: -2 })];
    expect(meet(box, { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y }), `${where}: the card covers the bridge`).toBe(false);
  }
}

async function walk(page: Page, hand: Hand, pointer: Pointer) {
  const fixture = (name: string) => useDesign(page, loadFixture(`m19/${name}.json`));
  // The toolbar with no guide, then bring the guide back.
  await byTestId(page, 'guide-decline').click();
  const toolbar = await toolbarBoxes(page);
  expect(Object.keys(toolbar).length, 'fixture check: toolbar controls').toBeGreaterThan(8);
  await byTestId(page, 'guide-again').click();
  // Guide fixes revision: Skip is measured at every step it shows on, not after the win, where it's hidden.
  const skip = byTestId(page, 'guide-skip');
  let skips = 0;
  const at = async (step: number | null, text: string) => {
    await expectGuide(page, step, text);
    await expectFits(page, text.slice(0, 30), toolbar);
    if (text === DONE || text === DONE_PLAIN) await expect(skip, 'no Skip beside a pass').toBeHidden();
    else {
      await expect(skip, `Skip at "${text.slice(0, 30)}"`).toBeVisible();
      if (pointer === 'touch') {
        await expectTouchable(page, skip);
        skips++;
      }
    }
  };

  await at(1, ROAD);
  await fixture('road-only');
  await at(2, TEST);
  expect(await test_(page, hand), 'fixture check: fails').toBe(false);
  await at(null, FELL);
  await hand.press('result-back');
  await at(3, FOLDED_WOOD); // Guide fixes revision
  await fixture('one-triangle');
  await hand.press('material-wood');
  await at(3, triangles(1, 1, pointer));
  expect(await guideMarks(page), 'fixture check: marks').toHaveLength(3);
  // The longest card: a step and the line on how to stop.
  await hand.at({ x: 2, y: 0 });
  await expect(panel(page)).toContainText(stopNote(pointer));
  await at(3, triangles(2, 1, pointer));
  await hand.press('cancel-placement');
  // Guide fixes revision: a piece started where it doesn't help, with the line about Clear.
  await hand.at({ x: 6, y: 0 });
  await expect(panel(page)).toContainText(clearNote(pointer));
  await at(3, stuck(1, 1, pointer));
  await hand.press('cancel-placement');
  await fixture('loose-tops');
  await at(4, tops(1, pointer));
  expect(await guideMarks(page), 'fixture check: marks').toHaveLength(4);
  await hand.at({ x: 2, y: 0 }); // Guide fixes revision
  await expect(panel(page)).toContainText(clearNote(pointer));
  await at(4, stuckTops(1, pointer));
  await hand.press('cancel-placement');
  await hand.press('hint-button');
  await expect(byTestId(page, 'hint-panel'), 'fixture check: a hint is open').toBeVisible();
  await at(4, tops(1, pointer));

  await fixture('joined-1.5m');
  await at(5, FORCES);
  await hand.press('analysis-toggle');
  await at(5, inspect(pointer));
  // Inspected on this bridge, not the 0.5 m one: there every point is within a finger of a joint (revised 2026-12-23, agreed).
  await hand.look({ x: 4, y: 1.5 });
  await at(6, RETEST);
  await fixture('joined-half-metre');
  await at(6, OVER_LIMIT);
  await hand.press('analysis-toggle');
  expect(await test_(page, hand), 'fixture check: fails').toBe(false);
  await at(null, CLOSE);
  await hand.press('result-back');
  await fixture('joined-1.5m');
  await at(6, RETEST);
  expect(await test_(page, hand), 'fixture check: passes').toBe(true);
  await at(null, DONE);
  // Guide fixes revision: the shorter "done", for a bridge that passes without triangles on the road.
  await hand.press('result-back');
  await byTestId(page, 'guide-again').click();
  await fixture('no-triangles');
  expect(await test_(page, hand), 'fixture check: passes').toBe(true);
  await at(null, DONE_PLAIN);
  if (pointer === 'touch') expect(skips, 'fixture check: Skip was measured').toBeGreaterThan(8);
}

/** The welcome card: whole, off the toolbar, and out of the way of nothing else yet, since nothing is built. */
async function welcomeFits(page: Page) {
  const box = (await welcome(page).boundingBox())!;
  const vp = page.viewportSize()!;
  expect(await clippedText(welcome(page))).toEqual([]);
  expect(box.x >= 0 && box.x + box.width <= vp.width && box.y + box.height <= vp.height, 'inside the screen').toBe(true);
  for (const [id, b] of Object.entries(await toolbarBoxes(page))) expect(meet(box, b), `the welcome card covers ${id}`).toBe(false);
}

test('AC-M19-21: laptop 1280 × 720: every step fits and covers nothing you need', async ({ page }) => {
  test.setTimeout(90_000);
  await openWelcome(page, build.url());
  await welcomeFits(page);
  await walk(page, mouseHand(page), 'mouse');
});

test.describe('iPad (touch)', () => {
  test.use(IPAD);
  test('AC-M19-21: iPad 1024 × 768: every step fits and covers nothing you need, and its buttons are big enough to tap', async ({ page }) => {
    test.setTimeout(90_000);
    await openWelcome(page, build.url(), IPAD_LANDSCAPE);
    await welcomeFits(page);
    await expectTouchable(page, welcome(page).locator('button'));
    const hand = await touchHand(page);
    await walk(page, hand, 'touch'); // Guide fixes revision: Skip is measured inside, before the win
  });
});
