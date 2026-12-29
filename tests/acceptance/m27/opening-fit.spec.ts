// M27 slice B: the opening fits (AC-M27-12). Contract: ./support.ts. The gap rule is M20's (opening-fit.spec.ts).
import { expect, test, type Page } from '@playwright/test';
import { waitForHook } from '../../support/browser';
import { byTestId, useTestBuild } from '../../support/game';
import { keepLocks } from '../../support/guide-flag';
import { MAIN_IDS, PROFILES, profile, SIX_SIZES, starsFor, WORLD_IDS } from '../../support/hook-m20';
import { openApp } from '../../support/loop';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { gap, partBoxes, scenery, swapProfile, type Rect } from '../m20/support/opening';
import { memory, saveOf } from '../m24/support/continue';
import { LOCKED_LINE, SIGNS } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
/** The widest name there can be: a saved bridge's name has at most 40 characters. */
const LONG = 'WWWWWWWWWW WWWWWWWWWW WWWWWWWWWW WWWWWWW';
const SOLID = ['cliff', 'deck', 'viaduct', 'near-tree', 'truss'];

async function fits(page: Page, ids: string[], size: { width: number; height: number }, what: string) {
  await expect(scenery(page), what).toHaveCount(1);
  const solid: Rect[] = [];
  for (const part of SOLID) solid.push(...await partBoxes(page, part));
  // All three bridges stay: the viaduct, the front truss, and a deck for each of the three.
  expect((await partBoxes(page, 'viaduct')).length, `${what}: the viaduct`).toBeGreaterThan(0);
  expect((await partBoxes(page, 'truss')).length, `${what}: the front bridge`).toBeGreaterThan(0);
  expect(await page.locator('[data-testid="screen-scenery"] [data-part="deck"]').count(), `${what}: three bridge decks`).toBeGreaterThanOrEqual(3);
  const items: Rect[] = [];
  for (const id of ids) {
    await expect(byTestId(page, id), `${what}: ${id}`).toBeVisible();
    const b = (await byTestId(page, id).boundingBox())!;
    if (id !== 'menu-message') expect(b.height, `${what}: ${id} is at least 44 high`).toBeGreaterThanOrEqual(43.9);
    items.push({ left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height, name: id });
  }
  const t = (await page.locator('[data-testid="main-menu"] h1').boundingBox())!;
  for (const r of [...items, { left: t.x, top: t.y, right: t.x + t.width, bottom: t.y + t.height, name: 'the title' }])
    expect(r.left >= -0.5 && r.top >= -0.5 && r.right <= size.width + 0.5 && r.bottom <= size.height + 0.5, `${what}: ${r.name} is on screen (${JSON.stringify(r)})`).toBe(true);
  const close: string[] = [];
  items.forEach((a, i) => {
    for (const p of solid) if (gap(a, p) < 7.9) close.push(`${a.name} and ${p.name}`);
    for (const b of items.slice(i + 1)) if (gap(a, b) < 7.9) close.push(`${a.name} and ${b.name}`);
  });
  expect([...new Set(close)], `${what}: at least 8 px clear`).toEqual([]);
  const cut = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-testid="main-menu"] button, [data-testid="main-menu"] button *')]
    .filter((e) => e.getClientRects().length && e.clientWidth > 0 && (e.scrollWidth > e.clientWidth + 1 || (e.tagName === 'BUTTON' && e.scrollHeight > e.clientHeight + 1)))
    .map((e) => e.textContent));
  expect(cut, `${what}: no sign's words are cut off`).toEqual([]);
}
const signIds = SIGNS.map((s) => s.id);

for (const size of SIX_SIZES) {
  test(`AC-M27-12: ${size.width} x ${size.height}: a new player, with the locked words`, async ({ page }) => {
    await page.setViewportSize(size);
    keepLocks(page);
    await openApp(page, build.url());
    await expect(byTestId(page, 'menu-survive'), 'fixture check: locked').toContainText(LOCKED_LINE);
    await fits(page, signIds, size, 'new');
  });

  test(`AC-M27-12: ${size.width} x ${size.height}: returning, and all passed with Continue and the longest name (B-087)`, async ({ page }) => {
    await page.setViewportSize(size);
    const storage = memory();
    const id = saveOf(storage, LONG);
    const entries: [string, string][] = [['bridge-game.continue', `save:${id}`]];
    for (let i = 0; i < storage.length; i++) entries.push([storage.key(i)!, storage.getItem(storage.key(i)!)!]);
    await page.addInitScript((list) => {
      if (sessionStorage.getItem('__m27')) return;
      sessionStorage.setItem('__m27', 'yes');
      for (const [k, v] of list) localStorage.setItem(k, v);
    }, entries);
    await openApp(page, build.url());
    await swapProfile(page, PROFILES.main4);
    await expect(byTestId(page, 'menu-continue')).toBeVisible();
    await fits(page, ['menu-continue', ...signIds], size, 'returning');
    await swapProfile(page, profile({ ...starsFor(MAIN_IDS, [3, 3]), ...starsFor(WORLD_IDS, [0, 3]) }));
    await expect(byTestId(page, 'menu-continue'), 'fixture check').toContainText('WWWWWWWWWW');
    await expect(byTestId(page, 'menu-message-how'), 'fixture check: three lines').toBeVisible();
    await fits(page, ['menu-message', 'menu-continue', ...signIds], size, 'all passed with Continue');
  });
}

test('AC-M27-12: the "can’t save" notice covers no sign', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['getItem', 'setItem', 'removeItem'] as const)
      Storage.prototype[name] = () => {
        throw new Error('storage refused');
      };
  });
  await page.setViewportSize(SIX_SIZES[0]);
  await page.goto(build.url());
  await waitForHook(page);
  expect(await page.evaluate((k) => { try { return localStorage.getItem(k); } catch { return 'refused'; } }, PROGRESS_KEY), 'fixture check').toBe('refused');
  for (const size of SIX_SIZES) {
    await page.setViewportSize(size);
    const notice = byTestId(page, 'storage-notice');
    await expect(notice).toBeVisible();
    const n = (await notice.boundingBox())!;
    for (const id of signIds) {
      const b = (await byTestId(page, id).boundingBox())!;
      const overlap = n.x < b.x + b.width && b.x < n.x + n.width && n.y < b.y + b.height && b.y < n.y + n.height;
      expect(overlap, `the notice covers ${id} at ${size.width} x ${size.height}`).toBe(false);
    }
  }
});
