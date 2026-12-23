// M20c2 acceptance: the next level is marked, and it's the one Continue opens (AC-M20-10).
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"):
//   getStartState() (tests/support/hook-m20.ts); "level-next" (the arrow) inside the next level's tile; "menu-continue" (M20c1).
//   The outline is #5a2d82, as a CSS outline, border or box-shadow of the tile.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, level, useTestBuild } from '../../support/game';
import { PROFILES, profile, SIX_SIZES, starsFor, startStateOf, MAIN_IDS, worldPack, worldPackIds } from '../../support/hook-m20';
import { screen } from '../../support/loop';
import { boxOf, expectSameBox, hiddenBy, openMenu, openSelect, settled, tile, type Box } from './support/selector-page';

const build = useTestBuild();
const PURPLE = 'rgb(90, 45, 130)';
const marked = (page: Page) => page.locator('[data-testid="level-tile"]:has([data-testid="level-next"])');

/** The IDs of the tiles drawn with a purple outline, border or shadow (the focused one's ring aside: blurred first). */
const purpleTiles = (page: Page): Promise<string[]> =>
  page.evaluate((purple) => {
    (document.activeElement as HTMLElement | null)?.blur();
    return [...document.querySelectorAll('[data-testid="level-tile"]')]
      .filter((t) => {
        const s = getComputedStyle(t);
        const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && s.outlineColor === purple;
        const border = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' && s.borderTopColor === purple;
        return outline || border || s.boxShadow.includes(purple);
      })
      .map((t) => t.getAttribute('data-level-id')!);
  }, PURPLE);

async function expectMarked(page: Page, id: string) {
  await expect(byTestId(page, 'level-next'), 'one arrow').toHaveCount(1);
  await expect(tile(page, id).locator('[data-testid="level-next"]'), `the arrow is on ${id}`).toBeVisible();
  expect(await purpleTiles(page), 'only that card is outlined').toEqual([id]);
  await expect(tile(page, id)).toHaveAccessibleName(/ Next level\.$/);
}

for (const [name, save, id, kind] of [
  ['nothing saved', PROFILES.fresh, 'first-crossing', 'new'],
  ['only the sandbox used', PROFILES.sandboxOnly, 'first-crossing', 'new'],
  ["level 1's bridge cleared", PROFILES.cleared, 'first-crossing', 'new'],
  ['one road piece on level 1', PROFILES.onePiece, 'first-crossing', 'continue'],
  ['1 to 4 passed', PROFILES.main4, 'river-crossing', 'continue'],
  ['1 to 8 passed (Stone arch open too)', PROFILES.main8, 'the-canyon', 'continue'],
  ['all ten passed', PROFILES.main10, 'stone-arch', 'continue'],
] as const) {
  test(`AC-M20-10: ${name}: the marked card is ${id}, the level Continue names and opens`, async ({ page }) => {
    await openSelect(page, build.url(), { save });
    const state = await startStateOf(page);
    expect(state.kind).toBe(kind);
    expect(state.next?.id).toBe(id);
    await expectMarked(page, id);
    if (id === 'the-canyon') await expect(tile(page, 'stone-arch'), 'fixture check: open and unplayed too').toHaveAttribute('data-locked', 'false');
    await byTestId(page, 'level-select-back').click();
    await expect(byTestId(page, 'main-menu')).toBeVisible();
    if (kind === 'new') return;
    const go = byTestId(page, 'menu-continue');
    await expect(go).toContainText(state.next!.name);
    await go.click();
    await expect.poll(() => screen(page)).toBe('build');
    expect((await level(page)).id).toBe(id);
  });
}

test('AC-M20-10: with every open level passed, no card is marked', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.all31 });
  expect((await startStateOf(page)).kind).toBe('complete');
  await expect(tile(page, 'first-crossing').locator('[data-testid="level-picture"]'), 'fixture check: the new cards').toBeVisible();
  await expect(byTestId(page, 'level-next')).toHaveCount(0);
  expect(await purpleTiles(page)).toEqual([]);
  await expect(byTestId(page, 'level-select').getByRole('button', { name: /Next level/ })).toHaveCount(0);
});

test("AC-M20-10: the outline changes no card's size or place, and touches no other card or button", async ({ page }) => {
  const boxes = async () => {
    const all: Record<string, Box> = {};
    for (const id of MAIN_IDS) all[id] = await boxOf(tile(page, id));
    return all;
  };
  await openSelect(page, build.url(), { save: PROFILES.main4, size: SIX_SIZES[3] });
  await expectMarked(page, 'river-crossing');
  const before = await boxes();
  // How far the mark reaches outside the card, and how near the nearest other card or button is.
  const reach = await marked(page).evaluate((el) => {
    const s = getComputedStyle(el);
    const outline = s.outlineStyle !== 'none' ? parseFloat(s.outlineWidth) + Math.max(0, parseFloat(s.outlineOffset)) : 0;
    const spread = s.boxShadow === 'none' ? 0 : Math.max(...s.boxShadow.split(/,(?![^(]*\))/).filter((x) => !x.includes('inset') && x.includes('rgb(90, 45, 130)')).map((x) => parseFloat(x.replace(/.*\)/, '').trim().split(/\s+/)[3] ?? '0')), 0);
    const a = el.getBoundingClientRect();
    const gaps = [...document.querySelectorAll('[data-testid="level-select"] button')]
      .filter((b) => b !== el && b.getClientRects().length > 0)
      .map((b) => {
        const r = b.getBoundingClientRect();
        return Math.hypot(Math.max(0, r.left - a.right, a.left - r.right), Math.max(0, r.top - a.bottom, a.top - r.bottom));
      });
    return { mark: Math.max(outline, spread), gap: Math.min(...gaps) };
  });
  expect(reach.gap, `the mark reaches ${reach.mark} px out`).toBeGreaterThan(reach.mark);
  // Move the mark: the same cards must be where they were.
  await page.evaluate((text) => localStorage.setItem('bridge-game.progress', text), JSON.stringify(profile(starsFor(MAIN_IDS.slice(0, 7), [1, 1]))));
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await expectMarked(page, 'heavy-river');
  const after = await boxes();
  for (const id of MAIN_IDS) expectSameBox(after[id], before[id], id);
});

test('AC-M20-10: on a short screen the marked card is on screen when the level selection opens (check in play-test)', async ({ page }) => {
  const ids = worldPackIds(9);
  const save = profile(starsFor([...MAIN_IDS, ...ids.slice(0, 5)], [1, 1]));
  await openMenu(page, build.url(), { world: worldPack(9), save, size: { width: 1024, height: 690 } });
  await byTestId(page, 'menu-play').click();
  const next = tile(page, ids[5]);
  await expect(next.locator('[data-testid="level-next"]')).toBeVisible();
  await settled(page, next);
  expect(await hiddenBy(next), 'px of the marked card off screen').toBeLessThanOrEqual(0.5);
});
