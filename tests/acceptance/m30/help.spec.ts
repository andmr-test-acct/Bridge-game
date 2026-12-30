// M30, the new Help on the sheet (AC-M30-01 to 06), by mouse and by touch. Contract: words.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, WORLD_IDS } from '../../support/hook-m20';
import { expectTouchable } from '../../support/touch';
import { savedRecord } from '../m17/support/engineer';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { box, inside, openLevelAs } from '../m23/support/page';

const build = useTestBuild();
const TABS = ['build', 'materials', 'buttons', 'forces'] as const;
const NAMES = { build: 'How to build', materials: 'Materials', buttons: 'What the buttons do', forces: 'Reading the forces' };
const VIEWS: readonly View[] = [LAPTOP, LAPTOP_SMALL, IPAD_VIEW];

const items = (page: Page) => byTestId(page, 'help-item').evaluateAll((all) => all.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').replace(/’/g, "'").trim()));
/** Level records with a star for these levels. */
const passed = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, savedRecord(1, null)]));
const EVERYTHING = passed([...MAIN_IDS, ...WORLD_IDS]);

async function openHelp(page: Page, view: View, id: string, levels: Record<string, ReturnType<typeof savedRecord>> = {}): Promise<void> {
  await openLevelAs(page, build.url(), view, id, { levels, seen: `demo,${id}` });
  await press(page, view, 'help-button');
  await expect(byTestId(page, 'help')).toBeVisible();
}

/** Everything wrong with the open tab's layout: scrolling, things sticking out or overlapping, and words under a picture. */
const faults = (page: Page) =>
  byTestId(page, 'help').evaluate((sheet) => {
    const out: string[] = [];
    for (const e of [sheet, ...sheet.querySelectorAll('section, [data-testid="help-item"]')]) if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push(`${e.getAttribute('data-testid') ?? e.tagName} scrolls`);
    const s = sheet.getBoundingClientRect();
    const found = [...sheet.querySelectorAll('[data-testid="help-item"]')];
    const boxes = found.map((e) => e.getBoundingClientRect());
    boxes.forEach((r, i) => {
      if (r.bottom > s.bottom + 1 || r.right > s.right + 1) out.push(`item ${i + 1} sticks out`);
      boxes.slice(i + 1).forEach((q, j) => {
        if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) out.push(`items ${i + 1} and ${i + j + 2} overlap`);
      });
    });
    found.forEach((item, i) => {
      const picture = item.querySelector('svg')?.getBoundingClientRect();
      if (!picture) return;
      const walk = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        if (!node.textContent!.trim() || node.parentElement!.closest('svg')) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        if ([...range.getClientRects()].some((r) => r.width > 2 && r.left < picture.right - 1)) out.push(`item ${i + 1}: "${node.textContent!.trim()}" runs under its picture`);
      }
    });
    return out;
  });

for (const view of VIEWS)
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M30-01: ${view.name}: four tabs, opening on How to build; with everything unlocked none scrolls or wraps under a picture, and the sheet keeps one size`, async ({ page }) => {
      await openHelp(page, view, 'suspension', EVERYTHING);
      const sheet = byTestId(page, 'help');
      const ids = await sheet.locator('button').evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')));
      expect(ids.slice(0, 4), 'the tabs, in this order').toEqual(TABS.map((t) => `help-${t}`));
      for (const t of TABS) await expect(byTestId(page, `help-${t}`)).toHaveText(NAMES[t]);
      await expect(byTestId(page, 'help-demos'), 'Demos is no longer a tab').toHaveCount(0);
      await expect(byTestId(page, 'help-build')).toHaveAttribute('aria-pressed', 'true');
      let first: number[] | null = null;
      for (const tab of TABS) {
        await press(page, view, `help-${tab}`);
        await expect(byTestId(page, `help-${tab}`)).toHaveAttribute('aria-pressed', 'true');
        expect((await items(page)).length, `${tab}: fixture check`).toBeGreaterThan(4);
        const b = await box(page, 'help');
        expect(inside(b, { x: 0, y: 0, ...view.size }), `${tab}: on the screen`).toBe(true);
        const size = [b.x, b.y, b.width, b.height];
        first ??= size;
        size.forEach((n, i) => expect(Math.abs(n - first![i]), `${tab}: ${['x', 'y', 'width', 'height'][i]}`).toBeLessThanOrEqual(1));
        expect.soft(await faults(page), tab).toEqual([]);
        if (view.touch) await expectTouchable(page, sheet.locator('button:visible'));
      }
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  const ALL_BUILD = ['The goal', 'Stars and the badge', 'Road first', 'Triangles', 'Build taller', 'Mirror', 'Change a piece', 'Building below', 'Piers', 'Bridges of the world', 'Demos', 'Moving around'];
  /** Each entry's title, or the whole entry when it starts with none of them. */
  const titles = (list: string[]) => list.map((text) => ALL_BUILD.find((t) => text.startsWith(t)) ?? text);

  test('AC-M30-02: How to build on the first level: the goal and Stars are there from the start, and Demos comes before Moving around', async ({ page }) => {
    await openHelp(page, LAPTOP, 'first-crossing');
    const list = await items(page);
    expect(titles(list)).toEqual(['The goal', 'Stars and the badge', 'Road first', 'Triangles', 'Demos', 'Moving around', 'Still to come']);
    expect(list[0]).toBe('The goal Get all the traffic across without going over budget');
    expect(list[1]).toBe("Stars and the badge Spend less to earn more stars. Match our engineer's cost for the badge");
    for (const title of ['The goal', 'Stars and the badge']) await expect(byTestId(page, 'help-item').filter({ hasText: title }).locator('svg'), title).toHaveCount(1);
  });

  test('AC-M30-02: Bridges of the world comes when Cable-stayed is open, and not before; then all twelve, in order', async ({ page }) => {
    const before = WORLD_IDS.slice(0, WORLD_IDS.indexOf('cable-stayed') - 1);
    expect(before.length, 'fixture check: the level before Cable-stayed is left unpassed').toBeGreaterThan(0);
    await openHelp(page, LAPTOP, 'first-crossing', passed([...MAIN_IDS, ...before]));
    expect(titles(await items(page)), 'not yet open').toEqual([...ALL_BUILD.filter((t) => t !== 'Bridges of the world'), 'Still to come']);
    await openHelp(page, LAPTOP, 'first-crossing', passed([...MAIN_IDS, ...WORLD_IDS.slice(0, WORLD_IDS.indexOf('cable-stayed'))]));
    const list = await items(page);
    expect(titles(list)).toEqual(ALL_BUILD);
    expect(list[9]).toBe('Bridges of the world Some start with towers in place. Keep the ship channel clear');
  });

  test('AC-M30-03: Demos is one entry in How to build, on every level; each plays, and you’re back where you were', async ({ page }) => {
    for (const id of ['first-crossing', 'stone-arch']) {
      await openHelp(page, LAPTOP, id);
      for (const [kind, title] of [['first', 'Your first bridge'], ['faster', 'Three ways to build faster']] as const) {
        const entry = byTestId(page, 'help-item').filter({ has: byTestId(page, 'help-play-first') });
        await expect(entry, id).toHaveCount(1);
        await expect(entry).toContainText('Demos');
        await expect(entry.locator('button')).toHaveText(['Your first bridge', 'Three ways to build faster']);
        await byTestId(page, `help-play-${kind}`).click();
        await expect(byTestId(page, 'help')).toBeHidden();
        await expect(byTestId(page, 'demo')).toBeVisible();
        await expect(byTestId(page, 'demo')).toContainText(title);
        await byTestId(page, 'demo-skip').click();
        await expect(byTestId(page, 'demo')).toBeHidden();
        expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(id);
        await byTestId(page, 'help-button').click();
      }
      await byTestId(page, 'help-close').click();
    }
  });

  test('AC-M30-04: Materials, with everything open, say how long each piece can be', async ({ page }) => {
    await openHelp(page, LAPTOP, 'stone-arch', EVERYTHING);
    await byTestId(page, 'help-materials').click();
    expect(await items(page)).toEqual([
      'Road The only one wheels can roll on. Up to 2 m a piece',
      'Wood Light and cheap. Up to 2 m a piece',
      'Steel Unlocked Much stronger than wood, at three times the price and weight. Up to 4 m a piece',
      'Cable Unlocked Pulls, but never pushes. Up to 10 m a piece',
      "Stone Unlocked Strong when it's squeezed, weak when it's stretched. Up to 2 m a piece",
    ]);
  });
});

/** AC-M30-05: each row as [name, key, words]; the key shows with a mouse only. */
const ROWS: [string, string, string][] = [
  ['Build', 'B', 'Choose where a piece starts, then where it ends'],
  ['Lay road', '', 'Lays the whole road in one go'],
  ['Mirror', 'M', 'Builds both sides at once'],
  ['Select', 'V', 'Tap a piece to change its material, or drag a joint to move it'],
  ['Cancel', 'Esc', 'Stops the piece you are placing'],
  ['Undo', 'Ctrl+Z', 'Takes back the last thing you did'],
  ['Redo', 'Ctrl+Y', 'Brings it back again'],
  ['Erase', 'E', 'Removes the piece you choose'],
  ['Clear', '', 'Starts the bridge again. Undo brings it back'],
  ['Test', 'T', 'Sends the traffic across'],
  ['Force Analysis', 'F', 'Shows which pieces work hardest, before or after a test'],
  ['Hint', '', 'Four hints. The first two never affect your stars'],
  ['Normal or Slow-mo', '', "The test's speed. Tap it to change"],
  ['View', '', 'Shows the whole scene, or changes the grid'],
  ['Levels', '', 'Goes back to the levels. Your bridge is kept'],
];

for (const view of VIEWS)
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M30-05: ${view.name}: what the buttons do, in three columns, ${view.touch ? 'with no keys' : 'with each key, and Other keys'}`, async ({ page }) => {
      await openHelp(page, view, 'first-crossing');
      await press(page, view, 'help-buttons');
      const want = ROWS.map(([name, key, words]) => {
        if (view.touch) return `${name}: ${words}`;
        const said = words.replace(/\bTap\b/g, 'Click') + (name === 'View' ? ' (G)' : '');
        return `${name}${key ? ` (${key})` : ''}: ${said}`;
      });
      if (!view.touch) want.push('Other keys: Delete removes the piece you selected. During a test, P pauses and S is slow-mo');
      expect((await items(page)).sort()).toEqual(want.sort());
      for (const column of ['Build', 'Put things right', 'Check, and get help']) await expect(byTestId(page, 'help').locator('section > div > b', { hasText: column }), column).toHaveCount(1);
      await expect(byTestId(page, 'help').locator('section > div')).toHaveCount(3);
    });

    test(`AC-M30-06: ${view.name}: Reading the forces has its seven entries from the first level, each with a picture`, async ({ page }) => {
      await openHelp(page, view, 'first-crossing');
      await press(page, view, 'help-forces');
      expect(await items(page)).toEqual([
        'Stretched or squeezed? Blue is stretched, red is squeezed. Neither is bad',
        'How hard? Striped red is near its limit. Yellow is working hard. Green is far from reaching the limit',
        'Long pieces bend Squeeze a long piece and it bends. The longer it is, the less it holds',
        'Estimate or test? Estimate is a normal crossing. From your test is the moment it broke',
        'This bridge can move Ringed joints are free to swing. Triangles hold them still',
        "Help me fix it If you don't pass: what to try, where it went wrong, why, and a slow Rewatch",
        'Pause and replay Pause a test any time. Then replay it slowly, or step by step',
      ]);
      for (let i = 0; i < 7; i++) await expect(byTestId(page, 'help-item').nth(i).locator('svg')).toHaveCount(1);
    });
  });
