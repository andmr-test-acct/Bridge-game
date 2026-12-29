// M27 slice B: shared by this folder's browser specs. CONTRACT for the build (docs/acceptance/M27-opening-and-lay-road.md):
//
// The opening ([data-testid="main-menu"]):
//   visible buttons in DOM order: menu-continue (when there's something to continue), then the four signs menu-play (Build),
//     menu-discover (Discover), menu-sandbox (Create), menu-survive (Survive). menu-message stays as today.
//   each sign is a <button> holding its name and its line. Exactly one visible button has class `primary`: menu-continue when it
//     shows, else menu-play.
//   a locked sign (Discover, Create, Survive) is still a focusable <button>, with aria-disabled="true", a lock drawn as
//     [data-testid="menu-lock"] (aria-hidden), and the line "Unlocked after Level 2" in place of its own. Pressing it does nothing.
//   localStorage 'bridge-game.test.open-all' = '1' opens every sign, only in builds with __BRIDGE_TEST_HOOK__.
// Create: screen 'sandbox'; a level 1 heading "Where do you want to build?"; the six sandbox-site-* buttons inside
//   [data-testid="sandbox-sites"] on the screen itself (no sandbox-free, no sandbox-destroy, no chooser dialog), with
//   sandbox-remix, the "Your bridges" heading, sandbox-starter and sandbox-carry-on as today. Back goes to the opening.
// Survive: screen 'destroy' on the starter; destroy-back and browser Back go to the opening. Destroy it opened from the Create
//   screen's list still goes back there.
// No new test hooks.
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../support/game';
import { screen } from '../../support/loop';

export const SIGNS = [
  { id: 'menu-play', name: 'Build', line: 'Levels to solve' },
  { id: 'menu-discover', name: 'Discover', line: 'Famous bridges' },
  { id: 'menu-sandbox', name: 'Create', line: 'No budget, no limits' },
  { id: 'menu-survive', name: 'Survive', line: 'Disasters!' },
] as const;
export const LOCKABLE = SIGNS.slice(1);
export const LOCKED_LINE = 'Unlocked after Level 2';

export const visibleButtons = (page: Page) =>
  byTestId(page, 'main-menu')
    .locator('button')
    .filter({ visible: true })
    .evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')));

export async function onScreen(page: Page, name: string) {
  await expect.poll(() => screen(page)).toBe(name);
}
