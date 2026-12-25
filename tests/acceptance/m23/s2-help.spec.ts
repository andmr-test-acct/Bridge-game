// M23 slice 2: Help's button and its sheet (AC-M23-14, 15), and Help over the Level 1 guide (17). Contract: support/page.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, useTestBuild } from '../../support/game';
import { openFreeBuild } from '../../support/free-build';
import { keepGuide } from '../../support/guide-flag';
import { MAIN_IDS } from '../../support/hook-m20';
import { openApp, startLevel, useDesign } from '../../support/loop';
import { expectTouchable } from '../../support/touch';
import { kept, RIVER, savedRecord } from '../m17/support/engineer';
import { focused, toResult } from '../m20/support/test-run';
import { bottom, contextOf, controlBoxes, expectSame, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, right, type View } from '../m20/support/toolbar';
import { box, cameraOf, cutOffIn, freeRect, inside, openLevelAs, words } from './support/page';
import { SLICE_2, WORDS } from './support/words';

const build = useTestBuild();
const HELP = SLICE_2.help;
const items = (page: Page) => byTestId(page, 'help-item').evaluateAll((all) => all.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').trim()));
/** Which of the two pages is up. */
const pageUp = async (page: Page) => ((await items(page))[0].startsWith('Triangles') ? 'learned' : 'buttons');

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-14: ${view.name}: Help is at the left of the row with Hide, as tall as Hide, above the side note; with the panel folded it’s a tab under the other; no toolbar control moves`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, 'marsh');
      const help = byTestId(page, 'help-button');
      await expect(help).toHaveText(HELP.button);
      const base = await controlBoxes(page);
      const [h, hideTab, note] = [await box(page, 'help-button'), await box(page, 'left-rail-toggle'), await box(page, 'level-note')];
      expect(Math.abs(h.y - hideTab.y), 'the same row').toBeLessThanOrEqual(1);
      expect(Math.abs(h.height - hideTab.height), 'the same height').toBeLessThanOrEqual(1);
      expect(h.x, 'at the left').toBeLessThanOrEqual(12);
      expect(right(h), 'left of Hide').toBeLessThan(hideTab.x);
      expect(bottom(h), 'above the note').toBeLessThanOrEqual(note.y);
      if (view.touch) await expectTouchable(page, help);
      expect(await cutOffIn(page, 'help-button')).toEqual([]);

      await press(page, view, 'left-rail-toggle');
      const [tab, show] = [await box(page, 'help-button'), await box(page, 'left-rail-toggle')];
      expect([Math.round(tab.width), Math.round(tab.height)], 'a tab of its own').toEqual([44, 44]);
      expect(tab.x, 'at the edge').toBeLessThanOrEqual(1);
      expect(tab.y, 'under the other').toBeGreaterThanOrEqual(bottom(show) - 0.5);
      expect(tab.y - bottom(show), 'just under it').toBeLessThanOrEqual(12);
      expect(right(tab), 'clear of the scene').toBeLessThanOrEqual((await freeRect(page)).x + 0.5);
      expect(await cutOffIn(page, 'help-button'), 'the word fits').toEqual([]);
      expectSame(await controlBoxes(page), base, 'folded');
      await press(page, view, 'help-button');
      await expect(byTestId(page, 'help')).toBeVisible();
      expectSame(await controlBoxes(page), base, 'Help open');
    });

    test(`AC-M23-15: ${view.name}: both pages of the sheet are on the screen and read as approved, however much you’ve learned`, async ({ page }) => {
      const all = Object.fromEntries(MAIN_IDS.map((id) => [id, savedRecord(1, null)]));
      await openLevelAs(page, build.url(), view, 'stone-arch', { levels: all, seen: 'stone-arch' });
      await press(page, view, 'help-button');
      const sheet = byTestId(page, 'help');
      for (const id of ['learned', 'buttons', 'demo', 'close'] as const) await expect(byTestId(page, `help-${id}`)).toHaveText(HELP[id]);
      const fits = async (what: string) => {
        expect(inside(await box(page, 'help'), { x: 0, y: 0, ...view.size }), `${what}: on the screen`).toBe(true);
        const sideways = await sheet.evaluate((e) => e.scrollWidth - e.clientWidth);
        expect(sideways, `${what}: nothing cut off at the side`).toBeLessThanOrEqual(1);
        const cut = await sheet.evaluate((e) => e.scrollHeight > e.clientHeight + 1 && !['auto', 'scroll'].includes(getComputedStyle(e).overflowY));
        expect(cut, `${what}: it fits, or it scrolls`).toBe(false);
      };
      const learned = await items(page);
      expect(learned.map((t) => SLICE_2.learned.findIndex((name) => t.startsWith(name))), 'everything, in play order').toEqual([0, 1, 2, 3, 4, 5, 6]);
      expect(learned.filter((t) => t.includes(WORDS.unlocked)).map((t) => t.split(' ')[0]), 'only the materials are "Unlocked"').toEqual(['Steel', 'Cable', 'Stone']);
      expect(await byTestId(page, 'help-item').locator('svg').count(), 'each with its picture').toBe(7);
      for (const [i, t] of learned.entries()) expect(t.replace(SLICE_2.learned[i], '').replace(WORDS.unlocked, '').trim().length, `${t}: a line`).toBeGreaterThan(8);
      await fits('learned');

      await press(page, view, 'help-buttons');
      const rows = Object.values(SLICE_2.buttons).flatMap((c) => Object.entries(c).map(([name, text]) => `${name}: ${text}`));
      expect((await items(page)).sort()).toEqual([...rows].sort());
      const text = await words(page, 'help');
      for (const heading of Object.keys(SLICE_2.buttons)) expect(text).toContain(heading);
      await fits('buttons');
      if (view.touch) await expectTouchable(page, sheet.locator('button'));
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-14: it’s there on every level in Build, with the Level 1 guide on too, and hidden during a test, beside a result, in the replay and in the sandbox', async ({ page }) => {
    const help = byTestId(page, 'help-button');
    await openLevelAs(page, build.url(), LAPTOP, RIVER);
    await expect(help).toBeVisible();
    await useDesign(page, kept(RIVER));
    await byTestId(page, 'test-start').click();
    await expect(help, 'a test').toBeHidden();
    await byTestId(page, 'sim-reset').click();
    await expect(help, 'back in Build').toBeVisible();
    await page.waitForTimeout(600); // Test is where Back to build was: a second press at once is dropped (AC-M20-31)
    await toResult(page, LAPTOP);
    await expect(help, 'the result').toBeHidden();
    await byTestId(page, 'result-replay').click();
    await expect(help, 'the replay').toBeHidden();
    await byTestId(page, 'replay-close').click();
    await byTestId(page, 'result-levels').click();
    await expect(help, 'the level list').toBeHidden();
    await byTestId(page, 'level-select-back').click();
    await openFreeBuild(page);
    await expect(byTestId(page, 'grid-size'), 'fixture check').toBeVisible();
    await expect(help, 'the sandbox').toBeHidden();
  });

  test('AC-M23-17: with the Level 1 guide on, Help hides the guide while it’s open', async ({ page }) => {
    keepGuide(page);
    await openApp(page, build.url());
    await startLevel(page, 1);
    const guides = [byTestId(page, 'guide-welcome'), byTestId(page, 'guide-panel')];
    await expect(guides[0], 'fixture check').toBeVisible();
    await byTestId(page, 'help-button').click();
    await expect(byTestId(page, 'help')).toBeVisible();
    for (const g of guides) await expect(g).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(guides[0]).toBeVisible();
    await byTestId(page, 'guide-start').click();
    await byTestId(page, 'help-button').click();
    for (const g of guides) await expect(g).toBeHidden();
    await byTestId(page, 'help-demo').click();
    await expect(byTestId(page, 'demo')).toBeVisible();
    for (const g of guides) await expect(g).toBeHidden();
    await byTestId(page, 'demo-skip').click();
    await expect(guides[1]).toBeVisible();
  });

  test('AC-M23-15: what you’ve learned grows level by level, the next is "Still to come" with no name, and Help opens on it once steel is unlocked', async ({ page }) => {
    for (const [id, met, first] of [
      ['first-crossing', 1, 'buttons'],
      ['wider-gap', 2, 'buttons'],
      ['stronger-stuff', 3, 'learned'],
      [RIVER, 5, 'learned'],
      ['marsh', 6, 'learned'],
    ] as const) {
      await openLevelAs(page, build.url(), LAPTOP, id, { seen: `demo,${id}` });
      await byTestId(page, 'help-button').click();
      expect(await pageUp(page), `${id}: it opens on`).toBe(first);
      await byTestId(page, 'help-learned').click();
      const list = await items(page);
      expect(list, id).toHaveLength(met + 1);
      expect(list.slice(0, met).map((t, i) => t.startsWith(SLICE_2.learned[i])), id).toEqual(Array(met).fill(true));
      expect(list[met], `${id}: the next one`).toBe(HELP.later);
      const text = await words(page, 'help');
      for (const name of SLICE_2.learned.slice(met)) expect(text, `${id}: ${name} isn't given away`).not.toContain(name);
    }
  });

  test('AC-M23-15: Close, Esc and a press outside close it, the focus goes back to Help, and your bridge isn’t touched, by the keys either', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, RIVER, { seen: RIVER });
    await useDesign(page, kept(RIVER));
    await byTestId(page, 'tool-select').click();
    const state = async () => JSON.stringify([await design(page), await editor(page), await cameraOf(page)]);
    const before = await state();
    const sheet = byTestId(page, 'help');
    const outside = async () => {
      const b = await box(page, 'help');
      await page.mouse.click(b.x + b.width / 2, (bottom(b) + LAPTOP.size.height) / 2);
    };
    for (const [how, close] of [['Close', () => byTestId(page, 'help-close').click()], ['Esc', () => page.keyboard.press('Escape')], ['outside', outside]] as const) {
      await byTestId(page, 'help-button').click();
      await expect(sheet).toBeVisible();
      expect(await sheet.getAttribute('role')).toBe('dialog');
      for (const key of ['m', 'e', 'Control+z', 'Delete', 't']) await page.keyboard.press(key);
      await close();
      await expect(sheet, how).toBeHidden();
      expect(await focused(page), how).toBe('help-button');
      expect(await state(), how).toBe(before);
    }
    await expect(byTestId(page, 'sim-bar'), 'no test was started').toBeHidden();

    await byTestId(page, 'help-button').click();
    await byTestId(page, 'help-demo').click();
    await expect(byTestId(page, 'demo')).toBeVisible();
    await expect(sheet).toBeHidden();
    await page.clock.runFor(3_000);
    await byTestId(page, 'demo-skip').click();
    if (await sheet.isVisible()) await byTestId(page, 'help-close').click(); // back in Help or back on the level: either is "where you were"
    expect(await state(), 'after the demo').toBe(before);
    expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(RIVER);
  });

  test('AC-M23-15: Help explains every button in the toolbar except the materials, Levels and Cancel', async ({ page }) => {
    const names = Object.values(SLICE_2.buttons).flatMap((c) => Object.keys(c));
    const met = new Set<string>();
    for (const id of ['first-crossing', RIVER, 'stone-arch']) {
      await openLevelAs(page, build.url(), LAPTOP, id, { seen: id });
      const buttons = await page.locator('.toolbar button').evaluateAll((all) => all.map((e) => [e.getAttribute('data-testid') ?? '', e.textContent!.trim()]));
      const others = buttons.filter(([test]) => !/^material-|^levels-button$|^cancel-placement$/.test(test));
      expect(others.length, 'fixture check').toBeGreaterThan(10);
      for (const [test, label] of others) {
        // "Hint (4 left)", "Speed: Normal" and "View grid 0.5 m" start with their names.
        const name = names.find((n) => new RegExp(`^${n}(?![A-Za-z])`).test(label));
        expect(name, `${id}: Help says nothing about ${test}, "${label}"`).toBeDefined();
        met.add(name!);
      }
      await byTestId(page, 'help-button').click();
      await byTestId(page, 'help-buttons').click();
      expect((await items(page)).map((t) => t.split(':')[0]).sort()).toEqual([...names].sort());
    }
    expect([...met].sort(), 'and it explains nothing that isn’t there').toEqual([...names].sort());
  });
});
