// M19b2 acceptance: the beginner's path works without the guide, and following the guide gets a new player to the win
// (AC-M19-20). Real clicks and taps; no design is loaded. Needs M19b1 (the two road cards, Force Analysis by touch).
//
// Probed (npm run probe -- first-crossing --design …, 2026-12-22): the bare road ($800) and four loose triangles ($1,521) are
// mechanisms and the car falls; the tops joined at 1.5 m ($1,821) win.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, moveTo, useTestBuild } from '../../support/game';
import { guideRings } from '../../support/hook-m19b2';
import { explanation } from '../../support/hook-m09';
import { progress } from '../../support/loop';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { expectGuide, expectOutlined, guideKey, mouseHand, openFirstCrossing, panel, test_, touchHand, type Hand, type World } from './support/guide';
import { DONE, forces, RETEST, ROAD, TEST, TOPS, triangles } from './support/guide-texts';

const build = useTestBuild();

const ZIGZAG: World[] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((x) => ({ x, y: x % 2 === 0 ? 0 : 1.5 }));
const TOP_POINTS: World[] = [1, 3, 5, 7].map((x) => ({ x, y: 1.5 }));
const members = async (page: Page) => (await design(page)).members.length;
const widerGapOpen = async (page: Page) => (await progress(page)).find((l) => l.id === 'wider-gap')!.unlocked;

/** A chain of pieces through these points; ends the placement afterwards if it's still going. */
async function chain(page: Page, hand: Hand, points: World[]) {
  for (const p of points) await hand.at(p);
  if ((await editor(page)).placing) await page.keyboard.press('Escape');
}

test('AC-M19-20: without the guide: refused, road, fall, Explain, triangles, fall, Explain, tops, win, Wider gap unlocks', async ({ page }) => {
  test.setTimeout(90_000);
  await openFirstCrossing(page, build.url());
  await byTestId(page, 'guide-skip').click();
  await expect(panel(page)).toBeHidden();
  const hand = mouseHand(page);
  expect(await widerGapOpen(page)).toBe(false);

  // A road piece across the whole gap is refused.
  expect((await editor(page)).material).toBe('road');
  await hand.at({ x: 0, y: 0 });
  await moveTo(page, { x: 8, y: 0 });
  await expect.poll(async () => (await editor(page)).preview?.reason ?? '').toContain('Max length 2.0 m');
  await hand.at({ x: 8, y: 0 });
  expect(await members(page)).toBe(0);
  await page.keyboard.press('Escape');

  await hand.press('lay-road');
  expect(await members(page)).toBe(4);
  expect(await test_(page, hand), 'the car falls').toBe(false);
  await hand.press('result-explain');
  expect((await explanation(page))!.variant).toBe('bare-road');
  await hand.press('card-close'); // the panel would cover the right end of the bridge
  await hand.press('result-back');
  expect(await members(page), 'Back to build keeps the road').toBe(4);

  await hand.press('material-wood');
  await chain(page, hand, ZIGZAG);
  expect(await members(page), 'four triangles').toBe(12);
  expect(await test_(page, hand)).toBe(false);
  await hand.press('result-explain');
  expect((await explanation(page))!.variant).toBe('loose-tops');
  await hand.press('card-close'); // the panel would cover the right end of the bridge
  await hand.press('result-back');

  await chain(page, hand, TOP_POINTS);
  expect(await members(page)).toBe(15);
  expect(await test_(page, hand), 'win').toBe(true);
  expect(await widerGapOpen(page)).toBe(true);
});

test.describe('iPad (touch)', () => {
  test.use(IPAD);

  test('AC-M19-20: following only what the guide outlines, Force Analysis included, from first launch to the win', async ({ page }) => {
    test.setTimeout(90_000);
    await openFirstCrossing(page, build.url(), IPAD_LANDSCAPE);
    const hand = await touchHand(page);
    /** Tap a point the guide rings. */
    const ringed = async (p: World) => {
      await expect.poll(async () => (await guideRings(page)).map((r) => `${r.x},${r.y}`), `a ring at ${p.x},${p.y}`).toContain(`${p.x},${p.y}`);
      await hand.at(p);
    };

    await expectGuide(page, 1, ROAD);
    await expectOutlined(page, ['lay-road']);
    await hand.press('lay-road');
    await expectGuide(page, 2, TEST);
    await expectOutlined(page, ['test-start']);
    expect(await test_(page, hand)).toBe(false);
    await hand.press('result-back');

    await expectGuide(page, 3, triangles(0, 'touch'));
    await expectOutlined(page, ['material-wood']);
    await hand.press('material-wood');
    // "Tap the left support, then the ring above the road, then the next road joint. Carry on to the other side."
    await hand.at(ZIGZAG[0]);
    for (let k = 1; k < ZIGZAG.length; k += 2) {
      await ringed(ZIGZAG[k]);
      await hand.at(ZIGZAG[k + 1]);
    }
    if ((await editor(page)).placing) await hand.press('cancel-placement');

    await expectGuide(page, 4, TOPS);
    await ringed(TOP_POINTS[0]);
    for (const p of TOP_POINTS.slice(1)) await ringed(p);
    if ((await editor(page)).placing) await hand.press('cancel-placement');

    await expectGuide(page, 5, forces('touch'));
    await expectOutlined(page, ['analysis-toggle', 'test-start']);
    await hand.press('analysis-toggle');
    await hand.look({ x: 1, y: 0 });
    await expect(byTestId(page, 'member-tooltip')).toBeVisible();
    await expectGuide(page, 6, RETEST);
    await expectOutlined(page, ['test-start']);
    expect(await test_(page, hand), 'win').toBe(true);
    await expectGuide(page, null, DONE);
    expect(await guideKey(page)).toBe('done');
    expect(await widerGapOpen(page)).toBe(true);
  });
});
