// M19b2 acceptance: the guide fits (AC-M19-21, browser part): at 1280 × 720 and 1024 × 768 every step's text is fully visible,
// the panel and rings cover no toolbar control, and the toolbar's boxes don't move.
//
// Contract: tests/acceptance/m19/support/guide.ts and tests/support/hook-m19b2.ts. "Don't move" is checked against the same
// screen with the guide skipped.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { guideRings } from '../../support/hook-m19b2';
import { useDesign } from '../../support/loop';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { expectGuide, mouseHand, openFirstCrossing, panel, test_, touchHand, type Hand } from './support/guide';
import { CLOSE, DONE, forces, OVER_LIMIT, RETEST, ROAD, TEST, TOPS, triangles, type Pointer } from './support/guide-texts';
import { toolbarBoxes, type Box, type Boxes } from './support/slice2-toolbar';

const build = useTestBuild();

const meet = (a: Box, b: Box) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;

/** Text in the panel that's cut off in width or height: by the screen, or by any box around it that hides its overflow. */
const clippedText = (page: Page) =>
  panel(page).evaluate((root) => {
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

async function expectFits(page: Page, where: string, toolbar: Boxes) {
  const vp = page.viewportSize()!;
  const box = (await panel(page).boundingBox())!;
  const rail = (await byTestId(page, 'left-rail').boundingBox())!;
  expect(box.x, where).toBeGreaterThanOrEqual(0);
  expect(box.y, where).toBeGreaterThanOrEqual(rail.y - 0.5);
  expect(box.x + box.width, where).toBeLessThanOrEqual(rail.x + rail.width + 0.5);
  expect(box.y + box.height, `${where}: inside the screen`).toBeLessThanOrEqual(vp.height + 0.5);
  expect(await clippedText(page), `${where}: text cut off`).toEqual([]);
  const rings = await guideRings(page);
  const canvas = (await byTestId(page, 'scene-canvas').boundingBox())!;
  const now = await toolbarBoxes(page);
  for (const [id, b] of Object.entries(now)) {
    expect(meet(box, b), `${where}: the panel covers ${id}`).toBe(false);
    for (const r of rings) {
      const ring = { x: canvas.x + r.screen.x - r.radius, y: canvas.y + r.screen.y - r.radius, width: 2 * r.radius, height: 2 * r.radius };
      expect(meet(ring, b), `${where}: a ring covers ${id}`).toBe(false);
    }
    const was = toolbar[id];
    if (was) for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - was[k]), `${where}: ${id} ${k} moved`).toBeLessThanOrEqual(0.5);
  }
}

async function walk(page: Page, hand: Hand, pointer: Pointer) {
  const fixture = (name: string) => useDesign(page, loadFixture(`m19/${name}.json`));
  // The toolbar with no guide, then bring the guide back.
  await byTestId(page, 'guide-skip').click();
  const toolbar = await toolbarBoxes(page);
  expect(Object.keys(toolbar).length, 'fixture check: toolbar controls').toBeGreaterThan(8);
  await byTestId(page, 'guide-again').click();
  const at = async (step: number | null, text: string) => {
    await expectGuide(page, step, text);
    await expectFits(page, text.slice(0, 30), toolbar);
  };

  await at(1, ROAD);
  await fixture('road-only');
  await at(2, TEST);
  await fixture('one-triangle');
  await hand.press('material-wood');
  await at(3, triangles(1, pointer));
  expect((await guideRings(page)).length, 'fixture check: rings').toBeGreaterThan(0);
  await fixture('loose-tops');
  await at(4, TOPS);
  expect((await guideRings(page)).length, 'fixture check: rings').toBeGreaterThan(0);
  await fixture('joined-half-metre');
  await at(5, forces(pointer));
  await hand.press('analysis-toggle');
  await hand.look({ x: 4, y: 0.5 });
  await at(6, OVER_LIMIT);
  await hand.press('analysis-toggle');
  expect(await test_(page, hand), 'fixture check: fails').toBe(false);
  await expectGuide(page, 6, CLOSE);
  await hand.press('result-back');
  await fixture('joined-1.5m');
  await at(6, RETEST);
  expect(await test_(page, hand), 'fixture check: passes').toBe(true);
  await expectGuide(page, null, DONE);
}

test('AC-M19-21: laptop 1280 × 720: every step fits and covers no toolbar control', async ({ page }) => {
  test.setTimeout(90_000);
  await openFirstCrossing(page, build.url());
  await walk(page, mouseHand(page), 'mouse');
});

test.describe('iPad (touch)', () => {
  test.use(IPAD);
  test('AC-M19-21: iPad 1024 × 768: every step fits and covers no toolbar control', async ({ page }) => {
    test.setTimeout(90_000);
    await openFirstCrossing(page, build.url(), IPAD_LANDSCAPE);
    await walk(page, await touchHand(page), 'touch');
  });
});
