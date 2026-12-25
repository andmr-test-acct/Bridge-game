// M23 slice 2: the offer of a hint, on the screen (AC-M23-16). Contract: support/page.ts. When it's made is s2-finding.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { expectTouchable } from '../../support/touch';
import { kept, RIVER, roadOnly } from '../m17/support/engineer';
import { toResult } from '../m20/support/test-run';
import { contextOf, controlBoxes, IPAD_VIEW, LAPTOP, press, type View } from '../m20/support/toolbar';
import { box, covers, cutOffIn, hide, inside, moving, openLevelAs, outlined, slowFrames, wait, words } from './support/page';
import { SLICE_2 } from './support/words';

const build = useTestBuild();
const offer = (page: Page) => byTestId(page, 'hint-offer');
const lose = async (page: Page, view: View) => {
  await useDesign(page, roadOnly(kept(RIVER)));
  await toResult(page, view);
  await expect(offer(page), 'not beside the result').toBeHidden();
  await press(page, view, 'result-back');
  if (view.touch) await page.waitForTimeout(450); // a second tap at once is dropped (AC-M20-31)
};

for (const view of [LAPTOP, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-16: ${view.name}: after three losses it’s offered, clear of the toolbar, with a still outline on Hint; "Not now" closes it`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, RIVER, { seen: RIVER });
      for (const n of ['one', 'two']) { // M23 revision: was two losses
        await lose(page, view);
        await expect(offer(page), n).toBeHidden();
      }
      await lose(page, view);
      await expect(offer(page)).toBeVisible();
      const { title, text, close } = SLICE_2.offer;
      expect(await words(page, 'hint-offer')).toBe(`${title} ${text} ${close}`);
      expect(await cutOffIn(page, 'hint-offer')).toEqual([]);
      const b = await box(page, 'hint-offer');
      expect(inside(b, { x: 0, y: 0, ...view.size })).toBe(true);
      expect(Object.entries(await controlBoxes(page)).filter(([, c]) => covers(b, c)), 'it covers no control').toEqual([]);
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      expect(await outlined(page)).toEqual(['hint-button']);
      expect(await moving(page, ['hint-button', 'hint-offer'])).toEqual([]);
      if (view.touch) await expectTouchable(page, offer(page).locator('button'));
      await press(page, view, 'hint-offer-close');
      await expect(offer(page)).toBeHidden();
      expect(await outlined(page)).toEqual([]);
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-16: after three minutes of building; time out of sight doesn’t count; pressing Hint closes it and shows hint 1', async ({ page }) => {
    await slowFrames(page);
    await openLevelAs(page, build.url(), LAPTOP, RIVER, { seen: RIVER });
    /** Building away: a key every 20 seconds. */
    const buildFor = async (seconds: number) => {
      for (let t = 0; t < seconds; t += 20) {
        await page.keyboard.press('Shift');
        await wait(page, 20_000);
      }
    };
    await buildFor(80);
    // Short times away, each soon after a press, so that the rule about a minute without a touch doesn't cover for this one.
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Shift');
      await hide(page, true);
      await wait(page, 40_000);
      await hide(page, false);
      await wait(page, 500);
    }
    await buildFor(80);
    await expect(offer(page), '2 min 40 s, and 4 min out of sight').toBeHidden();
    await buildFor(40);
    await expect(offer(page), '3 min 20 s').toBeVisible();
    await byTestId(page, 'hint-button').click();
    await expect(offer(page)).toBeHidden();
    await expect(byTestId(page, 'hint-panel')).toBeVisible();
    expect(await outlined(page)).toEqual([]);
  });
});
