// M37: on Survive's shelf your saved bridges are inside "My bridges", which starts closed. Older tests open it before they choose or
// count a saved bridge. Before M37 there is no such heading, so these do nothing (docs/acceptance/M37-bring-your-bridge.md, "Older tests").
import type { Page } from '@playwright/test';

/** The shelf's group headings (M37): not bridges, so older tests leave them out of the shelf's buttons. Matches nothing before M37. */
export const GROUP_HEADINGS = '[data-testid^="destroy-group-"]';

/** With the shelf open, open My bridges if it's there and closed. */
export async function openMyBridges(page: Page): Promise<void> {
  await openShelfGroup(page, 'mine');
}

/** Revised 2027-01-01 (the user agreed): open Ready-made before selecting its bridges. */
export async function openReadyMade(page: Page): Promise<void> {
  await openShelfGroup(page, 'ready');
}

async function openShelfGroup(page: Page, group: 'mine' | 'ready'): Promise<void> {
  const heading = page.getByTestId('destroy-group-' + group);
  if ((await heading.count()) && (await heading.getAttribute('aria-expanded')) !== 'true') await heading.click();
}
