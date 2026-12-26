// One hint at a time from Help me fix it, on the screen (AC-M23-54, 61). Contract: support/fix-page.ts. When each shows, and what it spends, is
// clear-hints.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { hints } from '../../support/hook-m08';
import { expectTouchable } from '../../support/touch';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { toResult } from '../m20/support/test-run';
import { CLEAR } from './support/clear';
import { failOn, levelOf, openFix, pause, wrong } from './support/fix-page';
import { cutOffIn } from './support/page';
import { hintLeft } from '../../support/hint-label'; // M23 revision (AC-M23-88)

const build = useTestBuild();
const RIVER = 'river-crossing';
const { text } = (levelOf(RIVER) as unknown as { hints: { text: string[] } }).hints;
const items = (page: Page) => byTestId(page, 'hint-item');
/** Hint `n` is whole in the panel, or shows from its first line when it's taller. */
const inView = (page: Page, n: number) =>
  byTestId(page, 'hint-panel').evaluate((p, n) => {
    const [box, item] = [p.getBoundingClientRect(), p.querySelector(`[data-testid="hint-item"][data-index="${n}"]`)!.getBoundingClientRect()];
    return item.top >= box.top - 1 && (item.bottom <= Math.min(box.bottom, innerHeight) + 1 || item.top - box.top < 60);
  }, n);

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-54: ${view.name}: hint 1 only, then hint 2 too, then both again with none spent; each button fits`, async ({ page }) => {
      test.setTimeout(90_000);
      await failOn(page, build.url(), view, RIVER, wrong(RIVER), 2);
      for (const [i, label] of CLEAR.hintButtons.slice(0, 4).entries()) {
        if (i) {
          // Folded away, the panel comes back.
          if (i === 3) {
            await press(page, view, 'left-rail-toggle');
            await expect(byTestId(page, 'hint-panel')).toBeHidden();
          }
          await pause(page, view);
          await toResult(page, view);
        }
        await openFix(page, view);
        const more = byTestId(page, 'fix-more');
        await expect(more).toHaveText(label);
        expect(await cutOffIn(page, 'fix-panel'), label).toEqual([]);
        if (view.touch) await expectTouchable(page, byTestId(page, 'fix-panel').locator('button'));
        await pause(page, view);
        if (view === LAPTOP) {
          await more.focus(); // AC-M23-61: by keyboard
          await page.keyboard.press('Enter');
        } else await press(page, view, 'fix-more');
        const shown = Math.min(i + 1, 2);
        await expect(byTestId(page, 'hint-panel'), label).toBeVisible();
        await expect(items(page), label).toHaveCount(shown);
        for (let n = 1; n <= shown; n++) await expect(items(page).nth(n - 1)).toContainText(text[n - 1]);
        if (shown < 2) await expect(byTestId(page, 'hint-panel'), 'nothing of hint 2').not.toContainText(text[1]);
        await expect.poll(() => inView(page, shown), `${label}: in view`).toBe(true);
        await expect(byTestId(page, 'hint-confirm')).toBeHidden();
        await expect(byTestId(page, 'hint-button')).toHaveText(hintLeft(4 - shown));
        expect(await hints(page)).toMatchObject({ revealed: shown, guide: 'off', visitAssisted: false });
      }
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-54: in a window too short for both hints, hint 2 is scrolled to', async ({ page }) => {
    const short: View = { ...LAPTOP, name: 'short window', size: { width: 1280, height: 480 } };
    await page.setViewportSize(short.size);
    await failOn(page, build.url(), short, RIVER, wrong(RIVER), 2);
    for (const n of [1, 2]) {
      if (n > 1) await toResult(page, short);
      await openFix(page, short);
      await press(page, short, 'fix-more');
      await expect(items(page)).toHaveCount(n);
      await expect.poll(() => inView(page, n), `hint ${n} is in view`).toBe(true);
    }
    expect(await byTestId(page, 'hint-panel').evaluate((p) => p.scrollHeight > p.clientHeight + 40 && p.scrollTop > 0), 'fixture check: there’s more than fits').toBe(true);
  });

  test('AC-M23-54: opening the strip, closing it and leaving spend nothing; hint 1 stays there to read in Build', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, RIVER, wrong(RIVER), 2);
    await openFix(page, LAPTOP);
    await press(page, LAPTOP, 'fix-more');
    await expect(items(page)).toHaveCount(1);
    await toResult(page, LAPTOP);
    for (const close of ['fix-close', 'fix-back'] as const) {
      await openFix(page, LAPTOP);
      await press(page, LAPTOP, close);
    }
    await expect(items(page), 'back in Build').toHaveCount(1);
    await press(page, LAPTOP, 'hint-toggle');
    await press(page, LAPTOP, 'hint-toggle');
    await press(page, LAPTOP, 'levels-button');
    await page.locator(`[data-testid="level-tile"][data-level-id="${RIVER}"]`).click();
    await expect(items(page), 'and after leaving the level').toHaveCount(1);
    expect(await hints(page)).toMatchObject({ revealed: 1 });
  });
});
