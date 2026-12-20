// M18b1 acceptance: the bridge book and "Bridge book" at the pack's last level (AC-M18-18). Fixture pack `world` of two levels with
// short cards (tests/fixtures/m18/world-card-fixture-1 and -2.json; level names "Fixture bridge 1" and "Fixture bridge 2", card names
// "Fixture Bridge One" and "Fixture Bridge Two"). Fake clock (useTestBuild).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18b1) and AC-M18-18; tests/support/hook-m18b1.ts):
//   Level select: `level-bridge-book` ("Bridge book (n of m)": n = pack levels with a star, m = pack levels) inside the section
//   data-testid="level-pack" data-pack="world", only while that pack is open; none in the main section.
//   The book: `bridge-book` (dialog), one `bridge-book-entry` per pack level in order, with data-level-id and data-state "open" or
//   "locked"; an open entry shows the card's name and place and, tapped, opens the card (getCard().from === 'book') with
//   `bridge-card-close` and `bridge-card-play` ("Play this level", which opens that level's Build); a locked entry reads
//   "Pass Level <n> · <level name> to add this card." and never names the real bridge. `bridge-book-close`, and Esc, close it.
//   Result panel at the pack's last level after a pass: `result-bridge-book` ("Bridge book", opens the book) with Back to build
//   (result-back) and Level select (result-levels) still there and no result-next. Last crossing (main) is unchanged.
//   getBook() is { open, entries: { levelId, state }[] }.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { getBook, getCard } from '../../support/hook-m18b1';
import { openApp, runTest, screen, useDesign } from '../../support/loop';
import { levelJsonById, PROGRESS_KEY, savedProgress, usePackFixtureOn, useSavedProgressOn } from '../../support/m18-packs';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { cardLevels, cardOf, openCardLevel, passReference, waitForCard } from './support/m18-cards';

const build = useTestBuild();
const world = (page: Page) => page.locator('[data-testid="level-pack"][data-pack="world"]');
const bookButton = (page: Page) => world(page).locator('[data-testid="level-bridge-book"]');
const entries = (page: Page) => byTestId(page, 'bridge-book-entry');

async function openSelect(page: Page, save: string, touch = false) {
  await usePackFixtureOn(page, cardLevels());
  await useSavedProgressOn(page, save);
  await openApp(page, build.url());
  await (touch ? byTestId(page, 'menu-play').tap() : byTestId(page, 'menu-play').click());
  await expect(byTestId(page, 'level-select')).toBeVisible();
}

test('AC-M18-18: the book button reads "Bridge book (n of m)" in the second pack’s header only while the pack is open; its locked entries say what to pass and never name the bridge; an open entry opens the card; Play this level opens that level’s Build', async ({ page }) => {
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
  // The book with nothing earned: two locked entries, in order, that don't name the real bridge.
  await bookButton(page).click();
  await expect(byTestId(page, 'bridge-book')).toBeVisible();
  expect(await getBook(page)).toEqual({ open: true, entries: [{ levelId: 'world-fixture-1', state: 'locked' }, { levelId: 'world-fixture-2', state: 'locked' }] });
  await expect(entries(page)).toHaveCount(2);
  expect(await entries(page).evaluateAll((es) => es.map((e) => [e.getAttribute('data-level-id'), e.getAttribute('data-state')]))).toEqual([['world-fixture-1', 'locked'], ['world-fixture-2', 'locked']]);
  await expect(entries(page).nth(0)).toContainText('Pass Level 1 · Fixture bridge 1 to add this card.');
  await expect(entries(page).nth(1)).toContainText('Pass Level 2 · Fixture bridge 2 to add this card.');
  const real = [cardOf(1), cardOf(2)].flatMap((c) => [c.name, c.place]);
  const book = (await byTestId(page, 'bridge-book').innerText()).toLowerCase();
  for (const t of real) expect(book, `a locked book never says "${t}"`).not.toContain(t.toLowerCase());
  await byTestId(page, 'bridge-book-close').click();
  await expect(byTestId(page, 'bridge-book')).toHaveCount(0);
  // Earn the first card: the count and the entry change.
  await page.locator('[data-testid="level-tile"][data-level-id="world-fixture-1"]').click();
  await expect.poll(() => screen(page)).toBe('build');
  await passReference(page, 'world-fixture-1');
  await waitForCard(page);
  await byTestId(page, 'bridge-card-close').click();
  await byTestId(page, 'result-levels').click();
  await expect(bookButton(page)).toHaveText('Bridge book (1 of 2)');
  await bookButton(page).click();
  const e = await getBook(page);
  expect(e.entries).toEqual([{ levelId: 'world-fixture-1', state: 'open' }, { levelId: 'world-fixture-2', state: 'locked' }]);
  await expect(entries(page).nth(0)).toContainText(cardOf(1).name);
  await expect(entries(page).nth(0)).toContainText(cardOf(1).place);
  await expect(entries(page).nth(0).getByTestId('bridge-book-link'), 'M18b1 revision 2026-12-20: an open entry links to Wikipedia').toHaveAttribute('href', cardOf(1).link);
  await expect(entries(page).nth(1).getByTestId('bridge-book-link'), 'a locked entry has no link').toHaveCount(0);
  await expect(entries(page).nth(1)).toContainText('Pass Level 2 · Fixture bridge 2 to add this card.');
  await entries(page).nth(1).click();
  expect((await getCard(page)).open, 'a locked entry opens nothing').toBe(false);
  await entries(page).nth(0).click();
  const info = await getCard(page);
  expect([info.open, info.levelId, info.from]).toEqual([true, 'world-fixture-1', 'book']);
  await expect(byTestId(page, 'bridge-card-name')).toHaveText(cardOf(1).name);
  await expect(byTestId(page, 'bridge-card-play')).toHaveText('Play this level');
  await expect(byTestId(page, 'bridge-card-close')).toBeVisible();
  await byTestId(page, 'bridge-card-play').click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id), 'its Build, as the tile opens it').toBe('world-fixture-1');
  expect((await getCard(page)).open).toBe(false);
  expect((await getBook(page)).open).toBe(false);
});

test.describe('by touch', () => {
  test.use(IPAD);

  test('AC-M18-18: at the pack’s last level the main button is "Bridge book" (with Back to build and Level select, no Next); it opens the book, which fits the screen, has controls of at least 44 x 44 px, and closes by × and Esc; Last crossing is unchanged', async ({ page }) => {
    await page.setViewportSize(IPAD_LANDSCAPE);
    await openCardLevel(page, build.url(), 'world-fixture-1', { touch: true });
    await passReference(page, 'world-fixture-1');
    await expect(byTestId(page, 'result-next'), 'fixture check: Next is there at level 1').toBeVisible();
    await expect(byTestId(page, 'result-bridge-book'), 'but no Bridge book there').toHaveCount(0);
    await waitForCard(page);
    await byTestId(page, 'bridge-card-close').tap();
    await byTestId(page, 'result-next').tap();
    await expect.poll(() => page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('world-fixture-2');
    await passReference(page, 'world-fixture-2');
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
    const bk = await getBook(page);
    expect(bk.open).toBe(true);
    expect(bk.entries, 'both cards earned').toEqual([{ levelId: 'world-fixture-1', state: 'open' }, { levelId: 'world-fixture-2', state: 'open' }]);
    const box = (await byTestId(page, 'bridge-book').boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(IPAD_LANDSCAPE.width + 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(IPAD_LANDSCAPE.height + 0.5);
    for (const id of ['bridge-book-close']) {
      const c = (await byTestId(page, id).boundingBox())!;
      expect(Math.min(c.width, c.height), id).toBeGreaterThanOrEqual(44);
    }
    for (const en of await entries(page).all()) {
      const c = (await en.boundingBox())!;
      expect(Math.min(c.width, c.height), 'an entry').toBeGreaterThanOrEqual(44);
    }
    await byTestId(page, 'bridge-book-close').tap();
    expect((await getBook(page)).open).toBe(false);
    await btn.tap();
    expect((await getBook(page)).open).toBe(true);
    await page.keyboard.press('Escape');
    expect((await getBook(page)).open, 'Esc closes it').toBe(false);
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
