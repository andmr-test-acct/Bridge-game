// Setting the grid in browser tests, whatever the control is: the button that steps through the sizes (until M20a), or the menu that opens
// from it (from M20a, AC-M20-22). Works before and after, so a test only says which size it needs.
import { expect, type Page } from '@playwright/test';

export async function setGrid(page: Page, size: 0.25 | 0.5 | 1, how: 'click' | 'tap' = 'click'): Promise<void> {
  const grid = page.locator('[data-testid="grid-size"]');
  const choice = page.locator(`[data-testid="grid-${size}"]`);
  for (let i = 0; i < 3 && (await grid.textContent()) !== `Grid ${size} m`; i++) {
    await grid[how]();
    if (await choice.isVisible()) await choice[how]();
  }
  await expect(grid).toHaveText(`Grid ${size} m`);
}
