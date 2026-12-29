// M27 slice A: the Stone arch walkthrough and Lay road on the screen (AC-M27-02, 04, 05 and 06).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { expectTouchable } from '../../support/touch';
import { contextOf, controlBoxes, IPAD_VIEW, LAPTOP, press, type View } from '../m20/support/toolbar';
import { box, covers, cutOffIn, inside, openLevelAs, outlined, seenKey, wait, words } from '../m23/support/page';

const build = useTestBuild();
const ARCH = 'stone-arch';
const STEPS = [
  ['Unlocked Stone', "Strong when it's squeezed, weak when it's stretched. Build it so that every stone is pushed together.", 'material-masonry'],
  ['Lay road', 'Lay road works as before, but some bridges may need shorter road segments than the standard 2 m.', 'lay-road'],
  ['Finer grid', 'The grid here is finer (0.25 m) to allow more precise placement. You can always switch the grid size.', 'grid-size'],
];
const demo = (page: Page) => byTestId(page, 'demo');
const picture = (page: Page) => demo(page).locator('canvas').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
/** How many different pictures the step shows over a few seconds. */
const pictures = async (page: Page) => {
  const seen = new Set<string>();
  for (let i = 0; i < 5; i++) {
    seen.add(await picture(page));
    await wait(page, 1_100);
  }
  return seen.size;
};

for (const view of [LAPTOP, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M27-04: ${view.name}: three steps, each with its button outlined, then you build`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, ARCH);
      await expect(demo(page)).toBeVisible();
      await expect(byTestId(page, 'intro-card'), 'no separate card').toBeHidden();
      await expect(byTestId(page, 'grid-note'), 'no note about the grid').toHaveCount(0);
      await expect(demo(page).locator('h2'), 'no card title').toBeHidden();
      for (const [step, [heading, says, control]] of STEPS.entries()) {
        await wait(page, 500);
        const text = await words(page, 'demo');
        expect(text).toContain(`${heading} ${says}`);
        STEPS.forEach(([, other], i) => expect(text.includes(other), `only step ${step + 1}’s words`).toBe(i === step));
        expect(await outlined(page)).toEqual([control]);
        const b = await box(page, 'demo');
        expect(inside(b, { x: 0, y: 0, ...view.size })).toBe(true);
        expect(Object.entries(await controlBoxes(page)).filter(([, c]) => covers(b, c)).map(([id]) => id), 'covers no control').toEqual([]);
        expect(await cutOffIn(page, 'demo')).toEqual([]);
        if (step) expect(await pictures(page), `step ${step + 1} moves`).toBeGreaterThan(1);
        else await wait(page, 5_000);
        await expect(byTestId(page, 'demo-again'), 'no Play again').toBeHidden();
        if (view.touch) await expectTouchable(page, demo(page).locator('button'));
        if (step < 2) await press(page, view, 'demo-next');
      }
      await press(page, view, 'demo-done');
      await expect(demo(page)).toBeHidden();
      await expect(byTestId(page, 'intro-card')).toBeHidden();
      expect(await outlined(page)).toEqual([]);
      expect(await seenKey(page)).toContain(ARCH);
      await press(page, view, 'intro-again');
      await expect(demo(page)).toBeVisible();
    });

    test(`AC-M27-02: ${view.name}: Lay road lays six pieces on the Stone arch`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, ARCH, { seen: ARCH });
      await expect(byTestId(page, 'lay-road')).toHaveAttribute('title', 'Lay Road across the gap in 2 m pieces (one undo)');
      await press(page, view, 'lay-road');
      expect((await design(page)).members.filter((m) => m.material === 'road')).toHaveLength(6);
      await expect(byTestId(page, 'lay-road')).toBeDisabled();
    });
  });
}

test('AC-M27-05: with Reduce Motion each step is a still picture', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openLevelAs(page, build.url(), LAPTOP, ARCH);
  for (let step = 0; step < 3; step++) {
    await wait(page, 500);
    expect(await pictures(page), `step ${step + 1}`).toBe(1);
    if (step < 2) await byTestId(page, 'demo-next').click();
  }
});
