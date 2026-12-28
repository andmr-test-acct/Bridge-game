// M20c2 acceptance: the cards (AC-M20-09).
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"):
//   Kept test IDs and classes; new "level-picture" (the canvas in an open tile). A locked tile: .level-number and svg[data-icon="lock"].
//   A closed pack: one row, "level-pack-title", "level-pack-lock", svg[data-icon="lock"], no tiles (but any level already starred).
//   ASSUMED, not yet in the Conventions: the row's eight dots are [data-testid="level-pack-dot"] with data-filled="true"|"false".
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, profile, PROFILES, SIX_SIZES, starsFor, WORLD_IDS, worldPack, worldPackIds } from '../../support/hook-m20';
import { screen } from '../../support/loop';
import { savedProgress } from '../../support/m18-packs';
import { boxOf, openSelect, picturesShown, section, tile } from './support/selector-page';

const build = useTestBuild();
const LOCK_LINE = (have: number) => `Get a star on any 8 levels above to open these. You have ${have} of 8.`;

test('AC-M20-09: five cards in a row at every one of the six sizes, main in two full rows', async ({ page }) => {
  await openSelect(page, build.url(), { world: worldPack(9), save: PROFILES.main10, size: SIX_SIZES[0] });
  for (const size of SIX_SIZES) {
    await page.setViewportSize(size);
    for (const [pack, rows] of [
      ['main', [5, 5]],
      ['world', [5, 4]],
    ] as const) {
      await expect
        .poll(
          async () => {
            const tops = await section(page, pack)
              .locator('[data-testid="level-tile"]')
              .evaluateAll((ts) => ts.map((t) => Math.round(t.getBoundingClientRect().top)));
            const counts: number[] = [];
            tops.forEach((top, i) => (i > 0 && Math.abs(top - tops[i - 1]) <= 2 ? counts[counts.length - 1]++ : counts.push(1)));
            return counts;
          },
          { message: `${pack} at ${size.width} x ${size.height}: cards in each row` },
        )
        .toEqual([...rows]);
    }
  }
});

test("AC-M20-09: an open card has its picture, number, name and stars or \"Not played yet\"; stars as today", async ({ page }) => {
  const save = profile({ 'first-crossing': [3, 3], 'wider-gap': [2, 2], 'stronger-stuff': [1, 3] });
  await openSelect(page, build.url(), { save });
  await picturesShown(page);
  for (const [id, number, name, own, best] of [
    ['first-crossing', '1', 'First crossing', 3, 3],
    ['wider-gap', '2', 'Wider gap', 2, 2],
    ['stronger-stuff', '3', 'Stronger stuff', 1, 3],
    ['soft-ground', '4', 'Soft ground', 0, 0],
  ] as const) {
    const t = tile(page, id);
    await expect(t.locator('.level-number')).toHaveText(number);
    await expect(t.locator('.level-name')).toHaveText(name);
    await expect(t.locator('[data-testid="level-picture"]')).toBeVisible();
    await expect(t).toHaveAttribute('data-stars', String(own));
    await expect(t).toHaveAttribute('data-assisted-stars', String(best));
    const states = await t.locator('[data-testid="level-star"]').evaluateAll((s) => s.map((x) => x.getAttribute('data-state')));
    if (best === 0) {
      await expect(t.getByText('Not played yet')).toBeVisible();
      expect(states).toEqual([]);
    } else {
      expect(states, `${id}'s stars`).toEqual([0, 1, 2].map((i) => (i < own ? 'solid' : i < best ? 'assisted' : 'empty')));
      await expect(t.getByText('Not played yet')).toHaveCount(0);
    }
  }
});

test('AC-M20-09: a locked card shows its number and a padlock only, and tapping it does nothing', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main4 });
  await picturesShown(page);
  await expect(tile(page, 'river-crossing').locator('.level-name'), 'fixture check: an open card has a name').toHaveText('River crossing');
  for (const [id, number] of MAIN_IDS.slice(5).map((id, i) => [id, i + 6] as const)) {
    const t = tile(page, id);
    await expect(t, id).toHaveAttribute('data-locked', 'true');
    await expect(t.locator('.level-number')).toHaveText(String(number));
    await expect(t.locator('svg[data-icon="lock"]'), `${id}'s padlock`).toBeVisible();
    await expect(t.locator('[data-testid="level-picture"], canvas, img'), `${id}: no picture`).toHaveCount(0);
    await expect(t.locator('[data-testid="level-star"]'), `${id}: no stars`).toHaveCount(0);
    await expect(t, `${id}: only its number is written`).toHaveText(String(number), { useInnerText: true });
    await t.click({ force: true });
    expect(await screen(page), `tapping locked ${id}`).toBe('levels');
  }
});

test('AC-M20-09: a closed collection is one row: title, padlock, the line, eight dots with four filled, no cards, no Bridge book', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main4 });
  const world = section(page, 'world');
  await expect(world.locator('[data-testid="level-pack-title"]')).toHaveText('Bridges of the world');
  await expect(world.locator('[data-testid="level-pack-lock"]')).toHaveText(LOCK_LINE(4));
  await expect(world.locator('svg[data-icon="lock"]')).toBeVisible();
  const dots = world.locator('[data-testid="level-pack-dot"]');
  await expect(dots).toHaveCount(8);
  for (const d of await dots.all()) await expect(d).toBeVisible();
  await expect(world.locator('[data-testid="level-pack-dot"][data-filled="true"]')).toHaveCount(4);
  await expect(world.locator('[data-testid="level-tile"]')).toHaveCount(0);
  await expect(byTestId(page, 'level-bridge-book')).toHaveCount(0);
  await expect(section(page, 'main').locator('[data-testid="level-tile"]'), 'the main cards are there').toHaveCount(10);
});

test('AC-M20-09: an older save with a starred level in a closed collection shows that card under the row, with its own number', async ({ page }) => {
  await openSelect(page, build.url(), { world: worldPack(9), save: savedProgress('m18-stars-7-and-world-2') as typeof PROFILES.main7 });
  const world = section(page, 'world');
  const line = world.locator('[data-testid="level-pack-lock"]');
  await expect(line).toHaveText(LOCK_LINE(7));
  const cards = world.locator('[data-testid="level-tile"]');
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('data-level-id', worldPackIds(9)[1]);
  await expect(cards.locator('.level-number')).toHaveText('2');
  await expect(cards.locator('.level-name')).toHaveText('Covered wooden truss');
  const l = await boxOf(line);
  expect((await boxOf(cards)).y, 'under the row').toBeGreaterThanOrEqual(l.y + l.height - 0.5);
  await cards.click();
  await expect.poll(() => screen(page), { message: 'it is still playable' }).toBe('build');
});

test('AC-M20-09: the key line only with a star earned with help; the Bridge book beside its heading once open', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main8 });
  await expect(byTestId(page, 'level-tile'), 'fixture check: cards are there').toHaveCount(10 + WORLD_IDS.length);
  await expect(byTestId(page, 'level-select-key')).toBeHidden();
  await expect(tile(page, 'first-crossing').locator('[data-testid="level-picture"]'), 'fixture check: the new cards').toBeVisible();
  const book = section(page, 'world').locator('[data-testid="level-bridge-book"]');
  await expect(book).toBeVisible();
  await expect(book).toContainText('Bridge book');
  const h = await boxOf(section(page, 'world').locator('[data-testid="level-pack-title"]'));
  const b = await boxOf(book);
  expect(b.y, 'beside the heading: they share some height').toBeLessThan(h.y + h.height);
  expect(b.y + b.height).toBeGreaterThan(h.y);
  await page.evaluate(
    (text) => localStorage.setItem('bridge-game.progress', text),
    JSON.stringify(profile({ ...starsFor(MAIN_IDS.slice(0, 8), [1, 1]), 'wider-gap': [1, 3] })),
  );
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-select-key')).toBeVisible();
  await expect(byTestId(page, 'level-select-key')).toContainText('Earned with help');
});

test("AC-M20-09: the Bridge book: a book icon, beside its heading, both collection headings in its text size, its box as tall as the heading, 44 px to tap", async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main8 });
  const book = byTestId(page, 'level-bridge-book');
  await expect(book.locator('svg[aria-hidden="true"]')).toBeVisible();
  await expect(book).toContainText(`Bridge book (0 of ${WORLD_IDS.length})`); // M18c revision
  const heading = section(page, 'world').locator('[data-testid="level-pack-title"]');
  const h = await boxOf(heading);
  const b = await boxOf(book);
  expect(b.x - (h.x + h.width), 'beside the heading, not across the row').toBeGreaterThanOrEqual(0);
  expect(b.x - (h.x + h.width)).toBeLessThanOrEqual(24);
  expect(b.height, 'tap area').toBeGreaterThanOrEqual(44);
  const size = await book.evaluate((el) => getComputedStyle(el).fontSize);
  for (const pack of ['main', 'world']) await expect(section(page, pack).locator('[data-testid="level-pack-title"]')).toHaveCSS('font-size', size);
  // The whole drawn box: a computed height leaves out its padding and border.
  const drawn = await book.evaluate((el) => {
    const s = getComputedStyle(el, '::before');
    const extra = s.boxSizing === 'border-box' ? [] : [s.paddingTop, s.paddingBottom, s.borderTopWidth, s.borderBottomWidth];
    return [s.height, ...extra].reduce((sum, v) => sum + parseFloat(v), 0);
  });
  expect(Math.abs(drawn - h.height), `box ${drawn} px, heading ${h.height} px`).toBeLessThanOrEqual(0.5);
});
