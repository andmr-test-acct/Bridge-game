// M21 browser helpers: the notice's words, seeding and breaking localStorage, and opening the app.
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../../support/game';
import { skipGuide } from '../../../support/guide-flag';
import { screen } from '../../../support/loop';
import { KEY } from './saves';

export const WORDS = {
  newer: "Your progress is from a newer version of the game. It's safe, but nothing you do here will be saved.",
  blocked: "Progress can't be saved in this browser",
  failed: "Your latest progress isn't saved. This browser's storage is full or blocked.",
  bridge: "Your saved bridge here couldn't be read, so you're starting empty.",
  bridgeStars: "Your saved bridge here couldn't be read, so you're starting empty. Your stars are safe.",
  records: "Some saved progress couldn't be read. The rest is safe.",
  whole: "Your saved progress couldn't be read, so you're starting again. A copy has been kept.",
};

export const notice = (page: Page) => byTestId(page, 'storage-notice');

export function pageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** Before the app starts: put this text in the progress key, once (a reload keeps what the game has saved since). */
export async function seed(page: Page, text: string): Promise<void> {
  await page.addInitScript(
    ({ key, text }) => {
      if (sessionStorage.getItem('m21-seeded')) return;
      sessionStorage.setItem('m21-seeded', '1');
      localStorage.setItem(key, text);
    },
    { key: KEY, text },
  );
}

/** Before the app starts, after any `seed`: every write to storage throws, as when it's full. Reads still work. */
export async function fullFromTheStart(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    };
  });
}

/** Writes start to fail now, for every key or only those listed. */
export async function breakWrites(page: Page, only?: readonly string[]): Promise<void> {
  await page.evaluate((keys) => {
    const real = Storage.prototype.setItem;
    (window as unknown as { m21Restore: () => void }).m21Restore = () => (Storage.prototype.setItem = real);
    Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
      if (!keys || keys.includes(k)) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
      real.call(this, k, v);
    };
  }, only ?? null);
}
export const mendWrites = (page: Page): Promise<void> => page.evaluate(() => (window as unknown as { m21Restore: () => void }).m21Restore());

/** Open the app and check, as an assertion, that it started (today some saves stop it). */
export async function start(page: Page, url: string, size = { width: 1024, height: 700 }): Promise<void> {
  await page.setViewportSize(size);
  await skipGuide(page);
  await page.goto(url);
  await expect.poll(() => page.evaluate(() => typeof window.__bridgeTest), { message: 'the game starts' }).toBe('object');
  await expect(byTestId(page, 'main-menu')).toBeVisible();
}

/** From the menu (Play or Choose a level) or the level selection, open the level with this ID. */
export async function openById(page: Page, id: string): Promise<void> {
  if ((await screen(page)) === 'menu') await byTestId(page, 'menu-play').click();
  await page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`).click();
  await expect.poll(() => screen(page)).toBe('build');
}

/** Back from Build to the menu's level selection. */
export async function leaveLevel(page: Page): Promise<void> {
  await byTestId(page, 'levels-button').click();
}

export const saved = (page: Page): Promise<string | null> => page.evaluate((k) => localStorage.getItem(k), KEY);
