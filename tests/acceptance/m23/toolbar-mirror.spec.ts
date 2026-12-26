// The new toolbar (H+ Light): Mirror's switch and its introduction on the screen (AC-M23-82). When it comes is toolbar-mirror.test.ts; both halves before
// you place a piece are AC-M23-56's tests. Contract: support/toolbar-page.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, editor, useTestBuild } from '../../support/game';
import { expectTouchable } from '../../support/touch';
import { focused } from '../m20/support/test-run';
import { bottom, contextOf, controlBoxes, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, right, type View } from '../m20/support/toolbar';
import { pause } from './support/fix-page';
import { box, covers, inside, openLevelAs, pressScene, sceneBoxes, words } from './support/page';
import { grown, picture, plainly } from './support/toolbar-page';
import { T } from './support/toolbar-words';

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const tip = (page: Page) => byTestId(page, 'mirror-tip');

/** Two wooden pieces by hand, the second the mirror image of the first. */
async function both(page: Page, view: View) {
  await openLevelAs(page, build.url(), view, STEEL, { seen: `demo,discovery,${STEEL}` });
  await press(page, view, 'material-wood');
  for (const [a, b] of [[{ x: 0, y: 0 }, { x: 1, y: 1 }], [{ x: 14, y: 0 }, { x: 13, y: 1 }]]) {
    await expect(tip(page), 'not yet').toBeHidden();
    await pressScene(page, view, a);
    await pause(page, view);
    await pressScene(page, view, b);
    await page.keyboard.press('Escape');
    await pause(page, view);
  }
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-82: ${view.name}: the introduction is on one line with Got it, points at the switch, and is wholly on the screen; Got it closes it`, async ({ page }) => {
      await both(page, view);
      await expect(tip(page)).toBeVisible();
      expect(await words(page, 'mirror-tip')).toBe(`${T.mirror.text} ${T.mirror.ok}`);
      const [t, ok, all] = [await box(page, 'mirror-tip'), await box(page, 'mirror-tip-ok'), await controlBoxes(page)];
      const m = all['mirror-toggle'];
      expect(inside(t, { x: 0, y: 0, ...view.size }), 'on the screen').toBe(true);
      expect([t.y >= bottom(m) - 1, t.y - bottom(m) <= 24, t.x <= m.x + m.width / 2, right(t) >= m.x + m.width / 2], 'just under the switch').toEqual([true, true, true, true]);
      const lines = await tip(page).evaluate((e, text) => {
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode())
          if (n.textContent!.includes(text)) {
            const range = document.createRange();
            range.selectNodeContents(n);
            const r = [...range.getClientRects()];
            return { count: r.length, mid: r[0].y + r[0].height / 2 };
          }
        return { count: 0, mid: 0 };
      }, T.mirror.text);
      expect(lines.count, 'one line').toBe(1);
      expect(Math.abs(lines.mid - ok.y - ok.height / 2), 'Got it is on it').toBeLessThanOrEqual(4);
      expect(Object.entries(all).filter(([, b]) => covers(t, b)).map(([id]) => id), 'it covers no control').toEqual([]);
      expect(covers(t, (await sceneBoxes(page)).buildArea), 'or the build area').toBe(false);
      await expect(byTestId(page, 'tool-line'), 'one thing at a time').toBeHidden();
      expect(await focused(page), 'it takes no focus').not.toMatch(/^mirror-tip/);
      expect(await tip(page).evaluate((e) => !!e.closest('[role="status"], [aria-live="polite"]')), 'and is read out').toBe(true);
      if (view.touch) await expectTouchable(page, tip(page).locator('button'));
      await press(page, view, 'mirror-tip-ok');
      await expect(tip(page)).toBeHidden();
      expect((await editor(page)).mirror, 'Mirror stays off').toBe(false);
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-82: Mirror is a switch with its own icon: on and off differ plainly without colour, and are said; M works; turning it on closes the introduction', async ({ page }) => {
    await both(page, LAPTOP);
    await expect(tip(page)).toBeVisible();
    const mirror = byTestId(page, 'mirror-toggle');
    await expect(mirror).toHaveText('Mirror');
    await expect(mirror.locator('svg[data-icon="mirror"]')).toHaveCount(1);
    const shot = async () => {
      await page.mouse.move(700, 400);
      return picture(page, grown(await box(page, 'mirror-toggle'), 2));
    };
    const off = await shot();
    const said = () => mirror.evaluate((e) => e.getAttribute('aria-pressed') ?? e.getAttribute('aria-checked'));
    expect(await said()).toBe('false');
    await page.keyboard.press('m');
    expect([(await editor(page)).mirror, await said()]).toEqual([true, 'true']);
    await expect(tip(page)).toBeHidden();
    // By brightness alone, 3:1: the switch's knob has moved.
    expect(plainly(off, await shot())).toBeGreaterThan(70);
    await page.keyboard.press('m');
    expect(plainly(off, await shot()), 'and back').toBe(0);
    await expect(tip(page), 'it doesn’t come back').toBeHidden();
  });
});
