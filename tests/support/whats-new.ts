// M35: the one-time "Basics mastered!" card covers the result of the win that opens Discover, Create and Survive. Older tests that win
// Level 2 and then use the result close it first. Does nothing when there is no card, so it works before and after M35 is built.
import { expect, type Page } from '@playwright/test';

export async function keepBuilding(page: Page): Promise<void> {
  const keep = page.getByTestId('whats-new-keep');
  if (!(await keep.isVisible())) return;
  await keep.click();
  await expect(keep).toBeHidden();
}
