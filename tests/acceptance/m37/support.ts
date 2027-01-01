// M37 browser helpers. Contract (docs/acceptance/M37-bring-your-bridge.md, "For the builder"):
//   data-testid:
//     result-to-create       Save a copy to Create, in the result's buttons, after result-levels; hidden or absent when not offered
//     result-try-survive     Try in Survive, after it
//     destroy-copy-form, -name, -save, -cancel, -error     today's save form, opened from the result too
//     destroy-group-ready, -mine, -first, -world, -discover         the shelf's headings: buttons with aria-expanded
//     destroy-group-mine-items, …-first-items, …            what's under each heading; hidden while closed
//   getDestroyState().bridge.ready: 'level:<levelId>' or 'discover:<bridgeId>' for a bridge brought in
//   The buttons and the shelf follow saved progress, not the tests' open-all key.
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../support/game';
import { drawnVehicles } from '../../support/hook-m14b';
import { useProfileOn } from '../../support/hook-m20';
import { startLevelById } from '../../support/level-by-id';
import { openApp, runTest, screen, useDesign } from '../../support/loop';
import { d, press, state } from '../s04/room';
import { onScreen } from '../s07/support';
import { saveFile, type PlainDesign, type Rec } from './fixtures';

export { d, drawnVehicles, onScreen, press, state, screen };

// Revised 2027-01-01 (the user agreed)
export const GROUPS = ['ready', 'mine', 'first', 'world', 'discover'] as const;
export type Group = (typeof GROUPS)[number];
export const TITLES: Record<Group, string> = { ready: 'Ready-made', mine: 'My bridges', first: 'First bridges', world: 'Bridges of the world', discover: 'Discover' };

export const toCreate = (p: Page) => byTestId(p, 'result-to-create');
export const toSurvive = (p: Page) => byTestId(p, 'result-try-survive');
export const panel = (p: Page) => byTestId(p, 'result-panel');
export const heading = (p: Page, g: Group) => byTestId(p, `destroy-group-${g}`);
export const items = (p: Page, g: Group) => byTestId(p, `destroy-group-${g}-items`);
export const shelfOf = (p: Page) => d(p, 'shelf');

/** Open the app with this progress and these sandbox saves, written once (a reload keeps what the game did since). */
export async function openSeeded(page: Page, url: string, records: Record<string, Rec> = {}, saves: Record<string, string> = {}): Promise<void> {
  await useProfileOn(page, saveFile(records) as never);
  await page.addInitScript((entries) => {
    if (sessionStorage.getItem('m37-seeded')) return;
    sessionStorage.setItem('m37-seeded', 'yes');
    for (const [k, v] of entries) localStorage.setItem(k, v);
  }, Object.entries(saves));
  await openApp(page, url);
}

/** From the menu or level select: this level, with this bridge tested. The result is on show. */
export async function passLevel(page: Page, id: string, design: PlainDesign) {
  await startLevelById(page, id);
  await useDesign(page, design);
  const result = await runTest(page);
  await expect(panel(page)).toBeVisible();
  return result;
}

/** From the menu: Survive, with the starter standing and the shelf open. */
export async function openShelf(page: Page): Promise<void> {
  await byTestId(page, 'menu-survive').click();
  await expect(d(page, 'room')).toBeVisible();
  await press(page, 'bridge');
  await expect(shelfOf(page)).toBeVisible();
}

/** With the shelf open: this group, open. */
export async function openGroup(page: Page, g: Group): Promise<void> {
  await expect(heading(page, g), `the ${TITLES[g]} heading`).toBeVisible();
  if ((await heading(page, g).getAttribute('aria-expanded')) !== 'true') await heading(page, g).click();
  await expect(heading(page, g)).toHaveAttribute('aria-expanded', 'true');
}

export const storedSaves = (page: Page) =>
  page.evaluate(() =>
    Object.keys(localStorage)
      .filter((k) => k.startsWith('bridge-game.sandbox.save.'))
      .sort()
      .map((k) => JSON.parse(localStorage.getItem(k)!) as { id: string; name: string; source: { packId: string; levelId: string }; design: PlainDesign; rules: { vehicle?: string } }));

/** A design without the fields a save may leave out or add. */
export const shape = (design: { joints: unknown; members: { id: string; a: string; b: string; material: string }[]; piers?: string[] }) => ({
  joints: design.joints,
  members: design.members.map(({ id, a, b, material }) => ({ id, a, b, material })),
});
