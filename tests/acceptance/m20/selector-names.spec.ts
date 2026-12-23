// M20c2 acceptance: what a screen reader hears (AC-M20-11).
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"): a tile's accessible name is the criterion's text; the
// screen's title is a level 1 heading and each collection's a level 2 heading; pictures and scenery are under aria-hidden="true".
// The Bridge book (M18b3): a page ("bridge-book-page") of a level that isn't open yet has no level name, in its text or its label.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { profile, PROFILES, type SavedProfile } from '../../support/hook-m20';
import { progress } from '../../support/loop';
import { openMenu, openSelect, picturesShown, scenerySvg, tile } from './support/selector-page';

const build = useTestBuild();

test('AC-M20-11: the accessible names: passed, passed with help, open, next and locked', async ({ page }) => {
  const save = profile({ 'first-crossing': [1, 1], 'wider-gap': [2, 2], 'stronger-stuff': [1, 3], 'soft-ground': [1, 1] });
  await openSelect(page, build.url(), { save });
  for (const [id, name] of [
    ['wider-gap', 'First bridges, level 2, Wider gap. 2 of 3 stars.'],
    ['stronger-stuff', 'First bridges, level 3, Stronger stuff. 1 of 3 stars, 2 more earned with help.'],
    ['river-crossing', 'First bridges, level 5, River crossing. Not played yet. Next level.'],
    ['cable-stays', 'First bridges, level 6, locked.'],
  ] as const) {
    await expect(tile(page, id), id).toHaveAccessibleName(name);
  }
});

test('AC-M20-11: an open world level never passed: "Bridges of the world, level 1, Stone arch. Not played yet."', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main8 });
  await expect(tile(page, 'stone-arch')).toHaveAccessibleName('Bridges of the world, level 1, Stone arch. Not played yet.');
});

/** Every string a player or screen reader could meet: text, aria-* attributes, title and alt, anywhere in the page's body. */
const said = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const out: string[] = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (!n.parentElement?.closest('script, style')) out.push(n.textContent ?? '');
    for (const el of document.body.querySelectorAll('*'))
      for (const a of el.attributes) if (a.name.startsWith('aria-') || a.name === 'title' || a.name === 'alt') out.push(a.value);
    // A name split over several elements still counts.
    out.push(document.body.textContent ?? '', (document.body as HTMLElement).innerText);
    return out.map((s) => s.replace(/\s+/g, ' '));
  });

async function expectNames(page: Page, where: string, selector: boolean) {
  const levels = await progress(page);
  const locked = levels.filter((l) => !l.unlocked);
  expect(locked.length, 'fixture check: some levels are locked').toBeGreaterThan(0);
  const all = await said(page);
  for (const l of locked) expect(all.filter((s) => s.includes(l.name)), `${where}: locked "${l.name}"`).toEqual([]);
  if (selector) for (const l of levels.filter((x) => x.unlocked)) expect(all.some((s) => s.includes(l.name)), `${where}: open "${l.name}" is found the same way`).toBe(true);
}

for (const [name, save] of [
  ['a new save', PROFILES.fresh],
  ['4 passed', PROFILES.main4],
  ['8 passed', PROFILES.main8],
] as const satisfies readonly (readonly [string, SavedProfile])[]) {
  test(`AC-M20-11: ${name}: no locked level's name on the opening or the level selection`, async ({ page }) => {
    await openMenu(page, build.url(), { save });
    await expectNames(page, 'opening', false);
    await byTestId(page, 'menu-play').click();
    await expect(byTestId(page, 'level-select')).toBeVisible();
    await picturesShown(page);
    await expectNames(page, 'level selection', true);
    await byTestId(page, 'level-select-back').click();
    await expect(byTestId(page, 'main-menu')).toBeVisible();
    await expectNames(page, 'opening again', false);
  });
}

test('AC-M20-11: the Bridge book never names a locked level: "Pass Level 3 to add this card."; one you can play keeps its name until you pass it', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main10 });
  await byTestId(page, 'level-bridge-book').click();
  await expect(byTestId(page, 'bridge-book')).toBeVisible();
  const spread = byTestId(page, 'bridge-book-page');
  const world = (await progress(page)).filter((l) => l.pack === 'world');
  expect(world.map((l) => l.unlocked).slice(0, 3), 'fixture check: the first world level is open, the next two locked').toEqual([true, false, false]);
  for (const [i, l] of world.entries()) {
    await byTestId(page, 'bridge-book-entry').nth(i).click();
    await expect(spread).toHaveAttribute('data-level-id', l.id);
    await expect(spread, l.id).toContainText(l.unlocked ? `Pass Level ${l.number} · ${l.name} to add this card.` : `Pass Level ${l.number} to add this card.`);
    const all = await said(page);
    for (const x of world.filter((w) => !w.unlocked)) expect(all.filter((s) => s.includes(x.name)), `page ${i + 1}: locked "${x.name}"`).toEqual([]);
  }
});

test('AC-M20-11: a locked card is reached with Tab and is aria-disabled; headings are levels 1 and 2; pictures and scenery are hidden', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main4 });
  await picturesShown(page);
  const screenEl = byTestId(page, 'level-select');
  await expect(screenEl.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(screenEl.getByRole('heading', { level: 2 })).toHaveText(['First bridges', 'Bridges of the world']);
  const hidden = (el: Element) => !!el.closest('[aria-hidden="true"]');
  const pictures = byTestId(page, 'level-picture');
  await expect(pictures).toHaveCount(5);
  for (const p of await pictures.all()) expect(await p.evaluate(hidden), 'a picture is hidden from screen readers').toBe(true);
  expect(await scenerySvg(page).evaluate(hidden), 'the scenery is hidden').toBe(true);
  await expect(tile(page, 'cable-stays')).toHaveAttribute('aria-disabled', 'true');
  const reached = new Set<string>();
  for (let i = 0; i < 30 && !reached.has('cable-stays'); i++) {
    await page.keyboard.press('Tab');
    reached.add(await page.evaluate(() => document.activeElement?.getAttribute('data-level-id') ?? ''));
  }
  expect(reached.has('cable-stays'), 'Tab reaches a locked card').toBe(true);
});
