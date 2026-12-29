// M24, B-076 (AC-M24-06 to 08), on screen. Which bridge is "the last" is continue.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { profile, SIX_SIZES, starsFor, MAIN_IDS, WORLD_IDS } from '../../support/hook-m20';
import { openApp, screen, useDesign } from '../../support/loop';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { gap, partBoxes, type Rect } from '../m20/support/opening';
import { memory, ONE_ROAD, saveOf } from './support/continue';
import { pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
const CONTINUE = 'bridge-game.continue';
/** The widest name there can be: a sandbox name has at most 40 characters. */
const LONG = 'WWWWWWWWWW WWWWWWWWWW WWWWWWWWWW WWWWWWW';

/** Write the storage once, before the game starts. */
async function seed(page: Page, entries: Record<string, string>) {
  await page.addInitScript((list) => {
    if (sessionStorage.getItem('__m24')) return;
    sessionStorage.setItem('__m24', 'yes');
    for (const [k, v] of Object.entries(list)) localStorage.setItem(k, v);
  }, entries);
}
const passed = (n: number) => profile(starsFor(MAIN_IDS.slice(0, n), [2, 2]), { [MAIN_IDS[0]]: ONE_ROAD });
const withSave = (name: string) => {
  const storage = memory();
  const id = saveOf(storage, name);
  const entries: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) entries[storage.key(i)!] = storage.getItem(storage.key(i)!)!;
  return { entries, last: `save:${id}` };
};
const buttons = (page: Page) =>
  byTestId(page, 'main-menu')
    .locator('button')
    .filter({ visible: true })
    .evaluateAll((bs) => bs.map((b) => `${b.getAttribute('data-testid')}${b.classList.contains('primary') ? '!' : ''}`));

test('AC-M24-06: Continue opens the level you last changed, though you’ve passed it; without a record, as today', async ({ page }) => {
  await seed(page, { [PROGRESS_KEY]: JSON.stringify(passed(3)) });
  await openApp(page, build.url());
  await expect(byTestId(page, 'menu-continue')).toContainText('Level 4');
  await page.evaluate((k) => localStorage.setItem(k, 'level:first-crossing'), CONTINUE);
  await page.reload();
  await expect(byTestId(page, 'menu-continue')).toContainText('Level 1 · First crossing');
  await byTestId(page, 'menu-continue').click();
  await expect.poll(() => screen(page)).toBe('build');
  expect((await design(page)).members.length, 'its saved bridge').toBe(1);
});

// Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)
test('AC-M24-06: a bridge built in the sandbox alone: Continue shows, is the main button, and opens it', async ({ page }) => {
  await openApp(page, build.url());
  expect(await buttons(page)).toEqual(['menu-play!', 'menu-discover', 'menu-sandbox', 'menu-survive']); // Revised 2026-12-29 (M27 slice B)
  await byTestId(page, 'menu-sandbox').click();
  await pressBuildIt(page); // Revised 2026-12-29 (S14): by way of the chooser
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }] });
  await page.reload();
  expect(await buttons(page)).toEqual(['menu-continue!', 'menu-play', 'menu-discover', 'menu-sandbox', 'menu-survive']); // Revised 2026-12-29 (M27 slice B)
  // Revised 2026-12-29 (the user renamed the first site "Ravine").
  await expect(byTestId(page, 'menu-continue')).toContainText('Create · Ravine');
  await byTestId(page, 'menu-continue').click();
  await expect.poll(() => screen(page)).toBe('build');
  expect((await design(page)).members.length).toBe(1);
});

// Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)
test('AC-M24-06: with every level passed, Continue shows beside the message; a saved bridge that’s gone gives today’s screen', async ({ page }) => {
  await seed(page, { [PROGRESS_KEY]: JSON.stringify(profile(starsFor([...MAIN_IDS, ...WORLD_IDS], [3, 3]))), [CONTINUE]: 'free' });
  await openApp(page, build.url());
  await expect(byTestId(page, 'menu-message')).toBeVisible();
  expect(await buttons(page)).toEqual(['menu-continue!', 'menu-play', 'menu-discover', 'menu-sandbox', 'menu-survive']); // Revised 2026-12-29 (M27 slice B)
  await page.evaluate((k) => localStorage.setItem(k, 'save:gone'), CONTINUE);
  await page.reload();
  expect(await buttons(page)).toEqual(['menu-play!', 'menu-discover', 'menu-sandbox', 'menu-survive']); // Revised 2026-12-29 (M27 slice B)
});

test('AC-M24-07: a saved bridge’s name, at most two lines, fits at all six sizes', async ({ page }) => {
  const save = withSave(LONG);
  await seed(page, { ...save.entries, [PROGRESS_KEY]: JSON.stringify(passed(3)), [CONTINUE]: save.last });
  await openApp(page, build.url());
  await expect(byTestId(page, 'menu-continue')).toContainText('Create · WWWWWWWWWW');
  for (const size of SIX_SIZES) {
    const what = `${size.width} × ${size.height}`;
    await page.setViewportSize(size);
    const small = byTestId(page, 'menu-continue').locator('small');
    const lines = await small.evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || '17')));
    expect(lines, what).toBeLessThanOrEqual(2);
    expect(await small.evaluate((e) => e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).webkitLineClamp), `${what}: it ends with …`).toBe('2');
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
  await byTestId(page, 'menu-continue').click();
  await expect.poll(() => screen(page)).toBe('build');
});

test('AC-M24-08: the level selection marks Continue’s level; for a sandbox bridge, the first level without a star', async ({ page }) => {
  await seed(page, { [PROGRESS_KEY]: JSON.stringify(passed(3)), [CONTINUE]: 'level:first-crossing' });
  await openApp(page, build.url());
  const marked = () => page.locator('[data-testid="level-tile"]:has([data-testid="level-next"])');
  await byTestId(page, 'menu-play').click();
  await expect(marked()).toHaveCount(1);
  await expect(marked()).toContainText('First crossing');
  await page.evaluate((k) => localStorage.setItem(k, 'free'), CONTINUE);
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await expect(marked()).toHaveCount(1);
  await expect(marked()).toContainText('Soft ground');
});
