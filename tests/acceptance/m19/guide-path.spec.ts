// M19b2 acceptance: the beginner's path works without the guide, and following the guide gets a new player to the win
// (AC-M19-20). Real clicks and taps; no design is loaded. Needs M19b1 (the two road cards, Force Analysis by touch).
//
// Probed (npm run probe -- first-crossing --design …, 2026-12-22): the bare road ($800) and four loose triangles ($1,521) are
// mechanisms and the car falls; the tops joined at 1 m ($1,666) win, with the engineer's badge.
// Guide fixes revision, 2026-12-23: after a real fall the card says the road folded.
// Revised 2026-12-25 (the user's play-test: AC-M23-22 and 24): the marks are 1 m above the road (they were at 1.5 m), and the badge's card comes before the guide's last.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, design, editor, moveTo, useTestBuild } from '../../support/game';
import { guideMarks } from '../../support/hook-m19b2';
import { fixInfo } from '../../support/hook-m09';
import { FIX } from '../m23/support/fix';
import { said } from '../m23/support/fix-page';
import { progress } from '../../support/loop';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { expectGuide, expectOutlined, guideKey, mouseHand, openWelcome, panel, test_, touchHand, welcome, type Hand, type World } from './support/guide';
import { DONE, FELL, FOLDED_WOOD, FORCES, inspect, RETEST, ROAD, TEST, tops, triangles } from './support/guide-texts';

const build = useTestBuild();

const ZIGZAG: World[] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((x) => ({ x, y: x % 2 === 0 ? 0 : 1 }));
const TOP_POINTS: World[] = [1, 3, 5, 7].map((x) => ({ x, y: 1 }));
const members = async (page: Page) => (await design(page)).members.length;
const widerGapOpen = async (page: Page) => (await progress(page)).find((l) => l.id === 'wider-gap')!.unlocked;

/** A chain of pieces through these points; ends the placement afterwards if it's still going. */
async function chain(page: Page, hand: Hand, points: World[]) {
  for (const p of points) await hand.at(p);
  if ((await editor(page)).placing) await page.keyboard.press('Escape');
}

test('AC-M19-20: without the guide: refused, road, fall, Help me fix it, triangles, fall, Help me fix it, tops, win, Wider gap unlocks', async ({ page }) => {
  test.setTimeout(90_000);
  await openWelcome(page, build.url());
  await byTestId(page, 'guide-decline').click();
  await expect(welcome(page)).toBeHidden();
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
  await hand.press('result-fix'); // M23 revision: the beginner reads the strip, not Explain's card
  expect((await fixInfo(page))!.variant).toBe('bare-road');
  expect(await said(page)).toEqual([FIX.rows.bareRoad[0], FIX.rows.bareRoad[1]]);
  await hand.press('fix-back');
  expect(await members(page), 'Back to build keeps the road').toBe(4);

  await hand.press('material-wood');
  await chain(page, hand, ZIGZAG);
  expect(await members(page), 'four triangles').toBe(12);
  expect(await test_(page, hand)).toBe(false);
  await hand.press('result-fix'); // M23 revision: the beginner reads the strip, not Explain's card
  expect((await fixInfo(page))!.variant).toBe('loose-tops');
  expect(await said(page)).toEqual([FIX.rows.looseTops[2], FIX.rows.looseTops[3]]);
  await hand.press('fix-back');
  await expect(byTestId(page, 'fix-note'), 'the tip comes along').toContainText(FIX.rows.looseTops[3]);

  await chain(page, hand, TOP_POINTS);
  expect(await members(page)).toBe(15);
  expect(await test_(page, hand), 'win').toBe(true);
  expect(await widerGapOpen(page)).toBe(true);
});

test.describe('iPad (touch)', () => {
  test.use(IPAD);

  test('AC-M19-20: following only what the guide outlines, Force Analysis included, from first launch to the win', async ({ page }) => {
    test.setTimeout(90_000);
    await openWelcome(page, build.url(), IPAD_LANDSCAPE);
    const hand = await touchHand(page);
    /** Tap whatever mark the guide says is next, until none is. */
    const tapMarks = async (max: number) => {
      const tapped: string[] = [];
      for (let i = 0; i < max; i++) {
        const next = (await guideMarks(page)).find((m) => m.state === 'next');
        if (!next) break;
        await hand.at(next);
        tapped.push(`${next.x},${next.y}`);
      }
      return tapped;
    };

    await hand.press('guide-start');
    await expectGuide(page, 1, ROAD);
    await expectOutlined(page, ['lay-road']);
    await hand.press('lay-road');
    await expectGuide(page, 2, TEST);
    await expectOutlined(page, ['test-start']);
    expect(await test_(page, hand)).toBe(false);
    await expectGuide(page, null, FELL);
    await expectOutlined(page, ['result-back']);
    await hand.press('result-back');

    await expectGuide(page, 3, FOLDED_WOOD); // Guide fixes revision
    await expectOutlined(page, ['material-wood']);
    await hand.press('material-wood');
    await expectGuide(page, 3, triangles(1, 0, 'touch'));
    // Nine taps for the triangles, then four for the tops, with nothing else pressed in between: the wood ends by itself.
    expect(await tapMarks(ZIGZAG.length)).toEqual(ZIGZAG.map((p) => `${p.x},${p.y}`));
    await expectGuide(page, 4, tops(1, 'touch'));
    expect(await tapMarks(TOP_POINTS.length)).toEqual(TOP_POINTS.map((p) => `${p.x},${p.y}`));
    expect((await editor(page)).placing, 'nothing left half laid').toBeNull();

    await expectGuide(page, 5, FORCES);
    await expectOutlined(page, ['analysis-toggle', 'test-start']);
    await hand.press('analysis-toggle');
    await expectGuide(page, 5, inspect('touch'));
    await hand.look({ x: 1, y: 0 });
    await expect(byTestId(page, 'member-tooltip')).toBeVisible();
    await expectGuide(page, 6, RETEST);
    await expectOutlined(page, ['test-start']);
    expect(await test_(page, hand), 'win').toBe(true);
    // The badge's card comes first (AC-M23-24).
    await fastForwardUntil(page, () => byTestId(page, 'badge-card').isVisible(), 3_000, 100);
    await hand.press('badge-ok');
    await expectGuide(page, null, DONE);
    await expectOutlined(page, ['result-next']);
    expect(await guideKey(page)).toBe('done');
    expect(await widerGapOpen(page)).toBe(true);
  });
});
