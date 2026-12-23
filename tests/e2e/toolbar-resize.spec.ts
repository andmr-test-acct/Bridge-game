// Resizing the window with the mouse still (design review, 2026-12-22): the top bar was measured at its old width, so
// a toolbar that wrapped onto another row lost that row (Hint, Speed and Test) under the scene until the mouse moved.
import { expect, test, type Page } from '@playwright/test';
import { openLevel, useTestBuild } from '../support/game';

const build = useTestBuild();

/** The size of the top bar, and the toolbar buttons that spill out of it. */
const bar = (page: Page) =>
  page.evaluate(() => {
    const r = document.querySelector('.top-bar')!.getBoundingClientRect();
    const buttons = [...document.querySelectorAll<HTMLElement>('.top-bar button')].map((b) => ({ id: b.dataset.testid, box: b.getBoundingClientRect() }));
    return {
      width: r.width,
      height: r.height,
      outside: buttons.filter(({ box }) => box.width > 0 && (box.bottom > r.bottom + 0.5 || box.right > r.right + 0.5)).map((b) => b.id),
      // Hint, Speed and Test are on top where they're drawn, not under the scene.
      hidden: ['hint-button', 'test-speed', 'test-start'].filter((id) => {
        const { box } = buttons.find((b) => b.id === id)!;
        return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest<HTMLElement>('button')?.dataset.testid !== id;
      }),
    };
  });

for (const [from, to] of [
  [{ width: 1366, height: 768 }, { width: 1024, height: 768 }],
  [{ width: 1280, height: 720 }, { width: 1180, height: 820 }],
]) {
  test(`the toolbar fits at once when the window goes from ${from.width} to ${to.width} px wide and back`, async ({ page }) => {
    await openLevel(page, build.url());
    // Each size as it settles: a mouse move brings the panels up to date.
    const settled: Record<number, Awaited<ReturnType<typeof bar>>> = {};
    for (const size of [to, from]) {
      await page.setViewportSize(size);
      await page.mouse.move(500, 400);
      await page.mouse.move(510, 410);
      await expect.poll(async () => (await bar(page)).outside, { message: `settled at ${size.width}`, timeout: 3000 }).toEqual([]);
      settled[size.width] = await bar(page);
    }
    // Resize with no pointer or key event in between.
    for (const size of [to, from]) {
      await page.setViewportSize(size);
      await expect.poll(() => bar(page), { message: `after resizing to ${size.width}`, timeout: 3000 }).toEqual(settled[size.width]);
    }
  });
}
