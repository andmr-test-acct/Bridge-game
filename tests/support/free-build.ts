import { expect, type Page } from '@playwright/test';
import { screen } from './loop';

/** Shared setup for pre-S2 and S2. Tests of the route itself must check both steps. */
export async function openFreeBuild(page: Page, input: 'click' | 'tap' = 'click') {
  await page.getByTestId('menu-sandbox')[input]();
  let destination: string = 'menu';
  await expect.poll(async () => {
    destination = await screen(page);
    return destination;
  }).not.toBe('menu');
  if (destination === 'build') return;
  expect(destination, 'unexpected destination from Sandbox').toBe('sandbox');
  await pressBuildIt(page, input);
  await expect.poll(() => screen(page)).toBe('build');
}

// Revised 2026-12-29 (S14): Build it opens the site chooser, where today's site is pressed. Before the S14 build there is no
// chooser and Build it opens Build at once, so both work.
// Revised 2026-12-29 (M27 slice B): the site buttons are on the Create screen itself, with no Build it door. Both work.
export async function pressBuildIt(page: Page, input: 'click' | 'tap' = 'click') {
  const door = page.getByTestId('sandbox-free');
  if (await door.count()) await door[input]();
  await chooseTodaysSite(page, input);
}

/** After Build it (or on the Create screen): press Ravine, today's site, if the game has the site buttons. */
export async function chooseTodaysSite(page: Page, input: 'click' | 'tap' = 'click') {
  const site = page.getByTestId('sandbox-site-sandbox');
  await expect.poll(async () => (await screen(page)) === 'build' || (await site.isVisible()), { message: 'Build it opens Build or the chooser' }).toBe(true);
  if (await site.isVisible()) await site[input]();
}
