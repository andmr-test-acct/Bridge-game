// M18a1 acceptance: one level select, a section per pack (AC-M18-04). Uses the fixture pack `world` (two levels).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a1)):
//   Level select: one section per pack with at least one level: data-testid="level-pack" data-pack="<id>"; its heading
//   "level-pack-title" ("First bridges", "Bridges of the world"); for a closed pack a line "level-pack-lock":
//   "Get a star on any 8 levels above to open these. You have <have> of 8."  Tiles keep data-testid="level-tile" and every
//   attribute and child they have today (data-level-id, data-stars, data-assisted-stars, data-locked, level-tile-assisted);
//   their ".level-number" counts within the pack. A locked tile shows the lock icon (svg[data-icon="lock"]).
//   Hook: getPacks() and getProgress() (with `pack` and `number`) as in tests/support/hook-m18.ts.
//   window.__bridgePackOverrides = { world: [...] } (an init script) replaces the pack's levels (test builds only).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { getPackProgress, getPacks } from '../../support/hook-m18';
import { openApp, screen } from '../../support/loop';
import { MAIN_TITLE, PROGRESS_KEY, usePackFixtureOn, useSavedProgressOn, WORLD_TITLE } from '../../support/m18-packs';
import { PLAN_IDS } from '../../support/m11';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const LOCK_LINE = (have: number) => `Get a star on any 8 levels above to open these. You have ${have} of 8.`;
const section = (page: Page, pack: string) => page.locator(`[data-testid="level-pack"][data-pack="${pack}"]`);
const tilesIn = (page: Page, pack: string) => section(page, pack).locator('[data-testid="level-tile"]');
const ids = (page: Page, pack: string) => tilesIn(page, pack).evaluateAll((ts) => ts.map((t) => t.getAttribute('data-level-id')));

async function openSelect(page: Page, opts: { save?: string; world?: unknown[]; viewport?: { width: number; height: number }; touch?: boolean } = {}) {
  if (opts.world !== undefined) await usePackFixtureOn(page, opts.world);
  else await usePackFixtureOn(page);
  if (opts.save) await useSavedProgressOn(page, opts.save);
  if (opts.viewport) await page.setViewportSize(opts.viewport);
  await openApp(page, build.url());
  const play = byTestId(page, 'menu-play');
  await (opts.touch ? play.tap() : play.click());
  await expect(byTestId(page, 'level-select')).toBeVisible();
}

/** Save stars (1) on these main levels, replacing the saved profile, then reload to level select. */
async function starMain(page: Page, count: number) {
  await page.evaluate(
    ({ key, ids }) => localStorage.setItem(key, JSON.stringify({ version: 1, levels: Object.fromEntries(ids.map((id) => [id, { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null }])) })),
    { key: PROGRESS_KEY, ids: PLAN_IDS.slice(0, count) },
  );
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-select')).toBeVisible();
}

test('AC-M18-04: two sections in order: "First bridges" with the ten main tiles (numbers 1 to 10, same attributes), then "Bridges of the world" numbered from 1', async ({ page }) => {
  await openSelect(page, { save: 'm18-stars-1-to-8' });
  await expect(byTestId(page, 'level-pack')).toHaveCount(2);
  expect(await byTestId(page, 'level-pack').evaluateAll((s) => s.map((x) => x.getAttribute('data-pack')))).toEqual(['main', 'world']);
  expect(await byTestId(page, 'level-pack-title').allTextContents()).toEqual([MAIN_TITLE, WORLD_TITLE]);
  await expect(section(page, 'world').locator('[data-testid="level-pack-title"]')).toHaveText(WORLD_TITLE);
  expect(await ids(page, 'main')).toEqual(PLAN_IDS);
  expect(await ids(page, 'world')).toEqual(['world-fixture-1', 'world-fixture-2']);
  for (let i = 0; i < 10; i++) await expect(tilesIn(page, 'main').nth(i).locator('.level-number'), `main tile ${i + 1}`).toHaveText(String(i + 1));
  for (let i = 0; i < 2; i++) await expect(tilesIn(page, 'world').nth(i).locator('.level-number'), `world tile ${i + 1}`).toHaveText(String(i + 1));
  // Every tile keeps today's attributes and its assisted-badge slot.
  for (const t of await byTestId(page, 'level-tile').all()) {
    for (const a of ['data-level-id', 'data-stars', 'data-assisted-stars', 'data-locked']) expect(await t.getAttribute(a), a).not.toBeNull();
    await expect(t.locator('[data-testid="level-tile-assisted"]')).toHaveCount(1);
  }
  // The hook: the progress list and the packs.
  const list = await getPackProgress(page);
  expect(list.map((l) => [l.id, l.pack, l.number])).toEqual([...PLAN_IDS.map((id, i) => [id, 'main', i + 1]), ['world-fixture-1', 'world', 1], ['world-fixture-2', 'world', 2]]);
  expect(await getPacks(page)).toEqual([
    { id: 'main', title: MAIN_TITLE, open: true, have: null, need: null, levels: PLAN_IDS },
    { id: 'world', title: WORLD_TITLE, open: true, have: 8, need: 8, levels: ['world-fixture-1', 'world-fixture-2'] },
  ]);
});

test('AC-M18-04: while closed: names shown, tiles locked with the lock icon, the line "Get a star on any 8 levels above … You have n of 8."; tapping does nothing', async ({ page }) => {
  await openSelect(page);
  await starMain(page, 3);
  await expect(section(page, 'world').locator('[data-testid="level-pack-lock"]')).toHaveText(LOCK_LINE(3));
  await expect(section(page, 'main').locator('[data-testid="level-pack-lock"]'), 'the always-open pack has no lock line').toHaveCount(0);
  for (let i = 0; i < 2; i++) {
    const tile = tilesIn(page, 'world').nth(i);
    await expect(tile).toHaveAttribute('data-locked', 'true');
    await expect(tile.locator('.level-name')).toHaveText(`Fixture bridge ${i + 1}`);
    await expect(tile.locator('svg[data-icon="lock"]'), 'the lock icon, as a locked main tile has').toHaveCount(1);
    await tile.click({ force: true }); // Revised 2026-12-19 (test-defect fix, the user agreed): a locked tile is aria-disabled, as M6's flow test also forces
    expect(await screen(page), 'tapping a locked tile does nothing').toBe('levels');
  }
  expect((await getPacks(page))[1]).toMatchObject({ id: 'world', open: false, have: 3, need: 8 });
  await starMain(page, 7);
  await expect(section(page, 'world').locator('[data-testid="level-pack-lock"]')).toHaveText(LOCK_LINE(7));
  await expect(tilesIn(page, 'world').first()).toHaveAttribute('data-locked', 'true');
  await expect(section(page, 'main').locator('svg[data-icon="lock"]').first(), 'fixture check: main tiles 8 to 10 are locked here and show the same icon').toBeVisible();
});

test('AC-M18-04: once open: no lock line, the first tile is open, the rest follow AC-M18-02; a tap opens the level', async ({ page }) => {
  await openSelect(page, { save: 'm18-stars-1-to-8' });
  await expect(byTestId(page, 'level-pack-lock')).toHaveCount(0);
  await expect(tilesIn(page, 'world').nth(0)).toHaveAttribute('data-locked', 'false');
  await expect(tilesIn(page, 'world').nth(1)).toHaveAttribute('data-locked', 'true');
  await tilesIn(page, 'world').nth(1).click({ force: true }); // locked (aria-disabled): see above
  expect(await screen(page), 'the second fixture level needs a star on the first').toBe('levels');
  await tilesIn(page, 'world').nth(0).click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('world-fixture-1');
});

test('AC-M18-04: a pack with no levels has no section (the level select looks as it does with the main pack alone)', async ({ page }) => {
  await openSelect(page, { world: [], save: 'm18-stars-1-to-8' });
  await expect(byTestId(page, 'level-pack')).toHaveCount(1);
  await expect(section(page, 'main')).toHaveCount(1);
  await expect(section(page, 'world')).toHaveCount(0);
  await expect(byTestId(page, 'level-tile')).toHaveCount(10);
  await expect(byTestId(page, 'level-pack-lock')).toHaveCount(0);
});

test.describe('AC-M18-04: iPad landscape', () => {
  test.use(IPAD);

  for (const [state, save, have] of [
    ['closed (the lock line shown)', 'm18-stars-1-to-7', 7],
    ['open', 'm18-stars-1-to-8', null],
  ] as const) {
    test(`AC-M18-04: iPad landscape, pack ${state}: every tile and button at least 44 × 44 px, nothing cut off, both sections reachable`, async ({ page }) => {
      await openSelect(page, { save, viewport: IPAD_LANDSCAPE, touch: true });
      const vp = page.viewportSize()!;
      const fits = async (name: string, loc: ReturnType<Page['locator']>) => {
        await loc.scrollIntoViewIfNeeded();
        const b = (await loc.boundingBox())!;
        expect(b.width, `${name} width`).toBeGreaterThanOrEqual(44);
        expect(b.height, `${name} height`).toBeGreaterThanOrEqual(44);
        expect(b.x >= -0.5 && b.y >= -0.5 && b.x + b.width <= vp.width + 0.5 && b.y + b.height <= vp.height + 0.5, `${name} is on screen: ${JSON.stringify(b)}`).toBe(true);
      };
      const tiles = byTestId(page, 'level-tile');
      expect(await tiles.count()).toBe(12);
      for (let i = 0; i < 12; i++) {
        await fits(`tile ${i + 1}`, tiles.nth(i));
        const cut = await tiles.nth(i).locator('.level-name').evaluate((el) => el.scrollWidth > el.clientWidth + 1);
        expect(cut, `tile ${i + 1}: its name isn't cut off`).toBe(false);
      }
      await fits('the Menu button', byTestId(page, 'level-select-back'));
      for (const h of await byTestId(page, 'level-pack-title').all()) {
        await h.scrollIntoViewIfNeeded();
        const b = (await h.boundingBox())!;
        expect(b.x >= 0 && b.x + b.width <= vp.width + 0.5 && b.y >= -0.5 && b.y + b.height <= vp.height + 0.5, 'a heading is on screen').toBe(true);
      }
      if (have !== null) {
        const line = byTestId(page, 'level-pack-lock');
        await line.scrollIntoViewIfNeeded();
        await expect(line).toHaveText(LOCK_LINE(have));
        const b = (await line.boundingBox())!;
        expect(b.x >= 0 && b.x + b.width <= vp.width + 0.5, 'the lock line is not cut off sideways').toBe(true);
      }
      const card = (await byTestId(page, 'level-select').boundingBox())!;
      expect(card.y + card.height, 'the card fits the screen (or its grid scrolls inside it)').toBeLessThanOrEqual(vp.height + 0.5);
      // The second section is reachable by touch: a tap on its first tile (open case) or nothing happens (closed case).
      const first = tilesIn(page, 'world').first();
      await first.scrollIntoViewIfNeeded();
      await first.tap({ force: true }); // closed: the tile is locked (aria-disabled), so force the tap
      expect(await screen(page)).toBe(have === null ? 'build' : 'levels');
    });
  }
});
