// M20a acceptance: the level's title has room (AC-M20-20). Contract: support/toolbar.ts. The title's two parts stand one above the other,
// but read as one line of text; its lines are counted from where the letters are drawn, so any markup will do.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { runTest, useDesign } from '../../support/loop';
import { fixtureLevels, usePackFixtureOn } from '../../support/m18-packs';
import { contextOf, controlBoxes, cutOff, expectSame, LAPTOP, MAIN_VIEWS, openToolbar } from './support/toolbar';

const build = useTestBuild();
const title = (page: Page) => byTestId(page, 'level-title');

/** The lines of the title as drawn: each line's words, from the top. */
const lines = (page: Page) =>
  title(page).evaluate((root) => {
    const out: { top: number; text: string }[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement!.getBoundingClientRect().width <= 1.5) continue; // only for screen readers
      for (const m of n.textContent!.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(n, m.index);
        range.setEnd(n, m.index + m[0].length);
        const r = range.getBoundingClientRect();
        const mid = r.top + r.height / 2;
        const line = out.find((l) => Math.abs(l.top - mid) < 5);
        if (line) line.text += ` ${m[0]}`;
        else out.push({ top: mid, text: m[0] });
      }
    }
    return out.sort((a, b) => a.top - b.top).map((l) => l.text);
  });

for (const view of MAIN_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-M20-20: ${view.name}: the number above the name, on main and world levels; the sandbox has only its name`, async ({ page }) => {
      await openToolbar(page, build.url(), 'soft-ground');
      await expect(title(page)).toHaveText('Level 4 · Soft ground');
      expect(await lines(page)).toEqual(['Level 4', 'Soft ground']);
      await openToolbar(page, build.url(), 'stone-arch');
      await expect(title(page)).toHaveText('Bridges of the world 1 · Stone arch');
      expect(await lines(page)).toEqual(['Bridges of the world 1', 'Stone arch']);
      await expect(byTestId(page, 'level-pack-label')).toHaveText('Bridges of the world');
      expect(await cutOff(page)).toEqual([]);
      await openToolbar(page, build.url(), 'sandbox');
      // Revised 2026-12-29 (the user renamed the first site "Ravine").
      await expect(title(page)).toHaveText('Ravine');
      expect(await lines(page)).toEqual(['Ravine']);
    });

    test(`AC-M20-20: ${view.name}: “Covered truss” is shown in full, and moves no button`, async ({ page }) => {
      const [first, second] = fixtureLevels();
      await usePackFixtureOn(page, [{ ...first, name: 'Covered truss' }, second]);
      await openToolbar(page, build.url(), first.id as string);
      const drawn = await lines(page);
      expect(drawn[0]).toBe('Bridges of the world 1');
      expect(drawn.slice(1).join(' ')).toBe('Covered truss');
      expect(drawn.length - 1, 'lines for the name').toBeLessThanOrEqual(view.tall ? 2 : 1);
      expect(await cutOff(page)).toEqual([]);
      const long = await controlBoxes(page);
      await usePackFixtureOn(page, [{ ...first, name: 'Ford' }, second]);
      await openToolbar(page, build.url(), first.id as string);
      await expect(title(page)).toHaveText('Bridges of the world 1 · Ford');
      expectSame(await controlBoxes(page), long, 'with a short name');
    });

    test(`AC-M20-20: ${view.name}: a custom level’s very long name stops after two lines, has a tooltip, and pushes no button`, async ({ page }) => {
      const level = loadFixture('levels/m3-builder.json');
      const long = 'The long and winding footbridge over the old mill stream at the bottom of the valley';
      await openToolbar(page, build.url(), 'first-crossing');
      await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), { ...level, name: 'Ford' });
      await expect(title(page)).toHaveText('Ford');
      const base = await controlBoxes(page);
      await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), { ...level, name: long });
      await expect(title(page)).toContainText('The long and winding');
      expectSame(await controlBoxes(page), base, 'with the long name');
      const seen = await title(page).evaluate((e) => {
        const r = e.getBoundingClientRect();
        const bar = e.closest('.top-bar')!.getBoundingClientRect();
        return { height: r.height, inside: r.top >= bar.top && r.bottom <= bar.bottom, tip: e.getAttribute('title') ?? e.querySelector('[title]')?.getAttribute('title') };
      });
      expect(seen.inside, 'inside the bar').toBe(true);
      expect(seen.height, 'two lines at most').toBeLessThanOrEqual(36);
      expect(seen.tip).toBe(long);
    });
  });
}

test('AC-M20-20: the result panel’s title is as before', async ({ page }) => {
  await page.setViewportSize(LAPTOP.size);
  await openToolbar(page, build.url(), 'stone-arch');
  await expect(title(page)).toHaveText('Bridges of the world 1 · Stone arch');
  await useDesign(page, loadFixture<{ reference: unknown }>('../../src/levels/world/stone-arch.json').reference);
  expect((await runTest(page)).passed, 'fixture check').toBe(true);
  await expect(byTestId(page, 'result-level')).toHaveText('Level 1 · Stone arch');
});
