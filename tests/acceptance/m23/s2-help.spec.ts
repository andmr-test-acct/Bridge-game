// M23: Help in the toolbar and its four tabs (AC-M23-33 to 37), what the buttons do (15), and Help over the Level 1 guide (17).
// Contract: support/page.ts.
//
// Revised 2026-12-25 (Help; the user agreed): AC-M23-33 replaces AC-M23-14 (the button was beside Hide), and AC-M23-34 to 36 revise
// AC-M23-15 (two pages and "Watch the demo").
// Revised 2026-12-25 (M23, Clear and honest; the user agreed): Change a piece from level 3, and the new words by mouse (AC-M23-57).
import { MOVING_TIP } from '../../../src/learning/intros';
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, useTestBuild } from '../../support/game';
import { openFreeBuild } from '../../support/free-build';
import { keepGuide } from '../../support/guide-flag';
import { MAIN_IDS } from '../../support/hook-m20';
import { openApp, startLevel, useDesign } from '../../support/loop';
import { expectTouchable } from '../../support/touch';
import { kept, RIVER, savedRecord } from '../m17/support/engineer';
import { focused, toResult } from '../m20/support/test-run';
import { hudBox, bottom, contextOf, controlBoxes, expectSame, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, right, type View } from '../m20/support/toolbar';
import { box, cameraOf, cutOffIn, inside, moving, openLevelAs, outlined, seenKey, wait, words } from './support/page';
import { FIXES, say, SLICE_2, WORDS } from './support/words';

const build = useTestBuild();
const HELP = SLICE_2.help;
const items = (page: Page) => byTestId(page, 'help-item').evaluateAll((all) => all.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').trim()));
// M30 revision (AC-M30-01): Reading the forces takes Demos' place; Demos is an entry in How to build (AC-M30-03).
const TABS = ['build', 'materials', 'buttons', 'forces'] as const;
const openTab = async (page: Page) => Promise.all(TABS.map((t) => byTestId(page, `help-${t}`).getAttribute('aria-pressed')));

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-33: ${view.name}: Help is in row 1, first in the right-hand group, before Hint; folding the panel leaves it there`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, 'marsh');
      const help = byTestId(page, 'help-button');
      await expect(help).toHaveText(HELP.button);
      await expect(page.locator('.toolbar [data-testid=help-button]')).toHaveCount(1);
      await expect(page.locator('[data-testid=help-button]'), 'and nowhere else').toHaveCount(1);
      const base = await controlBoxes(page);
      const ids = Object.keys(base);
      // M23 revision (AC-M23-77; the user agreed 2026-12-25): Hint is between Help and Force Analysis, and the budget ends the group on the left.
      expect(ids.slice(ids.indexOf('help-button')).slice(0, 3), 'in Tab order').toEqual(['help-button', 'hint-button', 'analysis-toggle']);
      const [h, budget, next] = [base['help-button'], await hudBox(page), base['hint-button']];
      expect(Math.abs(h.y - next.y), 'the same row').toBeLessThanOrEqual(1);
      expect(right(h), 'left of Hint').toBeLessThanOrEqual(next.x);
      expect(h.x - right(budget), 'a gap between the groups').toBeGreaterThanOrEqual(20);
      if (view.touch) await expectTouchable(page, help);
      expect(await cutOffIn(page, 'help-button')).toEqual([]);
      await press(page, view, 'left-rail-toggle');
      expectSame(await controlBoxes(page), base, 'folded');
      await press(page, view, 'help-button');
      await expect(byTestId(page, 'help')).toBeVisible();
      expectSame(await controlBoxes(page), base, 'Help open');
    });

    test(`AC-M23-34: ${view.name}: four tabs, opening on How to build; the tab you’re on is marked, and the sheet keeps its size and place`, async ({ page }) => {
      const all = Object.fromEntries(MAIN_IDS.map((id) => [id, savedRecord(1, null)]));
      await openLevelAs(page, build.url(), view, 'stone-arch', { levels: all, seen: 'stone-arch' });
      await press(page, view, 'help-button');
      const sheet = byTestId(page, 'help');
      for (const id of [...TABS, 'close'] as const) await expect(byTestId(page, `help-${id}`)).toHaveText((HELP as Record<string, string>)[id]);
      expect((await sheet.locator('button').evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')))).slice(0, 4), 'in this order').toEqual(TABS.map((t) => `help-${t}`));
      const first = await box(page, 'help');
      for (const [i, tab] of TABS.entries()) {
        if (i) await press(page, view, `help-${tab}`);
        expect(await openTab(page), tab).toEqual(TABS.map((t) => String(t === tab)));
        const b = await box(page, 'help');
        for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - first[k]), `${tab}: ${k}`).toBeLessThanOrEqual(1);
        expect(inside(b, { x: 0, y: 0, ...view.size }), `${tab}: on the screen`).toBe(true);
        expect(await sheet.evaluate((e) => e.scrollWidth - e.clientWidth), `${tab}: nothing cut off at the side`).toBeLessThanOrEqual(1);
        const cut = await sheet.evaluate((e) => e.scrollHeight > e.clientHeight + 1 && !['auto', 'scroll'].includes(getComputedStyle(e).overflowY));
        expect(cut, `${tab}: it fits, or it scrolls`).toBe(false);
        if (view.touch) await expectTouchable(page, sheet.locator('button:visible'));
      }
      await press(page, view, 'help-close');
      await press(page, view, 'help-button');
      expect(await openTab(page), 'it always opens on How to build').toEqual(['true', 'false', 'false', 'false']);
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-33: it’s there on every level in Build, with the Level 1 guide on too, and gone during a test, on a result, in the replay, and there in Create', async ({ page }) => {
    const help = byTestId(page, 'help-button');
    await openLevelAs(page, build.url(), LAPTOP, RIVER);
    await expect(page.locator('.toolbar [data-testid=help-button]')).toBeVisible();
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
    // Revised 2026-12-30 (S20: Help is in Create too; the user agreed)
    await expect(help, 'the sandbox').toBeVisible();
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
    await byTestId(page, 'help-play-first').click(); // M30 revision (AC-M30-03): on How to build
    await expect(byTestId(page, 'demo')).toBeVisible();
    for (const g of guides) await expect(g).toBeHidden();
    await byTestId(page, 'demo-skip').click();
    await expect(guides[1]).toBeVisible();
  });

  test('AC-M23-35: How to build and Materials grow level by level, each ending in one "Still to come" while there’s more', async ({ page }) => {
    for (const [id, tips, stuff] of [
      // M30 revision (AC-M30-02): The goal and Stars and the badge from the start; Bridges of the world is still to come here.
      ['first-crossing', 4, 2],
      ['wider-gap', 6, 2],
      ['stronger-stuff', 7, 3],
      [RIVER, 9, 3],
      ['stone-arch', 9, 5],
    ] as const) {
      await openLevelAs(page, build.url(), LAPTOP, id, { seen: `demo,${id}` });
      await byTestId(page, 'help-button').click();
      for (const [tab, all, met] of [['build', SLICE_2.build, tips], ['materials', SLICE_2.materials, stuff]] as const) {
        await byTestId(page, `help-${tab}`).click();
        const list = await items(page);
        const more = met < all.length;
        // Revised 2026-12-28 (M24, AC-M24-04; the user agreed): How to build ends with "Moving around", before "Still to come".
        // M30 revision (AC-M30-02): the Demos entry comes before Moving around.
        const extra = tab === 'build' ? 2 : 0;
        if (extra) {
          expect(list[met], `${id}: ${tab}`).toMatch(/^Demos /);
          expect(list[met + 1], `${id}: ${tab}`).toBe(`Moving around ${MOVING_TIP.mouse}`);
        }
        expect(list, `${id}: ${tab}`).toHaveLength(met + extra + (more ? 1 : 0));
        list.slice(0, met).forEach((text, i) => {
          const [, title, line] = all[i];
          expect(text.replace(` ${WORDS.unlocked}`, ''), `${id}: ${tab}`).toBe(`${title} ${say(line, false)}`);
          expect(text.includes(WORDS.unlocked), `${title}: only steel, cable and stone say "Unlocked"`).toBe(['Steel', 'Cable', 'Stone'].includes(title));
        });
        if (more) expect(list[met + extra], `${id}: the next one`).toBe(HELP.later);
        // M30 revision: whether the Demos entry has a picture isn't fixed.
        const others = byTestId(page, 'help-item').filter({ hasNot: byTestId(page, 'help-play-first') });
        expect(await others.locator('svg').count(), `${id}: each with its picture`).toBe(met + extra - (tab === 'build' ? 1 : 0));
        const text = await words(page, 'help');
        for (const [, , line] of all.slice(met)) expect(text, `${id}: nothing is given away`).not.toContain(say(line, false));
      }
      await byTestId(page, 'help-close').click();
    }
  });

  // M30 revision (AC-M30-03): Demos is one entry in How to build, with a button named for each.
  test('AC-M23-36: Demos lists both, on every level; Play closes Help and plays that one, and you’re back where you were', async ({ page }) => {
    for (const id of ['first-crossing', 'stone-arch']) {
      await openLevelAs(page, build.url(), LAPTOP, id, { seen: id });
      for (const [kind, title] of SLICE_2.demos) {
        await byTestId(page, 'help-button').click();
        for (const [k, t] of SLICE_2.demos) await expect(byTestId(page, `help-play-${k}`), id).toHaveText(t);
        await byTestId(page, `help-play-${kind}`).click();
        await expect(byTestId(page, 'help')).toBeHidden();
        await expect(byTestId(page, 'demo')).toBeVisible();
        expect(await words(page, 'demo'), id).toContain(title);
        await byTestId(page, 'demo-skip').click();
        await expect(byTestId(page, 'demo')).toBeHidden();
        expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(id);
      }
    }
  });

  const playFirst = async (page: Page, view: View) => {
    await press(page, view, 'help-button');
    await press(page, view, 'help-play-first'); // M30 revision (AC-M30-03)
    await expect(byTestId(page, 'demo')).toBeVisible();
  };
  const picture = (page: Page) => byTestId(page, 'demo').locator('canvas').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  const step = async (page: Page, i: number, texts: string[]) => {
    const text = await words(page, 'demo');
    expect(text).toContain(SLICE_2.demos[0][1]);
    expect(text).not.toContain(FIXES.demoTitle);
    SLICE_2.first.forEach(([title], j) => expect(text.includes(`${title} ${texts[j]}`), `step ${j + 1} of the words, in step ${i + 1}: ${text}`).toBe(i === j));
    expect(await outlined(page), `step ${i + 1}: the button it names`).toEqual([['lay-road', 'material-wood', 'test-start'][i]]);
    expect(await moving(page, ['lay-road', 'material-wood', 'test-start']), 'the outline is still').toEqual([]);
  };

  test('AC-M23-37: "Your first bridge": three steps that play once and wait, with Back, Next, Play again, Skip and Start building; your bridge isn’t touched', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, RIVER, { seen: RIVER });
    await useDesign(page, kept(RIVER));
    const before = JSON.stringify(await design(page));
    await playFirst(page, LAPTOP);
    const ends: string[] = [];
    for (const i of [0, 1, 2]) {
      if (i) await byTestId(page, 'demo-next').click();
      await wait(page, 200);
      await step(page, i, SLICE_2.first.map(([, t]) => t));
      const early = await picture(page);
      await wait(page, 4_200);
      const end = await picture(page);
      expect(end === early, `step ${i + 1} plays`).toBe(false);
      await wait(page, 8_000);
      expect((await picture(page)) === end, `step ${i + 1} waits`).toBe(true);
      await byTestId(page, 'demo-again').click();
      await wait(page, 200);
      expect((await picture(page)) === end, 'it plays again').toBe(false);
      await wait(page, 4_200);
      ends.push(end);
    }
    expect(new Set(ends).size, 'three different pictures').toBe(3);
    await byTestId(page, 'demo-back').click();
    await wait(page, 200);
    await step(page, 1, SLICE_2.first.map(([, t]) => t));
    await byTestId(page, 'demo-next').click();
    await expect(byTestId(page, 'demo-done')).toHaveText(SLICE_2.demoButtons.done);
    await byTestId(page, 'demo-done').click();
    await expect(byTestId(page, 'demo')).toBeHidden();
    expect(await outlined(page)).toEqual([]);
    expect(JSON.stringify(await design(page))).toBe(before);
  });

  test('AC-M23-37: it never plays by itself, and doesn’t count as having seen Level 2’s demo, which is as before', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, 'wider-gap');
    await expect(byTestId(page, 'demo'), 'fixture check: Level 2’s').toBeVisible();
    expect(await words(page, 'demo')).toContain(FIXES.demoTitle);
    await playFirst(page, LAPTOP);
    expect(await words(page, 'demo')).toContain(SLICE_2.demos[0][1]);
    await byTestId(page, 'demo-skip').click();
    expect(await seenKey(page) ?? '', 'not written down').not.toContain('demo');
    await expect(byTestId(page, 'demo'), 'Level 2’s still comes').toBeVisible();
    await wait(page, 200);
    expect(await words(page, 'demo')).toContain(FIXES.demoTitle);
    await byTestId(page, 'demo-skip').click();
    await expect(byTestId(page, 'demo')).toBeHidden();
    expect(await seenKey(page)).toBe('demo');
  });

  test('AC-M23-34: Close, Esc and a press outside close it, the focus goes back to Help, and your bridge isn’t touched, by the keys either', async ({ page }) => {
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
    await byTestId(page, 'help-play-faster').click(); // M30 revision (AC-M30-03)
    await expect(byTestId(page, 'demo')).toBeVisible();
    await expect(sheet).toBeHidden();
    await page.clock.runFor(3_000);
    await byTestId(page, 'demo-skip').click();
    if (await sheet.isVisible()) await byTestId(page, 'help-close').click(); // back in Help or back on the level: either is "where you were"
    expect(await state(), 'after the demo').toBe(before);
    expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(RIVER);
  });

  // M30 revision (AC-M30-05): Levels and Cancel are explained too, and "Speed" is "Normal or Slow-mo".
  test('AC-M23-15: Help explains every button in the toolbar except the materials and Help itself', async ({ page }) => {
    const names = Object.values(SLICE_2.buttons).flatMap((c) => Object.keys(c));
    const met = new Set<string>();
    for (const id of ['first-crossing', RIVER, 'stone-arch']) {
      await openLevelAs(page, build.url(), LAPTOP, id, { seen: id });
      const buttons = await page.locator('.toolbar button').evaluateAll((all) => all.map((e) => [e.getAttribute('data-testid') ?? '', (e.getAttribute('aria-label') ?? e.textContent!).trim().replace(/(Hint)(?=\d)/, '$1 ')]));
      const others = buttons.filter(([test]) => !/^material-|^help-button$/.test(test));
      expect(others.length, 'fixture check').toBeGreaterThan(10);
      for (const [test, label] of others) {
        // M23 revision (AC-M23-78): the dial's name is "Speed: Normal", for a screen reader. "Hint 4 left" and "View grid 0.5 m" start with their names.
        const said = label.replace(/^Speed:.*/, 'Normal or Slow-mo');
        const name = names.find((n) => new RegExp(`^${n}(?![A-Za-z])`).test(said));
        expect(name, `${id}: Help says nothing about ${test}, "${label}"`).toBeDefined();
        met.add(name!);
      }
      await byTestId(page, 'help-button').click();
      await byTestId(page, 'help-buttons').click();
      // M30 revision: with a mouse a key follows the name, and there's a row for the other keys.
      expect((await items(page)).map((t) => t.split(':')[0].replace(/ \(.*\)$/, '')).filter((n) => n !== 'Other keys').sort()).toEqual([...names].sort());
    }
    expect([...met].sort(), 'and it explains nothing that isn’t there').toEqual([...names].sort());
  });
});

test.describe(IPAD_VIEW.name, () => {
  test.use(contextOf(IPAD_VIEW));

  test('AC-M23-37: by touch the first demo says "Tap"', async ({ page }) => {
    await openLevelAs(page, build.url(), IPAD_VIEW, RIVER, { seen: RIVER });
    await press(page, IPAD_VIEW, 'help-button');
    await press(page, IPAD_VIEW, 'help-play-first'); // M30 revision (AC-M30-03)
    for (const [i, text] of SLICE_2.firstByTouch.entries()) {
      if (i) await press(page, IPAD_VIEW, 'demo-next');
      await wait(page, 300);
      expect(await words(page, 'demo')).toContain(`${SLICE_2.first[i][0]} ${text}`);
    }
    await expectTouchable(page, byTestId(page, 'demo').locator('button:visible'));
  });
});
