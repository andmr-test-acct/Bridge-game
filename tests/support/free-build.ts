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
  await page.getByTestId('sandbox-free')[input]();
  await expect.poll(() => screen(page)).toBe('build');
}
