// M18b3 acceptance: the drawing on the bridge card (AC-M18-49). Fixture pack of the b3 cards (tests/fixtures/m18/world-card-b3-*.json: short
// cards with `about` and a small `picture`); fake clock (useTestBuild), so the card's 0.6 s delay is fast-forwarded.
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18b3) and AC-M18-49; tests/support/hook-m18b3.ts):
//   `bridge-card-drawing` is the card's picture (an <svg>, or an element holding it), between `bridge-card-kicker` and `bridge-card-name`,
//   showing the level's `picture`. At 1024 x 768 and 1280 x 800 it is at least 150 px wide, the card doesn't overlap the result panel's
//   buttons (AC-M18-17's rule: no overlap, and the buttons don't move by more than 1 px), and every part of the card is inside the card and
//   inside the viewport, with the page not scrolling. "Opened from the book, the card shows the same drawing" is read as: the book's open
//   spread (`bridge-book-drawing`) shows the same picture as the card (the book has no other way to open the card; see the report).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { getBookB3 } from '../../support/hook-m18b3';
import { getCard } from '../../support/hook-m18b1';
import { b3Card, openBookFromSelect, openLevelB3, openSelectB3, passReferenceB3 } from './support/m18b3-cards';
import { overlap, waitForCard, type Box } from './support/m18-cards';

const build = useTestBuild();
const BUTTONS = ['result-next', 'result-back', 'result-replay', 'result-levels'] as const;
const visibleBoxes = async (page: Page) => {
  const out: Record<string, Box> = {};
  for (const id of BUTTONS) if (await byTestId(page, id).isVisible()) out[id] = (await byTestId(page, id).boundingBox())!;
  return out;
};
/** The picture's inner markup as the browser parses it, against the markup the page shows in `testId` (the <svg> itself or inside it). */
async function showsPicture(page: Page, testId: string, picture: string): Promise<boolean> {
  return page.evaluate(
    ({ testId, picture }) => {
      const want = document.createElement('div');
      want.innerHTML = picture;
      const el = document.querySelector(`[data-testid="${testId}"]`);
      const svg = el instanceof SVGSVGElement ? el : el?.querySelector('svg');
      return !!svg && !!want.querySelector('svg') && svg.innerHTML === want.querySelector('svg')!.innerHTML;
    },
    { testId, picture },
  );
}

for (const size of [{ width: 1024, height: 768 }, { width: 1280, height: 800 }]) {
  test(`AC-M18-49: at ${size.width} x ${size.height} the first pass opens the card with its drawing between the kicker and the name, at least 150 px wide, clear of the buttons, all inside the screen`, async ({ page }) => {
    await page.setViewportSize(size);
    await openLevelB3(page, build.url(), 'world-fixture-1');
    await passReferenceB3(page, 1);
    const before = await visibleBoxes(page);
    expect(Object.keys(before).length, 'fixture check: the panel’s buttons are there').toBeGreaterThanOrEqual(3);
    const info = await waitForCard(page);
    expect([info.open, info.levelId, info.from], 'fixture check: the card opened').toEqual([true, 'world-fixture-1', 'result']);

    const drawing = byTestId(page, 'bridge-card-drawing');
    await expect(drawing).toBeVisible();
    expect(await showsPicture(page, 'bridge-card-drawing', b3Card(1).picture), 'it is the level’s picture').toBe(true);
    const box = (await drawing.boundingBox())!;
    expect(box.width, 'at least 150 px wide').toBeGreaterThanOrEqual(150);
    // Order: kicker, drawing, name (top to bottom).
    const kicker = (await byTestId(page, 'bridge-card-kicker').boundingBox())!;
    const name = (await byTestId(page, 'bridge-card-name').boundingBox())!;
    expect(box.y, 'the drawing is below the kicker').toBeGreaterThanOrEqual(kicker.y + kicker.height - 1);
    expect(name.y, 'the name is below the drawing').toBeGreaterThanOrEqual(box.y + box.height - 1);

    // The card doesn't overlap the panel's buttons, and they don't move.
    const card = (await byTestId(page, 'bridge-card').boundingBox())!;
    const withCard = await visibleBoxes(page);
    for (const [id, b] of Object.entries(withCard)) {
      expect(overlap(card, b), `the card doesn't overlap ${id}`).toBe(false);
      for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - before[id][k]), `${id} ${k} doesn't move`).toBeLessThanOrEqual(1);
    }
    // Everything in the card is visible without scrolling the page.
    expect(card.x).toBeGreaterThanOrEqual(0);
    expect(card.y).toBeGreaterThanOrEqual(0);
    expect(card.x + card.width).toBeLessThanOrEqual(size.width + 0.5);
    expect(card.y + card.height).toBeLessThanOrEqual(size.height + 0.5);
    for (const id of ['bridge-card-kicker', 'bridge-card-drawing', 'bridge-card-name', 'bridge-card-place', 'bridge-card-year', 'bridge-card-span', 'bridge-card-why', 'bridge-card-more', 'bridge-card-link', 'bridge-card-close']) {
      const b = (await byTestId(page, id).boundingBox())!;
      expect(b, `${id} is in the card`).not.toBeNull();
      expect(b.x, id).toBeGreaterThanOrEqual(card.x - 1);
      expect(b.y, id).toBeGreaterThanOrEqual(card.y - 1);
      expect(b.x + b.width, id).toBeLessThanOrEqual(card.x + card.width + 1);
      expect(b.y + b.height, id).toBeLessThanOrEqual(card.y + card.height + 1);
    }
    const scroll = await page.evaluate(() => ({ h: document.documentElement.scrollHeight - innerHeight, w: document.documentElement.scrollWidth - innerWidth }));
    expect(scroll.h, 'the page doesn’t scroll (y)').toBeLessThanOrEqual(1);
    expect(scroll.w, 'the page doesn’t scroll (x)').toBeLessThanOrEqual(1);
  });
}

// M18b3 revision (2026-12-22; the user agreed): the same checks in the other order. A pass of a level that already has a star is not a first
// pass, so no card opens; so the first pass comes first (no stars), and the book is opened afterwards, when the level has its star.
test('AC-M18-49: opened from the book, the same picture: the book’s open spread shows the card’s drawing', async ({ page }) => {
  await openLevelB3(page, build.url(), 'world-fixture-1');
  await page.setViewportSize({ width: 1024, height: 768 });
  await passReferenceB3(page, 1);
  await waitForCard(page);
  expect(await showsPicture(page, 'bridge-card-drawing', b3Card(1).picture), 'the card shows the level’s picture').toBe(true);
  await byTestId(page, 'bridge-card-close').click();
  await byTestId(page, 'result-levels').click();
  await openBookFromSelect(page);
  const b = await getBookB3(page);
  expect([b.open, b.levelId], 'the book opens on the one stamped spread').toEqual([true, 'world-fixture-1']);
  expect(await showsPicture(page, 'bridge-book-drawing', b3Card(1).picture), 'the book shows the same picture').toBe(true);
  expect((await getCard(page)).open, 'the card is closed').toBe(false);
});
