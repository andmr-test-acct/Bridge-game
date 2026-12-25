// M23: Level 2's demo on the screen (AC-M23-12, revised by AC-M23-20). Contract: support/page.ts. What it shows at each moment, and that it touches
// nothing of yours, is s2-finding.test.ts and fixes-game.test.ts.
//
// Revised 2026-12-25 (the user's play-test: AC-M23-20): it goes at your pace, one part at a time, with Back and Next. It used to play all three
// parts by itself in about 12 seconds.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, editor, useTestBuild } from '../../support/game';
import { expectTouchable } from '../../support/touch';
import { focused } from '../m20/support/test-run';
import { contextOf, controlBoxes, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { box, covers, cutOffIn, inside, moving, openLevelAs, outlined, seenKey, wait, words } from './support/page';
import { FIXES, SLICE_2 } from './support/words';

const build = useTestBuild();
const GAP = 'wider-gap';
const CONTROLS = ['mirror-toggle', 'undo', 'redo'];
const BUTTONS = ['demo-skip', 'demo-back', 'demo-again', 'demo-next', 'demo-done'];
type Part = 0 | 1 | 2;
const demo = (page: Page) => byTestId(page, 'demo');
/** The title and the words of the part you're on, and no other's; its button is outlined; and its dot is the one filled in. */
const expectPart = async (page: Page, part: Part, touch = false) => {
  const text = await words(page, 'demo');
  expect(text).toContain(FIXES.demoTitle);
  SLICE_2.demo.forEach(([title, says], i) => {
    expect(text.includes(`${title} ${touch ? FIXES.demoByTouch[i] : says}`), `part ${i + 1} of the words, in part ${part + 1}: ${text}`).toBe(i === part);
  });
  expect(await outlined(page), `part ${part + 1}: the button it’s about`).toEqual([CONTROLS[part]]);
  const dots = await byTestId(page, 'demo-dots').locator('> *').evaluateAll((all) => all.map((e) => getComputedStyle(e).backgroundColor));
  expect(dots, 'three dots').toHaveLength(3);
  expect(dots.map((c) => c === 'rgb(90, 45, 130)'), 'where you are').toEqual([0, 1, 2].map((i) => i === part));
};
const buttons = async (page: Page) => {
  const up: string[] = [];
  for (const id of BUTTONS) if (await byTestId(page, id).isVisible()) up.push(id);
  return up;
};
/** While a part plays, and once it waits. */
const PLAYING: Record<Part, string[]> = { 0: ['demo-skip', 'demo-next'], 1: ['demo-skip', 'demo-back', 'demo-next'], 2: ['demo-back', 'demo-done'] };
const WAITING = (part: Part) => [...PLAYING[part], 'demo-again'].sort();
const picture = (page: Page) => demo(page).locator('canvas').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
const place = (page: Page) => demo(page).locator('canvas').boundingBox();

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-12: ${view.name}: it plays when you first open Wider gap: the game’s own drawing, on the screen, clear of the toolbar; Skip closes it and Level 2’s card shows`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, GAP);
      await expect(demo(page)).toBeVisible();
      await expect(byTestId(page, 'intro-card'), 'its card waits').toBeHidden();
      await wait(page, 1_500);
      await expectPart(page, 0, view.touch);
      const b = await box(page, 'demo');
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
      await press(page, view, 'demo-skip');
      await expect(demo(page)).toBeHidden();
      expect(await outlined(page), 'no outline is left').toEqual([]);
      await expect(byTestId(page, 'intro-card')).toBeVisible();
      expect(await words(page, 'intro-card')).toBe(`${SLICE_2.card[GAP].title} ${SLICE_2.card[GAP].text} Got it`);
      expect(await cutOffIn(page, 'intro-card')).toEqual([]);
      expect(await seenKey(page)).toBe('demo');
    });

    test(`AC-M23-20: ${view.name}: Next and Back change the part; its picture keeps its place and size, everything fits, and every button is in reach`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, GAP);
      await wait(page, 300);
      const [card, first] = [await box(page, 'demo'), await place(page)];
      for (const [go, part] of [[null, 0], ['demo-next', 1], ['demo-next', 2], ['demo-back', 1], ['demo-back', 0]] as const) {
        if (go) await press(page, view, go);
        await wait(page, 300);
        await expectPart(page, part, view.touch);
        expect(await buttons(page), `part ${part + 1}, playing`).toEqual(PLAYING[part]);
        await wait(page, 4_200);
        expect((await buttons(page)).sort(), `part ${part + 1}, waiting`).toEqual(WAITING(part));
        expect(await place(page), `part ${part + 1}: the picture’s place`).toEqual(first);
        expect(await box(page, 'demo'), `part ${part + 1}: the card’s place`).toEqual(card);
        expect(inside(card, { x: 0, y: 0, ...view.size }), 'on the screen').toBe(true);
        expect(await cutOffIn(page, 'demo'), `part ${part + 1}`).toEqual([]);
        if (view.touch) await expectTouchable(page, demo(page).locator('button:visible'));
      }
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-20: nothing moves on by itself: each part plays once and waits; Play again repeats that part; Start building ends it', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, GAP);
    await expect(demo(page)).toBeVisible();
    expect(await demo(page).locator('p, b').first().evaluate((e) => !!e.closest('[role="status"], [aria-live="polite"]')), 'its words are read out').toBe(true);
    const ends: string[] = [];
    for (const part of [0, 1, 2] as const) {
      if (part) await byTestId(page, 'demo-next').click();
      await wait(page, 200);
      const early = await picture(page);
      expect(await moving(page, CONTROLS), 'the outline is still').toEqual([]);
      await wait(page, 4_200);
      const end = await picture(page);
      expect(end === early, `part ${part + 1} plays`).toBe(false);
      await wait(page, 15_000);
      expect((await picture(page)) === end, `part ${part + 1} waits`).toBe(true);
      await expectPart(page, part);
      await byTestId(page, 'demo-again').click();
      await wait(page, 200);
      expect((await picture(page)) === end, 'it plays again').toBe(false);
      await expectPart(page, part);
      await wait(page, 4_200);
      expect((await picture(page)) === end, 'to the same end').toBe(true);
      ends.push(end);
    }
    expect(ends[0] === ends[1], 'Undo changes the picture').toBe(false);
    for (const [id, text] of [['demo-done', SLICE_2.demoButtons.done], ['demo-again', SLICE_2.demoButtons.again], ['demo-back', SLICE_2.demoButtons.back]]) await expect(byTestId(page, id)).toHaveText(text);
    await byTestId(page, 'demo-done').click();
    await expect(demo(page)).toBeHidden();
    await expect(byTestId(page, 'intro-card')).toBeVisible();
  });

  test('AC-M23-20: Esc closes it, and is the demo’s: it doesn’t also leave Erase', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, GAP);
    await expect(demo(page)).toBeVisible();
    await byTestId(page, 'demo-next').click();
    await byTestId(page, 'tool-erase').click();
    await page.keyboard.press('Escape');
    await expect(demo(page), 'Esc closes it').toBeHidden();
    expect((await editor(page)).tool).toBe('erase');
  });

  test('AC-M23-20: with the keyboard, the focus stays on what goes on', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, GAP);
    await wait(page, 200);
    await byTestId(page, 'demo-next').focus();
    await page.keyboard.press('Enter');
    expect(await focused(page)).toBe('demo-next');
    await page.keyboard.press('Enter');
    expect(await focused(page), 'the last part').toBe('demo-done');
    await byTestId(page, 'demo-back').focus();
    await page.keyboard.press('Enter');
    expect(await focused(page)).toBe('demo-back');
    await page.keyboard.press('Enter');
    expect(await focused(page), 'the first part has no Back').toBe('demo-next');
    await wait(page, 200);
    await expectPart(page, 0);
  });

  test('AC-M23-20: with Reduce Motion on, each part is a still picture, with the same buttons except Play again', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openLevelAs(page, build.url(), LAPTOP, GAP);
    const pictures: string[] = [];
    for (const part of [0, 1, 2] as const) {
      if (part) await byTestId(page, 'demo-next').click();
      await wait(page, 200);
      await expectPart(page, part);
      expect(await buttons(page), 'a still picture has nothing to play again').toEqual(PLAYING[part]);
      const now = await picture(page);
      await wait(page, 3_000);
      expect((await picture(page)) === now, `part ${part + 1} is still`).toBe(true);
      await expectPart(page, part);
      pictures.push(now);
    }
    expect(pictures[0] === pictures[1], 'Undo changes the picture').toBe(false);
    expect(pictures[1] === pictures[2], 'and so does Redo').toBe(false);
    await byTestId(page, 'demo-back').click();
    await wait(page, 200);
    expect((await picture(page)) === pictures[1], 'Back').toBe(true);
    await byTestId(page, 'demo-next').click();
    await byTestId(page, 'demo-done').click();
    await expect(demo(page)).toBeHidden();
    await expect(byTestId(page, 'intro-card')).toBeVisible();
  });
});
