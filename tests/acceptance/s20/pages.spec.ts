// S20: Help in Create and Discover (AC-S20-01 to 06 and 15). Contract: support.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { storage, unlockAll } from '../../support/help';
import { runTest, screen } from '../../support/loop';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { boot, cleared, list, seed } from '../s01/ui';
import { closeHelp, COPY_ROW, faults, FORCES, forMouse, HOW_TO_BUILD, items, MATERIALS, openHelp, overlaps, tabItems, TABS, toCreate, toDiscover, VEHICLE_ROW } from './support';

const build = useTestBuild();
const VIEWS: readonly View[] = [LAPTOP, LAPTOP_SMALL, IPAD_VIEW];

const PLACES = [
  ['Create, Soft ground', (p: Page, v: View) => toCreate(p, build.url(), v, 'soft')],
  ['Create, High rocks', (p: Page, v: View) => toCreate(p, build.url(), v, 'high')],
  ['Discover, the Sea Link', (p: Page, v: View) => toDiscover(p, build.url(), v, 'Bandra-Worli Sea Link')],
] as const;

for (const view of VIEWS)
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    for (const [name, to] of PLACES)
      test(`AC-S20-01: ${view.name}: ${name}: Help is in the top row, just before Force Analysis; the bar is as tall as it was and nothing overlaps`, async ({ page }) => {
        await to(page, view);
        if (name.endsWith('High rocks')) await byTestId(page, 'vehicle-picker').selectOption({ label: 'Two trucks (convoy)' });
        const help = byTestId(page, 'help-button');
        await expect(help).toBeVisible();
        await expect(help).toHaveText('Help');
        await expect(byTestId(page, 'hint-button'), 'still no hints').toBeHidden();
        const [h, f] = [(await help.boundingBox())!, (await byTestId(page, 'analysis-toggle').boundingBox())!];
        expect(Math.abs(h.y + h.height / 2 - (f.y + f.height / 2)), 'the same row').toBeLessThanOrEqual(2);
        expect(h.x + h.width).toBeLessThanOrEqual(f.x + 0.5);
        if (view.touch) expect(Math.min(h.width, h.height)).toBeGreaterThanOrEqual(43.5);
        expect((await page.locator('.toolbar').boundingBox())!.height).toBeLessThanOrEqual(view.tall ? 104 : 84);
        expect(await overlaps(page, '.toolbar')).toEqual([]);
      });
  });

/** Is the small word “Discover” on screen, and is it still there for a screen reader? */
const word = (page: Page) =>
  byTestId(page, 'level-title').locator('.number').evaluate((e) => {
    const r = e.getBoundingClientRect();
    const style = getComputedStyle(e);
    return { shown: e.checkVisibility() && r.width > 1 && r.height > 1, read: style.display !== 'none' && style.visibility !== 'hidden', text: e.textContent };
  });

test.describe('famous bridges’ names', () => {
  for (const view of VIEWS)
    test.describe(view.name, () => {
      test.use({ ...contextOf(view), deviceScaleFactor: 1 });

      for (const name of ['Sydney Harbour Bridge', 'Brooklyn Bridge', 'Bandra-Worli Sea Link', 'Golden Gate Bridge'])
        test(`AC-S20-01: ${view.name}: ${name}: nothing overlaps, and “Discover” is ${view === LAPTOP_SMALL ? 'read but not shown' : 'shown'}`, async ({ page }) => {
          await toDiscover(page, build.url(), view, name);
          await expect(byTestId(page, 'level-title')).toContainText(name);
          expect(await overlaps(page, '.toolbar')).toEqual([]);
          expect(await word(page)).toEqual({ shown: view !== LAPTOP_SMALL, read: true, text: 'Discover' });
        });
    });
});

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  for (const [name, to] of [PLACES[0], PLACES[2]])
    test(`AC-S20-01: ${name}: Help is next before Force Analysis for Tab, and goes away for a test, its result and the replay`, async ({ page }) => {
      await to(page, LAPTOP);
      await byTestId(page, 'help-button').focus();
      await page.keyboard.press('Tab');
      await expect(byTestId(page, 'analysis-toggle')).toBeFocused();
      const help = byTestId(page, 'help-button');
      await runTest(page);
      await expect(help).toBeHidden();
      await byTestId(page, 'result-replay').click();
      await expect(byTestId(page, 'replay-close')).toBeVisible();
      await expect(help).toBeHidden();
      await byTestId(page, 'replay-close').click();
      await byTestId(page, 'result-back').click();
      await expect(help).toBeVisible();
    });

  for (const [name, to] of [PLACES[0], PLACES[2]])
    test(`AC-S20-02: ${name}: it opens on How to build with no Demos; Close, Esc and a press outside close it, and nothing has changed`, async ({ page }) => {
      await to(page, LAPTOP);
      const before = { design: await design(page), storage: await storage(page), undo: await byTestId(page, 'undo').isEnabled() };
      for (const close of ['button', 'Escape', 'outside']) {
        await openHelp(page, LAPTOP);
        await expect(byTestId(page, 'help-build')).toHaveAttribute('aria-pressed', 'true');
        await expect(byTestId(page, 'help').locator('[data-testid^="help-play-"]')).toHaveCount(0);
        await press(page, LAPTOP, 'help-materials');
        if (close === 'button') await byTestId(page, 'help-close').click();
        else if (close === 'Escape') await page.keyboard.press('Escape');
        else await page.mouse.click(5, 5);
        await expect(byTestId(page, 'help'), close).toBeHidden();
        await expect(byTestId(page, 'help-button'), close).toBeFocused();
      }
      expect({ design: await design(page), storage: await storage(page), undo: await byTestId(page, 'undo').isEnabled() }).toEqual(before);
    });
});

for (const view of [LAPTOP, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use(contextOf(view));
    const words = (list: string[]) => (view.touch ? list : forMouse(list));

    for (const [name, to] of [PLACES[0], PLACES[2]]) {
      test(`AC-S20-03: ${view.name}: ${name}: How to build has the eight entries, whatever the campaign progress`, async ({ page }) => {
        await to(page, view);
        await openHelp(page, view);
        expect(await items(page)).toEqual(words(HOW_TO_BUILD));
        for (const item of await byTestId(page, 'help-item').all()) await expect(item.locator('svg')).toHaveCount(1);
      });

      test(`AC-S20-06: ${view.name}: ${name}: Reading the forces has the levels’ seven entries`, async ({ page }) => {
        await to(page, view);
        await openHelp(page, view);
        const list = await tabItems(page, view, 'forces');
        expect(list.length).toBe(FORCES.length);
        FORCES.forEach((title, i) => expect(list[i].startsWith(title), `${list[i]} is ${title}`).toBe(true));
        expect(list[3]).toBe('Estimate or test? Estimate is a normal crossing. From your test is the moment it broke');
        expect(list[5]).toBe("Help me fix it If you don't pass: what to try, where it went wrong, why, and a slow Rewatch");
      });
    }

    test(`AC-S20-04: ${view.name}: Materials are the ones the toolbar offers, with no “Unlocked” and no “Still to come”`, async ({ page }) => {
      await toCreate(page, build.url(), view);
      await openHelp(page, view);
      expect(await tabItems(page, view, 'materials')).toEqual(MATERIALS);
      await toDiscover(page, build.url(), view);
      await openHelp(page, view);
      await expect(byTestId(page, 'material-masonry'), 'fixture check: Sydney has no stone').toHaveCount(0);
      expect(await tabItems(page, view, 'materials')).toEqual(MATERIALS.slice(0, 4));
    });

    /** The rows of What the buttons do: no Hint and no Levels, and what each place adds. */
    async function rows(page: Page, expected: { has: string[]; lacks: string[] }) {
      await openHelp(page, view);
      const list = await tabItems(page, view, 'buttons');
      for (const row of expected.has) expect(list).toContain(row);
      for (const name of ['Hint', 'Levels', ...expected.lacks]) expect(list.filter((r) => new RegExp(`^${name}( \\(.*\\))?:`).test(r)), name).toEqual([]);
      const test_ = view.touch ? 'Test: Sends the traffic across' : 'Test (T): Sends the traffic across';
      expect(list).toContain(test_);
      expect(list.filter((r) => r.startsWith('Normal or Slow-mo:'))).toHaveLength(1);
      expect(list.filter((r) => r.startsWith('Other keys:'))).toHaveLength(view.touch ? 0 : 1);
      if (view.touch) expect(list.filter((r) => /\((B|M|V|Esc|T|F|E|G)\)/.test(r))).toEqual([]);
    }

    test(`AC-S20-05: ${view.name}: in a Create site: Vehicle, Save a copy and Menu`, async ({ page }) => {
      await toCreate(page, build.url(), view);
      await rows(page, { has: [VEHICLE_ROW, COPY_ROW, 'Menu: Goes back to the menu. Your bridge is kept'], lacks: ['Bridges'] });
    });

    test(`AC-S20-05: ${view.name}: on a famous bridge: Vehicle and Bridges, and no Save a copy`, async ({ page }) => {
      await toDiscover(page, build.url(), view);
      await rows(page, { has: [VEHICLE_ROW, 'Bridges: Goes back to the bridges. Your bridge is kept'], lacks: ['Menu', 'Save a copy'] });
    });
  });

test.describe('laptop: a saved bridge', () => {
  test.use(contextOf(LAPTOP));

  test('AC-S20-05: in one of your saved bridges there is no Save a copy row', async ({ page }) => {
    await boot(page, build.url(), seed([{ name: 'Arch' }]), cleared);
    await list(page);
    await page.getByRole('group', { name: /\bs1\b/ }).getByRole('button', { name: /^Open/ }).click();
    await expect(byTestId(page, 'help-button')).toBeVisible();
    await openHelp(page, LAPTOP);
    const got = await tabItems(page, LAPTOP, 'buttons');
    expect(got).toContain('Menu: Goes back to the menu. Your bridge is kept');
    expect(got.filter((r) => r.startsWith('Save a copy'))).toEqual([]);
    await closeHelp(page, LAPTOP);
  });
});

for (const view of VIEWS)
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    for (const [name, to] of [PLACES[0], PLACES[2]])
      test(`AC-S20-15: ${view.name}: ${name}: no tab scrolls, and the sheet keeps one size`, async ({ page }) => {
        await to(page, view);
        await openHelp(page, view);
        let first: number[] | null = null;
        for (const tab of TABS) {
          await tabItems(page, view, tab);
          const b = (await byTestId(page, 'help').boundingBox())!;
          const size = [b.x, b.y, b.width, b.height];
          first ??= size;
          size.forEach((n, i) => expect(Math.abs(n - first![i]), `${tab}: ${['x', 'y', 'width', 'height'][i]}`).toBeLessThanOrEqual(1));
          expect.soft(await faults(page), tab).toEqual([]);
        }
      });
  });

test.describe('laptop: every way in to Create', () => {
  test.use(contextOf(LAPTOP));

  for (const site of ['sandbox', 'river', 'soft', 'gorge', 'wide', 'high'])
    test(`AC-S20-01: Create site “${site}” has Help`, async ({ page }) => {
      await toCreate(page, build.url(), LAPTOP, site);
      await openHelp(page, LAPTOP);
      await closeHelp(page, LAPTOP);
    });

  test('AC-S20-01: a remix of a level has Help', async ({ page }) => {
    await unlockAll(page, build.url());
    await press(page, LAPTOP, 'menu-sandbox');
    await press(page, LAPTOP, 'sandbox-remix');
    await page.getByRole('button', { name: '1 · First crossing' }).click();
    await page.getByRole('button', { name: 'Create remix' }).click();
    await expect.poll(() => screen(page)).toBe('build');
    await expect(byTestId(page, 'level-title'), 'fixture check: the new remix').toContainText('Remix 1');
    await openHelp(page, LAPTOP);
    await closeHelp(page, LAPTOP);
  });
});

test.describe('saved bridges with long names', () => {
  for (const view of VIEWS)
    test.describe(view.name, () => {
      test.use({ ...contextOf(view), deviceScaleFactor: 1 });

      for (const [what, name] of [['a long name', 'My stone arch with forty characters in i'], ['one long word', 'W'.repeat(40)]])
        test(`AC-S20-01: ${view.name}: a saved bridge with ${what}: nothing overlaps or leaves the screen`, async ({ page }) => {
          await boot(page, build.url(), seed([{ name }]), cleared);
          await list(page);
          await page.getByRole('group', { name: /\bs1\b/ }).getByRole('button', { name: /^Open/ }).click();
          await expect(byTestId(page, 'help-button')).toBeVisible();
          expect(await overlaps(page, '.toolbar')).toEqual([]);
          const cut = await byTestId(page, 'level-title').locator('.name').evaluate((e) => e.scrollHeight > e.clientHeight + 1);
          if (what === 'a long name') expect(cut, 'the whole name shows, on two lines').toBe(false);
        });
    });
});
