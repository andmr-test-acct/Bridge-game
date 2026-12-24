// Setting the grid in browser tests, whatever the control is: the button that steps through the sizes (until M20a), or the menu that opens
// from it (from M20a, AC-M20-22). Revised 2026-12-24 (the View button; the user agreed): the menu is under View, with Fit view in it.
import { expect, type Page } from '@playwright/test';

/** What the View button says to a screen reader, and `toHaveText` reads: the grid's size is hidden from sight. */
export const viewWords = (size: 0.25 | 0.5 | 1): string => `View grid ${size} m`;

/** Press Fit view: in the Test bar during a test, otherwise in the View menu. */
export async function fitView(page: Page, how: 'click' | 'tap' = 'click'): Promise<void> {
  const fit = page.locator('[data-testid="fit-view"]');
  if (!(await fit.isVisible())) await page.locator('[data-testid="grid-size"]')[how]();
  await fit[how]();
}

export async function setGrid(page: Page, size: 0.25 | 0.5 | 1, how: 'click' | 'tap' = 'click'): Promise<void> {
  const grid = page.locator('[data-testid="grid-size"]');
  const choice = page.locator(`[data-testid="grid-${size}"]`);
  for (let i = 0; i < 3 && (await grid.textContent()) !== viewWords(size); i++) {
    await grid[how]();
    if (await choice.isVisible()) await choice[how]();
  }
  await expect(grid).toHaveText(viewWords(size));
}
