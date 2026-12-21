// M18b3: browser helpers for the picture card and the travel-diary book. Uses the b3 card fixture pack: three levels with short cards that
// have `about` and `picture` (tests/fixtures/m18/world-card-b3-1, -2 and -3.json; ids world-fixture-1 to -3, level names "Fixture bridge n").
// Node only; imports nothing from src/.
import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../../support/game';
import { openApp, runTest, screen, useDesign } from '../../../support/loop';
import { PROGRESS_KEY, savedProgress, usePackFixtureOn, type Json } from '../../../support/m18-packs';
import { REPO_ROOT } from '../../../support/repo';

export type B3Card = { name: string; place: string; year: string; span: string; why: string; more: string[]; link: string; about: string; picture: string };
export const b3Levels = (n: 1 | 2 | 3 = 3): Json[] => ([1, 2, 3] as const).slice(0, n).map((i) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `tests/fixtures/m18/world-card-b3-${i}.json`), 'utf8')) as Json);
export const b3Card = (i: 1 | 2 | 3): B3Card => b3Levels()[i - 1].card as B3Card;
export const B3_IDS = ['world-fixture-1', 'world-fixture-2', 'world-fixture-3'] as const;

/** Before the app starts: the all-ten-main-levels save plus a star on each given fixture level (by number, 1 to 3). */
export async function useStarsOn(page: Page, passed: (1 | 2 | 3)[]): Promise<void> {
  const save = savedProgress('m18-before-m18-all-ten');
  for (const i of passed) save.levels[B3_IDS[i - 1]] = { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null };
  await page.addInitScript(({ key, text }) => { if (localStorage.getItem(key) === null) localStorage.setItem(key, text); }, { key: PROGRESS_KEY, text: JSON.stringify(save) });
}

/** The level select, with the b3 pack (3 levels, or 2 for the card) and a save with stars on some of its levels. */
export async function openSelectB3(page: Page, url: string, passed: (1 | 2 | 3)[], opts: { touch?: boolean; levels?: 1 | 2 | 3 } = {}): Promise<void> {
  await usePackFixtureOn(page, b3Levels(opts.levels ?? 3));
  await useStarsOn(page, passed);
  await openApp(page, url);
  await (opts.touch ? byTestId(page, 'menu-play').tap() : byTestId(page, 'menu-play').click());
  await expect(byTestId(page, 'level-select')).toBeVisible();
}

/** Open one level's Build from the level select of the b3 pack. */
export async function openLevelB3(page: Page, url: string, id: string, opts: { touch?: boolean; levels?: 1 | 2 | 3 } = {}): Promise<void> {
  await openSelectB3(page, url, [], opts);
  const tile = page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`);
  await tile.scrollIntoViewIfNeeded();
  await (opts.touch ? tile.tap() : tile.click());
  await expect.poll(() => screen(page)).toBe('build');
}

/** Run the level's reference (a pass) and wait for the result panel. */
export async function passReferenceB3(page: Page, i: 1 | 2 | 3) {
  await useDesign(page, b3Levels()[i - 1].reference);
  const r = await runTest(page);
  expect(r.passed, `fixture ${i} reference passes`).toBe(true);
  return r;
}

/** Open the book from the level select's "Bridge book (n of m)" button. */
export async function openBookFromSelect(page: Page, touch = false): Promise<void> {
  const btn = page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-bridge-book"]');
  await (touch ? btn.tap() : btn.click());
  await expect(byTestId(page, 'bridge-book')).toBeVisible();
}
