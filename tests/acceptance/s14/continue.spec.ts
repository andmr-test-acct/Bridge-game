// S14: Continue remembers your site (AC-S14-10), on screen. Contract: ./continue.test.ts and ./pages.ts.
import { expect, test, type Page } from '@playwright/test';
import { Progress, type LastBridge, type StorageLike } from '../../../src/storage/progress';
import { byTestId, design, level, useTestBuild } from '../../support/game';
import { SIX_SIZES } from '../../support/hook-m20';
import { openApp, screen, useDesign } from '../../support/loop';
import { gap, partBoxes, type Rect } from '../m20/support/opening';
import { memory, ONE_ROAD } from '../m24/support/continue';
import { buildOn } from './pages';
import { SITE_ROWS } from './table';

// Revised 2026-12-29 (M27 slice B): Continue says Create · where it said Sandbox · .
const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
const [sandbox, river, soft] = SITE_ROWS;

/** The stored record, as the game itself writes it, so that no encoding is fixed here. */
function record(site: string): Record<string, string> {
  const storage = memory();
  new Progress(storage as StorageLike, []).lastBridge = { kind: 'free', site } as LastBridge;
  return Object.fromEntries(Array.from({ length: storage.length }, (_, i) => [storage.key(i)!, storage.getItem(storage.key(i)!)!]));
}
async function seed(page: Page, entries: Record<string, string>) {
  await page.addInitScript((list) => {
    if (sessionStorage.getItem('__s14')) return;
    sessionStorage.setItem('__s14', 'yes');
    for (const [k, v] of Object.entries(list)) localStorage.setItem(k, v);
  }, entries);
}
const words = (page: Page) => byTestId(page, 'menu-continue').locator('small');
async function goOn(page: Page, id: string) {
  await byTestId(page, 'menu-continue').click();
  await expect.poll(() => screen(page)).toBe('build');
  expect((await level(page)).id).toBe(id);
}
async function buildAndReload(page: Page, row: (typeof SITE_ROWS)[number]) {
  await byTestId(page, 'menu-sandbox').click();
  await buildOn(page, row);
  await useDesign(page, ONE_ROAD);
  await page.reload();
}

test('AC-S14-10: after building on River, Continue reads "Create · River" and opens it; then Ravine reads "Ravine"', async ({ page }) => {
  await openApp(page, build.url());
  await buildAndReload(page, river);
  await expect(words(page)).toHaveText('Create · River');
  await goOn(page, river.id);
  expect((await design(page)).members).toHaveLength(1);
  await byTestId(page, 'levels-button').click();
  await expect(words(page), 'without a reload too').toHaveText('Create · River');
  await page.reload();
  await buildAndReload(page, sandbox);
  await expect(words(page)).toHaveText('Create · Ravine');
  await goOn(page, 'sandbox');
});

for (const [what, entries] of [
  ['today’s record, which names no site', { 'bridge-game.continue': '1|free' }],
  ['a record naming a site that isn’t there', record('sandbox:nowhere')],
] as const) {
  test(`AC-S14-10: ${what}, opens Ravine`, async ({ page }) => {
    await seed(page, entries);
    await openApp(page, build.url());
    await expect(words(page)).toHaveText('Create · Ravine');
    await goOn(page, 'sandbox');
  });
}

test('AC-S14-10: with the longest site name, Continue fits at all six sizes', async ({ page }) => {
  await seed(page, record(soft.id));
  await openApp(page, build.url());
  await expect(words(page)).toHaveText(`Create · ${soft.name}`);
  for (const size of SIX_SIZES) {
    const what = `${size.width} × ${size.height}`;
    await page.setViewportSize(size);
    const lines = await words(page).evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || '17')));
    expect(lines, what).toBeLessThanOrEqual(2);
    expect(await words(page).evaluate((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1), `${what}: the name is whole`).toBe(false);
    const boxes: Rect[] = [];
    for (const id of ['menu-continue', 'menu-play', 'menu-sandbox']) {
      const b = (await byTestId(page, id).boundingBox())!;
      expect(b.height, what).toBeGreaterThanOrEqual(44);
      expect(b.y + b.height, what).toBeLessThanOrEqual(size.height);
      boxes.push({ left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height, name: id });
    }
    for (const part of ['cliff', 'deck', 'viaduct', 'near-tree', 'truss'])
      for (const p of await partBoxes(page, part)) for (const b of boxes) expect(gap(b, p), `${what}: ${b.name} to ${part}`).toBeGreaterThanOrEqual(8);
  }
});
