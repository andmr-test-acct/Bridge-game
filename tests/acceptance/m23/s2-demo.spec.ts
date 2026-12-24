// M23 slice 2: Level 2's demo on the screen (AC-M23-12). Contract: support/page.ts. What it shows at each moment, and that it touches nothing of
// yours, is s2-finding.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, editor, useTestBuild } from '../../support/game';
import { expectTouchable } from '../../support/touch';
import { contextOf, controlBoxes, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { box, covers, cutOffIn, inside, moving, openLevelAs, outlined, seenKey, wait, words } from './support/page';
import { SLICE_2 } from './support/words';

const build = useTestBuild();
const GAP = 'wider-gap';
const CONTROLS = ['mirror-toggle', 'undo', 'redo'];
const demo = (page: Page) => byTestId(page, 'demo');
/** The title and the words of the part that's playing. */
const expectPart = async (page: Page, part: 0 | 1 | 2) => {
  const text = await words(page, 'demo');
  SLICE_2.demo.forEach(([title, says], i) => {
    expect(text.includes(`${title} ${says}`), `part ${i + 1} of the words, in part ${part + 1}: ${text}`).toBe(i === part);
  });
  expect(await outlined(page), `part ${part + 1}: the button it’s about`).toEqual([CONTROLS[part]]);
};
const picture = (page: Page) => demo(page).locator('canvas').evaluate((c) => (c as HTMLCanvasElement).toDataURL());

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-12: ${view.name}: it plays when you first open Wider gap: the game’s own drawing, on the screen, clear of the toolbar; Skip closes it and Level 2’s card shows`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, GAP);
      await expect(demo(page)).toBeVisible();
      await expect(byTestId(page, 'intro-card'), 'its card waits').toBeHidden();
      await wait(page, 1_500);
      await expectPart(page, 0);
      expect(await cutOffIn(page, 'demo')).toEqual([]);
      const b = await box(page, 'demo');
      expect(inside(b, { x: 0, y: 0, ...view.size }), 'on the screen').toBe(true);
      const under = Object.entries(await controlBoxes(page)).filter(([, c]) => covers(b, c));
      expect(under.map(([id]) => id), 'it covers no control').toEqual([]);
      expect(await demo(page).locator('img, video, picture, image').count(), 'no picture or video file').toBe(0);
      const colours = await demo(page).locator('canvas').evaluate((c) => {
        const { width, height } = c as HTMLCanvasElement;
        const data = (c as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, width, height).data;
        const seen = new Set<number>();
        for (let i = 0; i < data.length; i += 4 * 37) seen.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
        return seen.size;
      });
      expect(colours, 'a drawing').toBeGreaterThan(20);
      if (view.touch) await expectTouchable(page, demo(page).locator('button'));
      await press(page, view, 'demo-skip');
      await expect(demo(page)).toBeHidden();
      expect(await outlined(page), 'no outline is left').toEqual([]);
      await expect(byTestId(page, 'intro-card')).toBeVisible();
      expect(await words(page, 'intro-card')).toBe(`${SLICE_2.card[GAP].title} ${SLICE_2.card[GAP].text} Got it`);
      expect(await cutOffIn(page, 'intro-card')).toEqual([]);
      expect(await seenKey(page)).toBe('demo');
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-12: Mirror, Undo, Redo, in about 12 seconds; each outline is still; then it stays until you press Play again or Start building', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, GAP);
    await expect(demo(page)).toBeVisible();
    expect(await demo(page).locator('p, b').first().evaluate((e) => !!e.closest('[role="status"], [aria-live="polite"]')), 'its words are read out').toBe(true);
    const done = byTestId(page, 'demo-done');
    const order: string[] = [];
    let ms = 0;
    for (; ms < 20_000 && !(await done.isVisible()); ms += 500) {
      const now = await outlined(page);
      expect(now, `at ${ms} ms`).toHaveLength(1);
      if (order.at(-1) !== now[0]) order.push(now[0]);
      expect(await moving(page, CONTROLS), `at ${ms} ms: the outline is still`).toEqual([]);
      await wait(page, 500);
    }
    expect(order).toEqual(CONTROLS);
    expect(ms, 'about 12 seconds').toBeGreaterThanOrEqual(9_500);
    expect(ms, 'about 12 seconds').toBeLessThanOrEqual(14_500);
    await expect(byTestId(page, 'demo-skip'), 'nothing left to skip').toBeHidden();
    await expect(done).toHaveText(SLICE_2.demoButtons.done);
    await expect(byTestId(page, 'demo-again')).toHaveText(SLICE_2.demoButtons.again);
    await wait(page, 5_000);
    await expect(done, 'it stays').toBeVisible();
    await byTestId(page, 'demo-again').click();
    await wait(page, 700);
    await expectPart(page, 0);
    await expect(done).toBeHidden();

    // Esc is the demo's: it doesn't also leave Erase.
    await byTestId(page, 'tool-erase').click();
    await page.keyboard.press('Escape');
    await expect(demo(page), 'Esc closes it').toBeHidden();
    expect((await editor(page)).tool).toBe('erase');
  });

  test('AC-M23-12: with Reduce Motion on: three still pictures, with Next', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openLevelAs(page, build.url(), LAPTOP, GAP);
    const next = byTestId(page, 'demo-next');
    const pictures: string[] = [];
    for (const part of [0, 1, 2] as const) {
      await wait(page, 200);
      await expectPart(page, part);
      const now = await picture(page);
      await wait(page, 3_000);
      expect((await picture(page)) === now, `part ${part + 1} is still`).toBe(true);
      expect(await outlined(page), 'and doesn’t go on by itself').toEqual([CONTROLS[part]]);
      pictures.push(now);
      if (part < 2) {
        await expect(next).toHaveText(SLICE_2.demoButtons.next);
        await next.click();
      }
    }
    expect(pictures[0] === pictures[1], 'Undo changes the picture').toBe(false);
    expect(pictures[1] === pictures[2], 'and so does Redo').toBe(false);
    await expect(next).toBeHidden();
    await byTestId(page, 'demo-done').click();
    await expect(demo(page)).toBeHidden();
    await expect(byTestId(page, 'intro-card')).toBeVisible();
  });
});
