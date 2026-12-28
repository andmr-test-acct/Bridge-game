// M17a acceptance: the badge on the level cards (AC-M17-38, which revises AC-M20-09 and AC-M20-11).
//
// Contract (docs/acceptance/M17a-engineers-badge.md, "Conventions"): "level-badge" is the badge's picture in a card whose badge you have.
// No other card has one. The cards' other test IDs and classes are M20c2's.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, SIX_SIZES, WORLD_IDS, worldPack, worldPackIds, type SavedProfile } from '../../support/hook-m20';
import { PROGRESS_KEY, type Json } from '../../support/m18-packs';
import { openSelect, picturesShown, tile } from '../m20/support/selector-page';
import { contextOf, LAPTOP, press } from '../m20/support/toolbar';
import { ENGINEER_COSTS, kept, levelRaw, RIVER, RIVER_BRIDGES, savedRecord } from './support/engineer';
import { engineerLine, openAt, runWith, saveWith } from './support/panel';

const build = useTestBuild();
const badge = (page: Page, id: string) => tile(page, id).locator('[data-testid="level-badge"]');
const withBadge = (page: Page): Promise<string[]> =>
  page.locator('[data-testid="level-tile"]:has([data-testid="level-badge"])').evaluateAll((ts) => ts.map((t) => (t as HTMLElement).dataset.levelId!));
/** Your best on a level: three stars, at this many dollars above the engineer's cost. */
const best = (id: string, above: number) => savedRecord(3, ENGINEER_COSTS[id] + above, kept(id));

const WORLD_COST = 1821;
const NINE = worldPackIds(9);
const nineWorld = (): Json[] => worldPack(9).map((l) => ({ ...l, engineerCost: WORLD_COST }));
/** All 19 levels passed, each with a best this many dollars above its engineer's cost. */
function allPassed(above: number): SavedProfile {
  const world = nineWorld();
  return {
    version: 1,
    levels: { ...Object.fromEntries(MAIN_IDS.map((id) => [id, best(id, above)])), ...Object.fromEntries(world.map((l) => [l.id as string, savedRecord(3, WORLD_COST + above, l.reference)])) },
  };
}

/** Where a card's parts are, from the card's own corner; and what its badge covers or sticks out of (letters with 1 px to spare). */
const cards = (page: Page) =>
  byTestId(page, 'level-tile').evaluateAll((tiles) =>
    tiles.map((t) => {
      const c = t.getBoundingClientRect();
      const letters = (e: Element) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return [...range.getClientRects()].filter((r) => r.width > 1);
      };
      const boxes: Record<string, number[]> = { card: [c.left, c.top, c.width, c.height] };
      const from = (r: DOMRect) => [r.left - c.left, r.top - c.top, r.width, r.height];
      for (const s of ['.level-number', '[data-testid="level-picture"]']) boxes[s] = from(t.querySelector(s)!.getBoundingClientRect());
      const name = t.querySelector('.level-name')!;
      const lines = letters(name);
      const stars = [...t.querySelectorAll('[data-testid="level-star"]')].map((e) => e.getBoundingClientRect());
      stars.forEach((r, i) => (boxes[`star ${i + 1}`] = from(r)));
      boxes.name = from(lines[0]).slice(0, 2);
      const faults: string[] = [];
      const b = t.querySelector('[data-testid="level-badge"]')?.getBoundingClientRect();
      if (b) {
        if (Math.abs(b.width - 40) > 0.5 || Math.abs(b.height - 40) > 0.5) faults.push(`it's ${b.width} x ${b.height} px`);
        if (b.left < c.left || b.right > c.right || b.top < c.top || b.bottom > c.bottom) faults.push('it sticks out of the card');
        if (b.left + b.width / 2 < c.left + c.width / 2) faults.push('it isn’t at the right-hand end');
        const meets = (r: DOMRect, spare: number) => Math.min(r.right, b.right) - Math.max(r.left, b.left) > spare && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > spare;
        if (lines.some((r) => meets(r, 1))) faults.push('it covers the name');
        if (stars.some((r) => meets(r, 0))) faults.push('it covers a star');
        for (const s of ['.level-number', '[data-testid="level-picture"]', '[data-testid="level-next"]']) {
          const e = t.querySelector(s);
          if (e && meets(e.getBoundingClientRect(), 0.5)) faults.push(`it covers ${s}`);
        }
      }
      const right = Math.max(...lines.map((r) => r.right));
      if (right > c.right + 1 || Math.max(...lines.map((r) => r.bottom)) > c.bottom + 1) faults.push('the name is cut off');
      return { id: (t as HTMLElement).dataset.levelId!, badge: !!b, lines: new Set(lines.map((r) => Math.round(r.top))).size, boxes, faults };
    }),
  );

test('AC-M17-38: only a card whose badge you have shows it, from a save from before M17a too; the gap isn’t on the cards', async ({ page }) => {
  const save = saveWith(
    {
      'first-crossing': best('first-crossing', 0),
      'wider-gap': best('wider-gap', 1),
      'stronger-stuff': best('stronger-stuff', 0),
      marsh: best('marsh', -200),
      'soft-ground': { ...savedRecord(1, null), stars: 3, assistedStars: 3 },
      'stone-arch': best('stone-arch', 0),
      'stone-viaduct': best('stone-viaduct', 100),
    },
    11,
  );
  await openSelect(page, build.url(), { save });
  await picturesShown(page);
  expect(await withBadge(page)).toEqual(['first-crossing', 'stronger-stuff', 'marsh', 'stone-arch']);
  await expect(badge(page, 'first-crossing')).toBeVisible();
  await expect(byTestId(page, 'level-select')).not.toContainText(/engineer|above the/i);
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await expect(badge(page, 'marsh'), 'after a reload').toBeVisible();
  expect(await withBadge(page)).toHaveLength(4);
});

test('AC-M17-38: what a screen reader hears: the stars, then "Engineer\'s badge."', async ({ page }) => {
  const save = saveWith(
    {
      [RIVER]: best(RIVER, 0),
      'wider-gap': best('wider-gap', 1),
      'soft-ground': { ...best('soft-ground', 0), stars: 3, ownStars: 2, assistedStars: 3 },
      'stone-arch': best('stone-arch', 0),
    },
    11,
  );
  await openSelect(page, build.url(), { save });
  for (const [id, name] of [
    [RIVER, 'First bridges, level 5, River crossing. 3 of 3 stars. Engineer\'s badge.'],
    ['wider-gap', 'First bridges, level 2, Wider gap. 3 of 3 stars.'],
    ['soft-ground', 'First bridges, level 4, Soft ground. 2 of 3 stars, 1 more earned with help. Engineer\'s badge.'],
    ['stone-arch', 'Bridges of the world, level 1, Stone arch. 3 of 3 stars. Engineer\'s badge.'],
    ['covered-truss', 'Bridges of the world, level 2, Covered wooden truss. Not played yet. Next level.'],
  ] as const)
    await expect(tile(page, id), id).toHaveAccessibleName(name);
});

for (const [what, world, ids] of [
  ['a collection of nine', nineWorld, NINE],
  ['the game’s own levels', undefined, WORLD_IDS],
] as const)
  test(`AC-M17-38: ${what}: 40 px across, clear of everything on the card, and nothing else moves, at the six sizes`, async ({ page }) => {
    const [none, all] = [1, 0].map((above) => (world ? allPassed(above) : saveWith(Object.fromEntries([...MAIN_IDS, ...WORLD_IDS].map((id) => [id, best(id, above)])))));
    const atEachSize = async () => {
      const seen: Awaited<ReturnType<typeof cards>>[] = [];
      for (const size of SIX_SIZES) {
        await page.setViewportSize(size);
        await picturesShown(page);
        seen.push(await cards(page));
      }
      return seen;
    };
    await openSelect(page, build.url(), { world: world?.(), save: none, size: SIX_SIZES[0] });
    const without = await atEachSize();
    await page.evaluate(([key, text]) => localStorage.setItem(key, text), [PROGRESS_KEY, JSON.stringify(all)]);
    await page.reload();
    await byTestId(page, 'menu-play').click();
    const withThem = await atEachSize();
    for (const [n, size] of SIX_SIZES.entries()) {
      const where = `${size.width} x ${size.height}`;
      const [before, after] = [without[n], withThem[n]];
      expect(before.filter((c) => c.badge), `${where}: fixture check: a dollar above, no badge`).toEqual([]);
      expect(after.filter((c) => c.badge).map((c) => c.id), where).toEqual([...MAIN_IDS, ...ids]);
      for (const [i, c] of after.entries()) {
        expect(c.faults, `${where}: ${c.id}`).toEqual([]);
        for (const [part, box] of Object.entries(c.boxes)) {
          // A name that now takes two lines moves up, and its stars down.
          if (c.lines !== before[i].lines && (part === 'name' || part.startsWith('star'))) continue;
          box.forEach((v, k) => expect(Math.abs(v - before[i].boxes[part][k]), `${where}: ${c.id}: ${part} moved`).toBeLessThanOrEqual(0.5));
        }
      }
      if (world) expect(after.find((c) => c.id === NINE[1])!.lines, `${where}: "Covered wooden truss" on at most two lines`).toBeLessThanOrEqual(2);
    }
  });

test('AC-M17-38: a card with both the badge and the arrow of the next level shows both, clear of each other', async ({ page }) => {
  // A damaged save can keep a best cost and lose the stars (AC-M21-03), so the level is the next one again.
  const save = saveWith({ [RIVER]: { ...best(RIVER, 0), stars: 0, ownStars: 0 } }, 5);
  for (const size of [SIX_SIZES[0], SIX_SIZES[3]]) {
    if (size === SIX_SIZES[0]) await openSelect(page, build.url(), { save, size });
    else await page.setViewportSize(size);
    await expect(tile(page, RIVER).locator('[data-testid="level-next"]'), 'fixture check: it’s the next level').toBeVisible();
    await expect(badge(page, RIVER)).toBeVisible();
    await expect(tile(page, RIVER)).toHaveAccessibleName(/Engineer's badge\. Next level\.$/);
    const at = await tile(page, RIVER).evaluate((t) => {
      const box = (s: string) => t.querySelector(s)!.getBoundingClientRect();
      const [b, n, c] = [box('[data-testid="level-badge"]'), box('[data-testid="level-next"]'), t.getBoundingClientRect()];
      const words = document.createRange();
      words.selectNodeContents(t.querySelector('.level-name')!);
      const meet = (r: DOMRect, spare: number) => Math.min(r.right, b.right) - Math.max(r.left, b.left) > spare && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > spare;
      return { arrow: meet(n, 0), name: [...words.getClientRects()].some((r) => meet(r, 1)), inside: b.left >= c.left && b.right <= c.right && b.bottom <= c.bottom };
    });
    expect(at, `${size.width} x ${size.height}`).toEqual({ arrow: false, name: false, inside: true });
  }
});

test('AC-M17-38: a level with no figure has no badge, however cheap your best', async ({ page }) => {
  const [a, b] = nineWorld();
  delete b.engineerCost;
  const cheap = savedRecord(3, 1, a.reference);
  await openSelect(page, build.url(), { world: [a, b], save: saveWith({ [NINE[0]]: cheap, [NINE[1]]: cheap }, 10) });
  await expect(badge(page, NINE[0]), 'fixture check: with a figure').toBeVisible();
  await expect(tile(page, NINE[1]).locator('[data-testid="level-star"]'), 'fixture check: the other is passed').toHaveCount(3);
  await expect(badge(page, NINE[1])).toHaveCount(0);
});

test.describe('from the win panel', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M17-38: the badge is on the card as soon as you go from the win panel to the level selection, and after a reload', async ({ page }) => {
    await openAt(page, build.url(), RIVER, saveWith({ [RIVER]: best(RIVER, 180) }));
    expect(levelRaw(RIVER).name, 'fixture check').toBe('River crossing');
    await runWith(page, LAPTOP, RIVER_BRIDGES[6212]);
    await expect(engineerLine(page)).toHaveText('Engineer\'s badge earned!');
    await press(page, LAPTOP, 'result-levels');
    await expect(badge(page, RIVER)).toBeVisible();
    await page.reload();
    await byTestId(page, 'menu-play').click();
    await expect(badge(page, RIVER), 'after a reload').toBeVisible();
    expect(await withBadge(page)).toEqual([RIVER]);
  });
});
