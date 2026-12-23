// Guide fixes acceptance, browser part (AC-M19-18, revised 2026-12-23; docs/ideas/guide-fixes-criteria.md): a piece started where
// it doesn't help, stopped by Esc or Cancel; the line about Clear; and a win without triangles, with no Skip.
//
// Contract: tests/acceptance/m19/support/guide.ts and tests/support/hook-m19b2.ts. No new test IDs: "guide-skip" stays in the
// page, hidden beside a pass. guide-fixes.test.ts fixes every text; these check that the screen follows.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, loadFixture, useTestBuild } from '../../support/game';
import { guideMarks, markList } from '../../support/hook-m19b2';
import { useDesign } from '../../support/loop';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { expectGuide, expectOutlined, mouseHand, openFirstCrossing, panel, test_, touchHand } from './support/guide';
import { clearNote, DONE_PLAIN, FOLDED_WOOD, FORCES_OTHER, stuck, stuckTops, tops, triangles, type Pointer } from './support/guide-texts';

const build = useTestBuild();
const fixture = (page: Page, name: string) => useDesign(page, loadFixture(`m19/${name}.json`));
const isPlacing = async (page: Page) => !!(await editor(page)).placing;
const nextMarks = async (page: Page) => (await guideMarks(page)).filter((m) => m.state === 'next').map((m) => `${m.n}@${m.x},${m.y}`);

/** The card while stuck: the text, the second line (or none), and no mark next. */
async function expectStuck(page: Page, step: number, text: string, note: Pointer | null) {
  await expectGuide(page, step, text);
  if (note) await expect(panel(page)).toContainText(clearNote(note));
  else await expect(panel(page)).not.toContainText('Want to start again?');
  await expect(panel(page)).not.toContainText('To stop laying wood');
  await expect.poll(() => nextMarks(page)).toEqual([]);
  expect(await isPlacing(page), 'fixture check: wood is being laid').toBe(true);
}

test('AC-M19-18: by mouse, a wrong start says to press Esc and where to start, in triangles and tops; Clear keeps the road', async ({ page }) => {
  test.setTimeout(60_000);
  await openFirstCrossing(page, build.url());
  const hand = mouseHand(page);
  await hand.press('lay-road');
  expect(await test_(page, hand), 'fixture check: the bare road fails').toBe(false);
  await expect(byTestId(page, 'guide-skip'), 'Skip is there beside a fall').toBeVisible();
  await hand.press('result-back');
  await expectGuide(page, 3, FOLDED_WOOD);
  await hand.press('material-wood');
  await expectGuide(page, 3, triangles(1, 0));

  // Point 3 of the second road piece, on a bare road: no line about Clear.
  await hand.at({ x: 4, y: 0 });
  await expectStuck(page, 3, stuck(1, 0), null);
  await expect(panel(page).locator('b', { hasText: 'Esc' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expectGuide(page, 3, triangles(1, 0));
  await expect.poll(() => nextMarks(page)).toEqual(['1@0,0']);

  // One leg, stop, then 1 again: there's wood now.
  await hand.at({ x: 0, y: 0 });
  await hand.at({ x: 1, y: 1.5 });
  await page.keyboard.press('Escape');
  const before = await design(page);
  await hand.at({ x: 0, y: 0 });
  await expectStuck(page, 3, stuck(2, 0), 'mouse');
  await expect(panel(page).locator('b', { hasText: 'Clear' })).toBeVisible();
  await expect(byTestId(page, 'clear-design'), 'offered, not outlined').not.toHaveAttribute('data-guide', 'true');
  await page.keyboard.press('Escape');
  expect(await design(page), 'Esc takes no wood away').toEqual(before);
  await expect.poll(() => nextMarks(page)).toEqual(['2@1,1.5']);

  // Clear, keeping the road.
  await hand.at({ x: 0, y: 0 });
  await expectStuck(page, 3, stuck(2, 0), 'mouse');
  await hand.press('clear-design');
  expect(await isPlacing(page), 'Clear stops the piece').toBe(false);
  await hand.press('clear-confirm-structure');
  expect((await design(page)).members.map((m) => m.material)).toEqual(['road', 'road', 'road', 'road']);
  await expectGuide(page, 3, triangles(1, 0));
  await expect(panel(page)).not.toContainText('Want to start again?');

  await fixture(page, 'loose-tops');
  await expectGuide(page, 4, tops(1));
  await hand.at({ x: 2, y: 0 });
  await expectStuck(page, 4, stuckTops(1), 'mouse');
  await page.keyboard.press('Escape');
  await expectGuide(page, 4, tops(1));
  await expect.poll(() => markList(page)).toEqual(['1@1,1.5 next', '2@3,1.5 later', '3@5,1.5 later', '4@7,1.5 later']);
});

test.describe('iPad (touch)', () => {
  test.use(IPAD);

  test('AC-M19-18: by touch, a wrong start says to tap Cancel and where to start, in triangles and tops', async ({ page }) => {
    await openFirstCrossing(page, build.url(), IPAD_LANDSCAPE);
    const hand = await touchHand(page);
    await fixture(page, 'one-triangle');
    await hand.press('material-wood');
    await expectGuide(page, 3, triangles(1, 1, 'touch'));
    const before = await design(page);
    await hand.at({ x: 6, y: 0 });
    await expectStuck(page, 3, stuck(1, 1, 'touch'), 'touch');
    await expectOutlined(page, ['cancel-placement']);
    await hand.press('cancel-placement');
    expect(await design(page), 'Cancel takes no wood away').toEqual(before);
    await expectGuide(page, 3, triangles(1, 1, 'touch'));
    await expect.poll(() => nextMarks(page)).toEqual(['1@2,0']);

    await fixture(page, 'loose-tops');
    await expectGuide(page, 4, tops(1, 'touch'));
    await hand.at({ x: 2, y: 0 });
    await expectStuck(page, 4, stuckTops(1, 'touch'), 'touch');
    await expectOutlined(page, ['cancel-placement']);
    await hand.press('cancel-placement');
    await expectGuide(page, 4, tops(1, 'touch'));
    await expect.poll(() => nextMarks(page)).toEqual(['1@1,1.5']);
  });
});

test('AC-M19-18: a win with no triangles on the road: no word about triangles, and no Skip beside it', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await fixture(page, 'no-triangles');
  await expectGuide(page, 5, FORCES_OTHER);
  await expect(byTestId(page, 'guide-skip'), 'there until you pass').toBeVisible();
  const hand = mouseHand(page);
  expect(await test_(page, hand), 'fixture check: it passes').toBe(true);
  await expectGuide(page, null, DONE_PLAIN);
  await expect(panel(page)).not.toContainText('Triangles');
  await expect(byTestId(page, 'guide-skip')).toBeHidden();
  await expect(byTestId(page, 'guide-skip'), 'hidden, not taken away').toBeAttached();
  await expectOutlined(page, ['result-next']);
  await hand.press('result-back');
  await expect(panel(page), 'the finished card goes with the result').toBeHidden();
});
