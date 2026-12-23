// M18b3 copy of tests/acceptance/m18/bridge-book.spec.ts: AC-M18-18 as revised for the travel-diary book (AC-M18-50 and 51 say how the
// book itself behaves; this keeps what AC-M18-18 still says). The list of entries becomes one spread and one tab per level; a locked spread
// says what to pass and never names the bridge; an open spread links to Wikipedia and has Play this level (the card no longer opens from
// the book). The buttons `level-bridge-book` and `result-bridge-book` and the last-level panel are unchanged. It uses the b3 card fixtures
// (support/m18b3-cards.ts, two levels), so the fixture swap is not needed for it. Changed or new lines end `// M18b3 revision`.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-18 revised 2026-12-20, Conventions (M18b3); tests/support/hook-m18b3.ts):
//   Level select: `level-bridge-book` ("Bridge book (n of m)") inside the section data-pack="world", only while that pack is open; none in
//   the main section. The book: `bridge-book`, one `bridge-book-entry` tab per level and one `bridge-book-page` (the current spread). A locked
//   spread reads "Pass Level <n> · <level name> to add this card." (no level name while the level is locked: M20c2 revision) and never names the real bridge; an open one has `bridge-book-name`,
//   `-place`, `bridge-book-link` (href the card's link) and `bridge-book-play` (Play this level: that level's Build). `bridge-book-close`
//   and Esc close it. Result panel at the pack's last level after a pass: `result-bridge-book` ("Bridge book", opens the book) with Back to
//   build (result-back) and Level select (result-levels) still there and no result-next. Last crossing (main) is unchanged.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { getBookB3 } from '../../support/hook-m18b3';
import { openApp, runTest, screen, useDesign } from '../../support/loop';
import { levelJsonById, PROGRESS_KEY, savedProgress, usePackFixtureOn, useSavedProgressOn } from '../../support/m18-packs';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { waitForCard } from './support/m18-cards';
import { b3Card, b3Levels, openLevelB3, passReferenceB3 } from './support/m18b3-cards'; // M18b3 revision

const build = useTestBuild();
const world = (page: Page) => page.locator('[data-testid="level-pack"][data-pack="world"]');
const bookButton = (page: Page) => world(page).locator('[data-testid="level-bridge-book"]');
const tabs = (page: Page) => byTestId(page, 'bridge-book-entry');
const spread = (page: Page) => byTestId(page, 'bridge-book-page'); // M18b3 revision

async function openSelect(page: Page, save: string, touch = false) {
  await usePackFixtureOn(page, b3Levels(2)); // M18b3 revision
  await useSavedProgressOn(page, save);
  await openApp(page, build.url());
  await (touch ? byTestId(page, 'menu-play').tap() : byTestId(page, 'menu-play').click());
  await expect(byTestId(page, 'level-select')).toBeVisible();
}

test('AC-M18-18: the book button reads "Bridge book (n of m)" in the second pack’s header only while the pack is open; its locked spreads say what to pass and never name the bridge; an open spread links to Wikipedia; Play this level opens that level’s Build', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  // Closed pack (a fresh save): the section is there with its lock line, and there is no button.
  await openSelect(page, 'm18-fresh');
  await expect(world(page).locator('[data-testid="level-pack-lock"]'), 'fixture check: the pack is closed').toHaveCount(1);
  await expect(byTestId(page, 'level-bridge-book')).toHaveCount(0);
  // Open it (the save with every main level starred) and look again.
  await page.evaluate(({ key, text }) => localStorage.setItem(key, text), { key: PROGRESS_KEY, text: JSON.stringify(savedProgress('m18-before-m18-all-ten')) });
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await expect(world(page).locator('[data-testid="level-pack-lock"]'), 'fixture check: the pack is open').toHaveCount(0);
  await expect(bookButton(page)).toHaveText('Bridge book (0 of 2)');
  await expect(page.locator('[data-testid="level-pack"][data-pack="main"] [data-testid="level-bridge-book"]'), 'none in the main section').toHaveCount(0);
  await expect(byTestId(page, 'level-bridge-book')).toHaveCount(1);
  const b = (await bookButton(page).boundingBox())!;
  expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  // The book with nothing earned: two locked spreads, in order, that don't name the real bridge.
  await bookButton(page).click();
  await expect(byTestId(page, 'bridge-book')).toBeVisible();
  expect(await getBookB3(page)).toEqual({ open: true, page: 0, levelId: 'world-fixture-1', entries: [{ levelId: 'world-fixture-1', state: 'locked' }, { levelId: 'world-fixture-2', state: 'locked' }] }); // M18b3 revision
  await expect(tabs(page)).toHaveCount(2);
  expect(await tabs(page).evaluateAll((es) => es.map((e) => [e.getAttribute('data-level-id'), e.getAttribute('data-state')]))).toEqual([['world-fixture-1', 'locked'], ['world-fixture-2', 'locked']]);
  await expect(spread(page)).toContainText('Pass Level 1 · Fixture bridge 1 to add this card.'); // M18b3 revision
  await tabs(page).nth(1).click(); // M18b3 revision
  await expect(spread(page)).toContainText('Pass Level 2 to add this card.'); // M20c2 revision: level 2 is locked, so the book doesn't name it (AC-M20-11)
  await expect(spread(page)).not.toContainText('Fixture bridge 2'); // M20c2 revision
  const real = [b3Card(1), b3Card(2)].flatMap((c) => [c.name, c.place]);
  const book = (await byTestId(page, 'bridge-book').innerText()).toLowerCase();
  for (const t of real) expect(book, `a locked book never says "${t}"`).not.toContain(t.toLowerCase());
  await byTestId(page, 'bridge-book-close').click();
  await expect(byTestId(page, 'bridge-book')).toHaveCount(0);
  // Earn the first card: the count and the spread change.
  await page.locator('[data-testid="level-tile"][data-level-id="world-fixture-1"]').click();
  await expect.poll(() => screen(page)).toBe('build');
  await passReferenceB3(page, 1); // M18b3 revision
  await waitForCard(page);
  await byTestId(page, 'bridge-card-close').click();
  await byTestId(page, 'result-levels').click();
  await expect(bookButton(page)).toHaveText('Bridge book (1 of 2)');
  await bookButton(page).click();
  const e = await getBookB3(page);
  expect(e.entries).toEqual([{ levelId: 'world-fixture-1', state: 'open' }, { levelId: 'world-fixture-2', state: 'locked' }]);
  expect([e.page, e.levelId], 'M18b3 revision: it opens on the newest stamped spread').toEqual([0, 'world-fixture-1']); // M18b3 revision
  await expect(byTestId(page, 'bridge-book-name')).toHaveText(b3Card(1).name); // M18b3 revision
  await expect(byTestId(page, 'bridge-book-place')).toHaveText(b3Card(1).place); // M18b3 revision
  await expect(byTestId(page, 'bridge-book-link'), 'an open spread links to Wikipedia').toHaveAttribute('href', b3Card(1).link);
  await tabs(page).nth(1).click(); // M18b3 revision
  await expect(byTestId(page, 'bridge-book-link'), 'a locked spread has no link').toHaveCount(0);
  await expect(byTestId(page, 'bridge-book-play'), 'and no button (M18b3: no "go to level" button)').toHaveCount(0); // M18b3 revision
  await tabs(page).nth(0).click(); // M18b3 revision
  await expect(byTestId(page, 'bridge-book-play')).toContainText('Play this level'); // M18b3 revision
  await byTestId(page, 'bridge-book-play').click(); // M18b3 revision
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id), 'its Build, as the tile opens it').toBe('world-fixture-1');
  expect((await getBookB3(page)).open).toBe(false);
});

test.describe('by touch', () => {
  test.use(IPAD);

  test('AC-M18-18: at the pack’s last level the main button is "Bridge book" (with Back to build and Level select, no Next); it opens the book, which fits the screen, has controls of at least 44 x 44 px, and closes by × and Esc; Last crossing is unchanged', async ({ page }) => {
    await page.setViewportSize(IPAD_LANDSCAPE);
    await openLevelB3(page, build.url(), 'world-fixture-1', { touch: true, levels: 2 }); // M18b3 revision
    await passReferenceB3(page, 1);
    await expect(byTestId(page, 'result-next'), 'fixture check: Next is there at level 1').toBeVisible();
    await expect(byTestId(page, 'result-bridge-book'), 'but no Bridge book there').toHaveCount(0);
    await waitForCard(page);
    await byTestId(page, 'bridge-card-close').tap();
    await byTestId(page, 'result-next').tap();
    await expect.poll(() => page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('world-fixture-2');
    await passReferenceB3(page, 2);
    await waitForCard(page);
    await byTestId(page, 'bridge-card-close').tap();
    const btn = byTestId(page, 'result-bridge-book');
    await expect(btn).toHaveText('Bridge book');
    await expect(byTestId(page, 'result-next')).toBeHidden();
    await expect(byTestId(page, 'result-back')).toBeVisible();
    await expect(byTestId(page, 'result-levels')).toBeVisible();
    await expect(btn, 'the main button').toHaveClass(/\bprimary\b/);
    const bb = (await btn.boundingBox())!;
    expect(Math.min(bb.width, bb.height)).toBeGreaterThanOrEqual(44);
    await btn.tap();
    await expect(byTestId(page, 'bridge-book')).toBeVisible();
    const bk = await getBookB3(page);
    expect(bk.open).toBe(true);
    expect(bk.entries, 'both cards earned').toEqual([{ levelId: 'world-fixture-1', state: 'open' }, { levelId: 'world-fixture-2', state: 'open' }]);
    expect([bk.page, bk.levelId], 'M18b3 revision: the newest stamped spread').toEqual([1, 'world-fixture-2']); // M18b3 revision
    const box = (await byTestId(page, 'bridge-book').boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(IPAD_LANDSCAPE.width + 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(IPAD_LANDSCAPE.height + 0.5);
    for (const id of ['bridge-book-close']) {
      const c = (await byTestId(page, id).boundingBox())!;
      expect(Math.min(c.width, c.height), id).toBeGreaterThanOrEqual(44);
    }
    for (const en of await tabs(page).all()) {
      const c = (await en.boundingBox())!;
      expect(Math.min(c.width, c.height), 'a tab').toBeGreaterThanOrEqual(44);
    }
    await byTestId(page, 'bridge-book-close').tap();
    expect((await getBookB3(page)).open).toBe(false);
    await btn.tap();
    expect((await getBookB3(page)).open).toBe(true);
    await page.keyboard.press('Escape');
    expect((await getBookB3(page)).open, 'Esc closes it').toBe(false);
    await expect(byTestId(page, 'result-panel'), 'the result panel is still there').toBeVisible();
    // Last crossing: the main pack's last level is unchanged: no Next, no Bridge book, Back to build is the main button.
    await byTestId(page, 'result-levels').tap();
    await page.locator('[data-testid="level-tile"][data-level-id="last-crossing"]').scrollIntoViewIfNeeded();
    await page.locator('[data-testid="level-tile"][data-level-id="last-crossing"]').tap();
    await expect.poll(() => screen(page)).toBe('build');
    await useDesign(page, levelJsonById('last-crossing').reference);
    const r = await runTest(page);
    expect(r.passed, 'fixture check: Last crossing’s reference passes').toBe(true);
    await expect(byTestId(page, 'result-bridge-book')).toHaveCount(0);
    await expect(byTestId(page, 'result-next')).toBeHidden();
    await expect(byTestId(page, 'result-back')).toHaveClass(/\bprimary\b/);
  });
});
