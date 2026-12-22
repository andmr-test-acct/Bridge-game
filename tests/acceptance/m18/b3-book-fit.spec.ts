// M18b3 acceptance: the book fits laptop and iPad (AC-M18-51). Fixture pack of three b3 levels (Fixture bridge 1 and 2 passed, 3 locked,
// standing in for the Stone arch, the Stone viaduct and the Railway truss). Fake clock (useTestBuild).
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-51; DOM ids in tests/support/hook-m18b3.ts), at 1280 x 800 (mouse) and at
// 1024 x 768 with touch: `bridge-book` is at least 85% of the viewport's width and of its height; the page never scrolls and neither does
// the book or a spread inside itself; every button, link and tab (every `button` and `a` in the book) is at least 44 x 44 px; text is at least
// 14 px (the stamp's curved text is exempt); on every spread the stamp's box overlaps none of the name, place, year, span, about
// text or any button. Tapping each tab shows that spread: stamped ones a `passed` stamp, the locked one an empty outline.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { getBookB3 } from '../../support/hook-m18b3';
import { IPAD } from '../../support/touch';
import { B3_IDS, openBookFromSelect, openSelectB3 } from './support/m18b3-cards';
import { overlap, type Box } from './support/m18-cards';

const build = useTestBuild();
const tabs = (page: Page) => byTestId(page, 'bridge-book-entry');

async function checkFit(page: Page, size: { width: number; height: number }, touch: boolean) {
  await page.setViewportSize(size);
  await openSelectB3(page, build.url(), [1, 2], { touch });
  await openBookFromSelect(page, touch);
  const book = (await byTestId(page, 'bridge-book').boundingBox())!;
  expect(book.width / size.width, 'at least 85% of the width').toBeGreaterThanOrEqual(0.85);
  expect(book.height / size.height, 'at least 85% of the height').toBeGreaterThanOrEqual(0.85);
  expect(book.x).toBeGreaterThanOrEqual(-0.5);
  expect(book.y).toBeGreaterThanOrEqual(-0.5);
  expect(book.x + book.width).toBeLessThanOrEqual(size.width + 0.5);
  expect(book.y + book.height).toBeLessThanOrEqual(size.height + 0.5);
  expect(await tabs(page).count(), 'fixture check: three tabs').toBe(3);
  const states: string[] = [];
  for (const i of [0, 1, 2]) {
    await (touch ? tabs(page).nth(i).tap() : tabs(page).nth(i).click());
    const info = await getBookB3(page);
    expect([info.page, info.levelId], `tab ${i + 1} shows its spread`).toEqual([i, B3_IDS[i]]);
    const stamp = byTestId(page, 'bridge-book-stamp');
    const state = (await stamp.getAttribute('data-state'))!;
    states.push(state);
    // Nothing scrolls.
    const scroll = await page.evaluate(() => {
      const over = (e: Element | null) => (e ? Math.max(e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth) : -1);
      const pageEl = document.querySelector('[data-testid="bridge-book-page"]');
      return { doc: Math.max(document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth), book: over(document.querySelector('[data-testid="bridge-book"]')), spread: over(pageEl) };
    });
    expect(scroll.doc, `spread ${i + 1}: the page doesn’t scroll`).toBeLessThanOrEqual(1);
    expect(scroll.book, `spread ${i + 1}: the book doesn’t scroll`).toBeLessThanOrEqual(1);
    expect(scroll.spread, `spread ${i + 1}: the spread doesn’t scroll`).toBeLessThanOrEqual(1);
    // Touch targets: every visible button, link and tab.
    const controls = await page.locator('[data-testid="bridge-book"]').locator('button, a').evaluateAll((es) =>
      es.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map((e) => { const r = e.getBoundingClientRect(); return { id: e.getAttribute('data-testid') ?? e.textContent?.trim() ?? e.tagName, w: r.width, h: r.height }; }),
    );
    expect(controls.length, `spread ${i + 1}: the buttons and tabs are there`).toBeGreaterThanOrEqual(6);
    for (const c of controls) expect(Math.min(c.w, c.h), `spread ${i + 1}: ${c.id} is at least 44 px`).toBeGreaterThanOrEqual(43.5);
    // Text at least 14 px (the stamp's curved text is decoration and exempt).
    const small = await page.locator('[data-testid="bridge-book"]').evaluate((root) => {
      const bad: string[] = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = (n.textContent ?? '').trim();
        const el = n.parentElement;
        if (!t || !el || el.closest('[data-testid="bridge-book-stamp"]') || el.closest('svg')) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 13.95) bad.push(`${t.slice(0, 30)} (${fs}px)`);
      }
      return bad;
    });
    expect(small, `spread ${i + 1}: text under 14 px`).toEqual([]);
    // The stamp covers nothing.
    const stampBox = (await stamp.boundingBox())!;
    expect(stampBox, `spread ${i + 1}: the stamp is there`).not.toBeNull();
    const others: Box[] = [];
    for (const id of ['bridge-book-name', 'bridge-book-place', 'bridge-book-year', 'bridge-book-span', 'bridge-book-about', 'bridge-book-more', 'bridge-book-why', 'bridge-book-link', 'bridge-book-play', 'bridge-book-prev', 'bridge-book-next', 'bridge-book-close']) {
      if (await byTestId(page, id).count()) others.push((await byTestId(page, id).boundingBox())!);
    }
    const locked = state === 'locked';
    expect(others.length, `spread ${i + 1}: parts to check against`).toBeGreaterThanOrEqual(locked ? 3 : 8);
    for (const o of others) expect(overlap(stampBox, o), `spread ${i + 1}: the stamp covers nothing (${JSON.stringify(o)})`).toBe(false);
  }
  expect(states, 'two stamped spreads and one empty outline').toEqual(['passed', 'passed', 'locked']);
}

test('AC-M18-51: at 1280 x 800 the book fills 85% of the screen, nothing scrolls, controls are 44 px and text 14 px, the stamp covers nothing, and each tab shows its spread', async ({ page }) => {
  await checkFit(page, { width: 1280, height: 800 }, false);
});

test.describe('by touch', () => {
  test.use(IPAD);
  test('AC-M18-51: at 1024 x 768 with touch the same holds', async ({ page }) => {
    await checkFit(page, { width: 1024, height: 768 }, true);
  });
});
