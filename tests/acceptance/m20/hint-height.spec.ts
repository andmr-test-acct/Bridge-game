// M20b acceptance: the hint panel is only as tall as its text (AC-M20-35). That a new hint, hint 4's buttons and "Why this works" scroll into
// view is AC-M13-05's and AC-M14-35's (m13/layout, m14/hints-show), and still holds.
//
// Contract: "hint-panel" in the left rail, under "level-note". Its height is its content's, up to the bottom of the screen; then it scrolls.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { nextFrame, revealTo, showGuide } from '../../support/help';
import { startLevelById } from '../../support/level-by-id';
import { openApp } from '../../support/loop';
import { layout } from '../../support/hook-m13';
import { useProfileOn } from '../../support/hook-m20';
import { camera, withBests } from './support/test-run';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type Box, type View } from './support/toolbar';

const build = useTestBuild();
const how = (view: View) => (view.touch ? ('tap' as const) : ('click' as const));

/** The panel's box, the space left under its last visible line or button, and whether it scrolls. */
async function panelNow(page: Page) {
  await nextFrame(page);
  return byTestId(page, 'hint-panel').evaluate((p) => {
    const r = p.getBoundingClientRect();
    const last = Math.max(...[...p.querySelectorAll<HTMLElement>('p, li, button, .hint-head')].filter((e) => e.offsetParent !== null).map((e) => e.getBoundingClientRect().bottom));
    return { x: r.x, y: r.y, width: r.width, height: r.height, spare: r.bottom - last, scrolls: p.scrollHeight > p.clientHeight + 1 };
  });
}
const free = async (page: Page) => (await layout(page)).freeRect;

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M20-35: ${view.name}: it ends with its text, grows downwards, then scrolls; the bridge doesn’t move, and the scene is free below it`, async ({ page }) => {
      await useProfileOn(page, withBests());
      await openApp(page, build.url());
      await startLevelById(page, 'river-crossing');
      await revealTo(page, 1, how(view));
      const still = { camera: await camera(page), free: await free(page) };
      const seen: Record<string, Awaited<ReturnType<typeof panelNow>>> = {};
      const look = async (state: string) => {
        const now = (seen[state] = await panelNow(page));
        const first = seen['one hint'];
        expect(Math.abs(now.y - first.y) + Math.abs(now.x - first.x) + Math.abs(now.width - first.width), `${state}: its top and width stay`).toBeLessThanOrEqual(0.5);
        expect(bottom(now), `${state}: on screen`).toBeLessThanOrEqual(view.size.height + 0.5);
        if (!now.scrolls) expect(now.spare, `${state}: it ends with its text`).toBeLessThanOrEqual(12);
        expect({ camera: await camera(page), free: await free(page) }, `${state}: the scene stays`).toEqual(still);
        return now;
      };

      const one = await look('one hint');
      expect(one.scrolls, 'one hint fits').toBe(false);
      const note = (await byTestId(page, 'level-note').boundingBox()) as Box;
      expect(one.y, 'under the description').toBeGreaterThanOrEqual(bottom(note));
      expect(bottom(one), 'well above the bottom of the screen').toBeLessThan(view.size.height - 100);

      // The space below is the scene: the wheel zooms it there, and it gets every press.
      const below = { x: one.x + one.width / 2, y: (bottom(one) + view.size.height) / 2 };
      expect(await page.evaluate((p) => document.elementFromPoint(p.x, p.y)?.tagName, below)).toBe('CANVAS');

      await byTestId(page, 'hint-why-toggle').first()[how(view)]();
      const why = await look('"Why?" open');
      expect(why.height).toBeGreaterThan(one.height + 20);
      await byTestId(page, 'hint-why-toggle').first()[how(view)]();
      expect((await look('"Why?" closed again')).height).toBeCloseTo(one.height, 0);

      await press(page, view, 'hint-toggle');
      const hidden = await look('hints hidden');
      const toggle = (await byTestId(page, 'hint-toggle').boundingBox()) as Box;
      expect(hidden.height - toggle.height, 'one button high').toBeLessThanOrEqual(14);
      await press(page, view, 'hint-toggle');

      await revealTo(page, 2, how(view));
      expect((await look('two hints')).height).toBeGreaterThan(one.height + 20);

      await revealTo(page, 4, how(view));
      await showGuide(page, 'full', how(view));
      await press(page, view, 'why-toggle');
      const all = await look('all four, with "Why this works"');
      expect(all.scrolls, 'more than fits').toBe(true);
      expect(view.size.height - bottom(all), 'at its full height').toBeLessThanOrEqual(8);
      await byTestId(page, 'hint-panel').evaluate((e) => e.scrollTo({ top: 0 }));
      await expect(byTestId(page, 'hint-more')).toBeVisible();
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));
  // Revised 2026-12-29 (M27: the Stone arch has no grid message now; the user agreed)
  test('AC-M20-35: under the Stone viaduct’s grid message too, it’s as tall as its text', async ({ page }) => {
    await useProfileOn(page, withBests());
    await openApp(page, build.url());
    await startLevelById(page, 'stone-viaduct');
    await expect(byTestId(page, 'grid-note'), 'fixture check: the message is there').toBeVisible();
    await revealTo(page, 1);
    const now = await panelNow(page);
    expect(now.scrolls).toBe(false);
    expect(now.spare).toBeLessThanOrEqual(12);
  });
});
