// M18b3 acceptance: the travel-diary book (AC-M18-50). Fixture pack of three levels with b3 cards (tests/fixtures/m18/world-card-b3-1 to -3.json;
// level names "Fixture bridge 1" to "Fixture bridge 3", card names "Fixture Bridge One", "Two" and "Three"). Fake clock (useTestBuild).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18b3) "DOM, the book" and AC-M18-50; tests/support/hook-m18b3.ts):
//   `level-bridge-book` ("Bridge book (n of m)", unchanged) opens the book `bridge-book`. One spread per level, in the pack's order, in
//   `bridge-book-page` (data-level-id, data-state "open"|"locked", data-index; the only one in the DOM). The book opens on the newest stamped
//   spread (the passed level with the highest index), or spread 0 when none is passed; it remembers nothing between openings.
//   Open: `bridge-book-drawing` (the level's <svg> picture), `bridge-book-stamp` data-state="passed" (name, place and PASSED, no date),
//   `bridge-book-name`, `-place`, `-year`, `-span`, `bridge-book-about` (the card's `about`, never its `why`), `bridge-book-link` (href =
//   the card's link, target _blank), `bridge-book-play` ("Play this level": opens that level's Build).
//   Locked: an empty frame (no <svg> picture), `bridge-book-stamp` data-state="locked" with no name or place, the text
//   "Pass Level <n> to add this card." (with the level's name once it can be played: M20c2 revision), no button and no link, and nothing naming the real bridge anywhere in it or its tab.
//   Paging: `bridge-book-prev` / `-next` (disabled at the ends), a swipe of more than 60 px (touch), the numbered tabs (`bridge-book-entry`,
//   data-level-id, data-state, aria-current on the current one; a locked tab's aria-label is exactly "Level <n>, not yet visited"),
//   ArrowLeft / ArrowRight; each changes getBook().page by the expected amount. `bridge-book-close` or Esc closes it.
//   getBook() is { open, page, levelId, entries: { levelId, state }[] }.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { getBookB3 } from '../../support/hook-m18b3';
import { screen } from '../../support/loop';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { B3_IDS, b3Card, openBookFromSelect, openSelectB3, type B3Card } from './support/m18b3-cards';

const build = useTestBuild();
const world = (page: Page) => page.locator('[data-testid="level-pack"][data-pack="world"]');
const tabs = (page: Page) => byTestId(page, 'bridge-book-entry');
const spread = (page: Page) => byTestId(page, 'bridge-book-page');
const NAMES: Record<1 | 2 | 3, string> = { 1: 'Fixture bridge 1', 2: 'Fixture bridge 2', 3: 'Fixture bridge 3' };

async function openBook(page: Page, passed: (1 | 2 | 3)[], touch = false) {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await openSelectB3(page, build.url(), passed, { touch });
  await openBookFromSelect(page, touch);
}
const pageNo = async (page: Page) => (await getBookB3(page)).page;
/** The picture's inner markup as the browser parses it, against what the spread's drawing shows. */
const drawingIs = (page: Page, picture: string) =>
  page.evaluate((picture) => {
    const want = document.createElement('div');
    want.innerHTML = picture;
    const el = document.querySelector('[data-testid="bridge-book-drawing"]');
    const svg = el instanceof SVGSVGElement ? el : el?.querySelector('svg');
    return !!svg && !!want.querySelector('svg') && svg.innerHTML === want.querySelector('svg')!.innerHTML;
  }, picture);

test('AC-M18-50: with nothing passed the book opens on spread 1, every entry locked, and the button counts "0 of 3"', async ({ page }) => {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await openSelectB3(page, build.url(), []);
  await expect(world(page).locator('[data-testid="level-bridge-book"]')).toHaveText('Bridge book (0 of 3)');
  await openBookFromSelect(page);
  expect(await getBookB3(page)).toEqual({ open: true, page: 0, levelId: 'world-fixture-1', entries: B3_IDS.map((levelId) => ({ levelId, state: 'locked' })) });
  await expect(spread(page)).toHaveCount(1);
  await expect(spread(page)).toHaveAttribute('data-level-id', 'world-fixture-1');
  await expect(spread(page)).toHaveAttribute('data-state', 'locked');
  await expect(spread(page)).toHaveAttribute('data-index', '0');
});

test('AC-M18-50: with levels 1 and 3 passed it opens on 3 (the highest index passed), and remembers nothing between openings', async ({ page }) => {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await openSelectB3(page, build.url(), [1, 3]);
  await expect(world(page).locator('[data-testid="level-bridge-book"]')).toHaveText('Bridge book (2 of 3)');
  await openBookFromSelect(page);
  const b = await getBookB3(page);
  expect([b.page, b.levelId], 'the newest stamped spread is the highest index passed').toEqual([2, 'world-fixture-3']);
  expect(b.entries).toEqual([{ levelId: 'world-fixture-1', state: 'open' }, { levelId: 'world-fixture-2', state: 'locked' }, { levelId: 'world-fixture-3', state: 'open' }]);
  await expect(spread(page)).toHaveAttribute('data-state', 'open');
  // Turn to spread 2, close, open again: it is on the newest again (nothing remembered).
  await byTestId(page, 'bridge-book-prev').click();
  expect(await pageNo(page)).toBe(1);
  await byTestId(page, 'bridge-book-close').click();
  await openBookFromSelect(page);
  expect(await pageNo(page), 'it remembers nothing').toBe(2);
});

test('AC-M18-50: an open spread shows the drawing, a stamp with the name, place and PASSED (no date), the name, place, year, span, `about` (not `why`), the Wikipedia link and Play this level; Play opens that level’s Build', async ({ page }) => {
  await openBook(page, [1, 2]);
  expect((await getBookB3(page)).levelId, 'fixture check: spread 2 (the newest) is on show').toBe('world-fixture-2');
  const c: B3Card = b3Card(2);
  expect(await drawingIs(page, c.picture), 'the level’s picture, as a drawing').toBe(true);
  const stamp = byTestId(page, 'bridge-book-stamp');
  await expect(stamp).toHaveAttribute('data-state', 'passed');
  const stampText = ((await stamp.textContent()) ?? '').toLowerCase();
  expect(stampText).toContain(c.name.toLowerCase());
  expect(stampText).toContain(c.place.toLowerCase());
  expect(stampText).toContain('passed');
  expect(stampText, 'no date on the stamp').not.toMatch(/\d/);
  for (const [id, text] of [['name', c.name], ['place', c.place], ['year', c.year], ['span', c.span], ['about', c.about]] as const) await expect(byTestId(page, `bridge-book-${id}`), id).toHaveText(text);
  // M18b3 revision (2026-12-22, play-test): the book also lists similar bridges and ends with the `why` line.
  await expect(byTestId(page, 'bridge-book-why')).toHaveText(`Why this structure works: ${c.why}`); // M18b3 revision (2026-12-22, the user: the line's lead-in)
  if (c.more.length) for (const m of c.more) await expect(byTestId(page, 'bridge-book-more')).toContainText(m);
  else await expect(byTestId(page, 'bridge-book-more')).toHaveCount(0);
  const link = byTestId(page, 'bridge-book-link');
  await expect(link).toHaveAttribute('href', c.link);
  await expect(link, 'it opens in a new tab').toHaveAttribute('target', '_blank');
  const play = byTestId(page, 'bridge-book-play');
  await expect(play).toContainText('Play this level');
  await play.click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id), 'that level’s Build').toBe('world-fixture-2');
  expect((await getBookB3(page)).open, 'the book is closed').toBe(false);
});

test('AC-M18-50: a locked spread has an empty frame, an empty outline stamp, "Pass Level n to add this card.", no button or link, and nothing that names the real bridge, in its page, its drawing or its tab', async ({ page }) => {
  await openBook(page, [1]);
  expect((await getBookB3(page)).page, 'fixture check: it opens on the one stamped spread, 0').toBe(0);
  await tabs(page).nth(2).click();
  expect(await getBookB3(page)).toMatchObject({ open: true, page: 2, levelId: 'world-fixture-3' });
  const c = b3Card(3);
  await expect(spread(page)).toHaveCount(1);
  await expect(spread(page)).toHaveAttribute('data-state', 'locked');
  await expect(spread(page)).toContainText('Pass Level 3 to add this card.'); // M20c2 revision: level 3 is locked, so the book doesn't name it (AC-M20-11)
  await expect(spread(page)).not.toContainText(NAMES[3]); // M20c2 revision
  // An empty frame: there, but no picture of the bridge.
  await expect(byTestId(page, 'bridge-book-drawing')).toBeVisible();
  expect(await byTestId(page, 'bridge-book-drawing').locator('svg[viewBox="0 0 200 120"]').count(), 'no <svg> picture').toBe(0);
  const stamp = byTestId(page, 'bridge-book-stamp');
  await expect(stamp).toHaveAttribute('data-state', 'locked');
  const stampText = ((await stamp.textContent()) ?? '').toLowerCase();
  for (const t of [c.name, c.place, 'passed']) expect(stampText, `an empty outline: no "${t}"`).not.toContain(t.toLowerCase());
  // No button and no link, and none of the open spread's parts.
  expect(await spread(page).locator('button, a, [role="button"], [role="link"]').count(), 'no button and no link').toBe(0);
  for (const id of ['bridge-book-play', 'bridge-book-link', 'bridge-book-about', 'bridge-book-more', 'bridge-book-why', 'bridge-book-name', 'bridge-book-place', 'bridge-book-year', 'bridge-book-span']) await expect(byTestId(page, id), id).toHaveCount(0);
  // Nothing names the real bridge: the page's text and markup, and its tab. (Spread 3 only: spreads 1 is open and may name its own bridge.)
  const html = await spread(page).evaluate((e) => e.outerHTML + (e as HTMLElement).innerText);
  for (const t of [c.name, c.place, c.year, c.span, c.about, 'wikipedia']) expect(html.toLowerCase(), `the locked spread never says "${t}"`).not.toContain(t.toLowerCase());
  const firstPath = /<path d="([^"]+)"/.exec(c.picture)![1];
  expect(await page.locator('[data-testid="bridge-book"]').evaluate((e) => e.outerHTML), 'the locked level’s picture isn’t in the page at all').not.toContain(firstPath);
  const tab = tabs(page).nth(2);
  await expect(tab).toHaveAttribute('data-state', 'locked');
  await expect(tab).toHaveAttribute('aria-label', 'Level 3, not yet visited');
  const tabText = (await tab.evaluate((e) => e.outerHTML + (e as HTMLElement).innerText)).toLowerCase();
  for (const t of [c.name, c.place]) expect(tabText, 'its tab').not.toContain(t.toLowerCase());
});

test('AC-M18-50: there is one tab per level showing its number, the current one has aria-current, and tapping a tab turns to its spread', async ({ page }) => {
  await openBook(page, [1, 2]);
  await expect(tabs(page)).toHaveCount(3);
  expect(await tabs(page).evaluateAll((es) => es.map((e) => [e.getAttribute('data-level-id'), e.getAttribute('data-state'), (e.textContent ?? '').trim()]))).toEqual([
    ['world-fixture-1', 'open', '1'],
    ['world-fixture-2', 'open', '2'],
    ['world-fixture-3', 'locked', '3'],
  ]);
  const current = () => tabs(page).evaluateAll((es) => es.map((e) => e.hasAttribute('aria-current')));
  expect(await current(), 'the newest stamped spread (2) is current').toEqual([false, true, false]);
  for (const i of [0, 2, 1]) {
    await tabs(page).nth(i).click();
    expect(await pageNo(page), `tab ${i + 1}`).toBe(i);
    expect((await getBookB3(page)).levelId).toBe(B3_IDS[i]);
    await expect(spread(page)).toHaveAttribute('data-index', String(i));
    expect(await current()).toEqual([0, 1, 2].map((k) => k === i));
  }
});

test('AC-M18-50: Previous and Next (disabled at the ends), the arrow keys and Close or Esc each change the page by the expected amount', async ({ page }) => {
  await openBook(page, []);
  const prev = byTestId(page, 'bridge-book-prev');
  const next = byTestId(page, 'bridge-book-next');
  expect(await pageNo(page)).toBe(0);
  await expect(prev, 'disabled on the first spread').toBeDisabled();
  await expect(next).toBeEnabled();
  await next.click();
  expect(await pageNo(page)).toBe(1);
  await expect(prev).toBeEnabled();
  await next.click();
  expect(await pageNo(page)).toBe(2);
  await expect(next, 'disabled on the last spread').toBeDisabled();
  await next.click({ force: true });
  expect(await pageNo(page), 'a disabled Next does nothing').toBe(2);
  await prev.click();
  expect(await pageNo(page)).toBe(1);
  await page.keyboard.press('ArrowRight');
  expect(await pageNo(page), 'ArrowRight').toBe(2);
  await page.keyboard.press('ArrowRight');
  expect(await pageNo(page), 'ArrowRight at the end does nothing').toBe(2);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  expect(await pageNo(page), 'ArrowLeft twice').toBe(0);
  await page.keyboard.press('ArrowLeft');
  expect(await pageNo(page), 'ArrowLeft at the start does nothing').toBe(0);
  await byTestId(page, 'bridge-book-close').click();
  await expect(byTestId(page, 'bridge-book')).toHaveCount(0);
  expect((await getBookB3(page)).open).toBe(false);
  await openBookFromSelect(page);
  await page.keyboard.press('Escape');
  await expect(byTestId(page, 'bridge-book'), 'Esc closes it').toHaveCount(0);
  expect((await getBookB3(page)).open).toBe(false);
});

test.describe('by touch', () => {
  test.use(IPAD);

  test('AC-M18-50: a swipe of more than 60 px turns the page (left for the next, right for the previous); a shorter one does not', async ({ page }) => {
    await openBook(page, [], true);
    const box = (await spread(page).boundingBox())!;
    const y = box.y + box.height / 2;
    const cx = box.x + box.width / 2;
    const fingers = await Fingers.on(page);
    expect(await pageNo(page)).toBe(0);
    await fingers.drag({ x: cx + 100, y }, { x: cx - 100, y });
    expect(await pageNo(page), 'a 200 px swipe left: next').toBe(1);
    await fingers.drag({ x: cx + 25, y }, { x: cx - 25, y });
    expect(await pageNo(page), 'a 50 px swipe is not enough').toBe(1);
    await fingers.drag({ x: cx - 100, y }, { x: cx + 100, y });
    expect(await pageNo(page), 'a swipe right: previous').toBe(0);
    await fingers.drag({ x: cx - 100, y }, { x: cx + 100, y });
    expect(await pageNo(page), 'a swipe right on the first spread does nothing').toBe(0);
    await fingers.drag({ x: cx + 100, y }, { x: cx - 100, y });
    await fingers.drag({ x: cx + 100, y }, { x: cx - 100, y });
    await fingers.drag({ x: cx + 100, y }, { x: cx - 100, y });
    expect(await pageNo(page), 'a swipe left on the last spread does nothing').toBe(2);
    // Tapping a tab by touch turns to it.
    await tabs(page).nth(0).tap();
    expect(await pageNo(page)).toBe(0);
  });
});
