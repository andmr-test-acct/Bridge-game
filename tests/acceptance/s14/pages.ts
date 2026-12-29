// S14 browser helpers. CONTRACT for the build (docs/acceptance/S14-more-sites.md, "Conventions"):
//   data-testid: sandbox-free (Build it, as today) opens the chooser; sandbox-sites (the chooser's list of five);
//     sandbox-site-sandbox, -river, -soft, -gorge, -wide (one button each, in that order in the page).
//   Each button holds a picture (canvas, svg or img), the name, the line, and "Your bridge is here" or "Empty".
//   The panel's heading is "Where do you want to build?"; level-title in Build reads the site's name.
//   No new test hooks and no other test IDs.
import { expect, type Page } from '@playwright/test';
import { byTestId, level } from '../../support/game';
import { screen } from '../../support/loop';
import type { SiteRow } from './table';

export const door = (p: Page) => byTestId(p, 'sandbox-free');
export const panel = (p: Page) => byTestId(p, 'sandbox-sites');
export const siteButton = (p: Page, row: SiteRow) => byTestId(p, row.testId);

// Revised 2026-12-29 (M27 slice B): the site buttons are on the Create screen itself, so there may be nothing to press first.
export async function openChooser(p: Page) {
  if (await door(p).count()) await door(p).click();
  await expect(panel(p), 'the six sites show').toBeVisible();
}
export async function chooseSite(p: Page, row: SiteRow) {
  await siteButton(p, row).click();
  await expect.poll(() => screen(p)).toBe('build');
  expect((await level(p)).id).toBe(row.id);
}
/** From the Sandbox screen. */
export async function buildOn(p: Page, row: SiteRow) {
  await openChooser(p);
  await chooseSite(p, row);
}
/** From Build: Menu to the opening, then back to the Sandbox screen. */
export async function toSandbox(p: Page) {
  await byTestId(p, 'levels-button').click();
  await expect(byTestId(p, 'main-menu')).toBeVisible();
  await byTestId(p, 'menu-sandbox').click();
  await expect.poll(() => screen(p)).toBe('sandbox');
}
