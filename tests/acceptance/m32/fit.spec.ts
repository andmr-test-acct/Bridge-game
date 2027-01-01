// M32: the result with its line still fits (AC-M32-05), at the three sizes. Contract: support/page.ts. That every other kind of pass
// keeps River crossing's pier clear is m24/win-panel.spec.ts, which runs unchanged.
import { expect, test, type Page } from '@playwright/test';
import { keepGuide } from '../../support/guide-flag';
import { drawnPiers } from '../../support/hook-m16';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp, useDesign } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { toResult } from '../m20/support/test-run';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, right, type Box, type View } from '../m20/support/toolbar';
import { reference, shallowFirst, wrong } from './support/bridges';
import { forcesLine, toResultOn } from './support/page';

const build = useTestBuild();
const RIVER = 'river-crossing';

const box = async (page: Page, id: string): Promise<Box> => (await byTestId(page, id).boundingBox())!;

/** For the lines about pieces (the support line may take two rows, so don't use this for it). Nothing scrolls, the line is on one row and inside the panel, and the panel is at most `widest` across. */
async function fits(page: Page, view: View, widest: number): Promise<Box> {
  const panel = byTestId(page, 'result-panel');
  await expect(forcesLine(page)).toBeVisible();
  expect(await panel.evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]), 'nothing to scroll').toEqual([0, 0]);
  const rows = await forcesLine(page).evaluate((e) => {
    const tops: number[] = [];
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent!.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 1) tops.push(r.top);
    }
    return tops.filter((t, i) => tops.findIndex((u) => Math.abs(u - t) < 6) === i).length;
  });
  expect(rows, 'the line takes one row').toBe(1);
  const p = await box(page, 'result-panel');
  const line = (await forcesLine(page).boundingBox())!;
  expect(line.x).toBeGreaterThanOrEqual(p.x);
  expect(right(line)).toBeLessThanOrEqual(right(p) + 0.5);
  expect(p.width).toBeLessThanOrEqual(widest + 0.5);
  expect(p.x).toBeGreaterThanOrEqual(0);
  expect(right(p)).toBeLessThanOrEqual(view.size.width);
  expect(bottom(p)).toBeLessThanOrEqual(view.size.height);
  return p;
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M32-05: ${view.name}: after a failure with the longest line and its link, one row, in at most 830 px`, async ({ page }) => {
      await toResultOn(page, build.url(), view, RIVER, wrong(RIVER));
      await expect(byTestId(page, 'result-see-forces'), 'fixture check: the line with the link').toBeVisible();
      await fits(page, view, 830);
    });

    for (const hints of [0, 4])
      test(`AC-M32-05: ${view.name}: after a pass of River crossing with ${hints} hints, the pier and its price tags stay clear, in at most 680 px`, async ({ page }) => {
        expect(await toResultOn(page, build.url(), view, RIVER, reference(RIVER), hints), 'fixture check').toMatchObject({ passed: true });
        // Revised 2027-01-01 (M37; the user agreed): by touch, with the two new buttons, the panel may be as wide as the screen (AC-M37-04).
        const panel = await fits(page, view, view.touch && (await byTestId(page, 'result-to-create').isVisible()) ? view.size.width : 680);
        const piers = await drawnPiers(page);
        expect(piers.filter((p) => p.state === 'bought').length, 'fixture check: a pier was bought').toBeGreaterThan(0);
        for (const p of piers) {
          if (p.state === 'bought') expect(Math.min(right(panel) - p.box.x, p.box.y + p.box.h - panel.y), `${p.id}: px covered`).toBeLessThanOrEqual(1);
          const tag = p.tagBox;
          if (tag) expect(Math.min(right(panel) - tag.x, tag.x + tag.w - panel.x, tag.y + tag.h - panel.y, bottom(panel) - tag.y), `${p.id}: its price tag`).toBeLessThanOrEqual(1);
        }
        if (hints) {
          await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
          const hint = await box(page, 'result-hints');
          for (const id of ['result-back', 'result-replay', 'result-levels']) expect(hint.y, `under ${id}`).toBeGreaterThanOrEqual(bottom(await box(page, id)) - 1);
        } else await expect(byTestId(page, 'result-hints')).toBeHidden();
      });

    test(`AC-M32-05: ${view.name}: after a pass with help and 4 hints, "Hints used" stays on the left, and nothing scrolls`, async ({ page }) => {
      expect(await toResultOn(page, build.url(), view, RIVER, { ...reference(RIVER), origin: 'solution' }, 4), 'fixture check').toMatchObject({ passed: true, assisted: true });
      await fits(page, view, 680);
      await expect(byTestId(page, 'result-assisted'), 'fixture check: the note about help').toBeVisible();
      await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
      expect(right(await box(page, 'result-hints')), 'left of the buttons').toBeLessThanOrEqual((await box(page, 'result-back')).x);
    });

    test(`AC-M32-05: ${view.name}: level 1, while the guide’s card is beside the result, the panel stays at most 680 px`, async ({ page }) => {
      keepGuide(page);
      await openApp(page, build.url());
      await startLevelById(page, 'first-crossing');
      await byTestId(page, 'guide-start').click();
      await useDesign(page, shallowFirst());
      await toResult(page, view);
      await expect(byTestId(page, 'guide-panel'), 'fixture check: the guide is there').toBeVisible();
      const panel = await box(page, 'result-panel');
      expect(panel.width).toBeLessThanOrEqual(680.5);
      await expect(forcesLine(page), 'fixture check: a piece broke, so there’s a line').toBeVisible();
      expect(await byTestId(page, 'result-panel').evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]), 'nothing to scroll').toEqual([0, 0]);
      const guide = await box(page, 'guide-panel');
      expect(Math.min(right(panel), right(guide)) - Math.max(panel.x, guide.x) > 1 && Math.min(bottom(panel), bottom(guide)) - Math.max(panel.y, guide.y) > 1, 'the guide’s card and the result don’t overlap').toBe(false);
    });
  });
