// M22 acceptance: a sandbox save looks like the sandbox (AC-M22-09). One crossing, on the fake clock.
//
// Contract (M22's "Conventions"): the test hook's openSandboxSave(saveId) opens a save that the test has put in
// localStorage first. The saves are made by the S1 store (support/saves.ts).
import { expect, test, type Page } from '@playwright/test';
import { trackProblems } from '../../support/browser';
import { byTestId, design, editor, level, useTestBuild } from '../../support/game';
import { openApp, runTest, screen, startLevel } from '../../support/loop';
import { contextOf, cutOff, IPAD_VIEW, MAIN_VIEWS, right } from '../m20/support/toolbar';
import { createSave, FIRST, reference, saveKey, STONE, VIADUCT, type SaveSpec } from './support/saves';

const build = useTestBuild();

/** The localStorage entries of one save (s1), made by the real store. */
function seed(spec: SaveSpec): [string, string][] {
  const data = new Map<string, string>();
  createSave(
    {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => void data.set(k, v),
      removeItem: (k) => void data.delete(k),
      get length() {
        return data.size;
      },
      key: (i) => [...data.keys()][i] ?? null,
    },
    spec,
  );
  return [...data];
}

/** Put the save in storage, once, and show the main menu. */
async function openWithSave(page: Page, spec: SaveSpec = {}): Promise<void> {
  await page.addInitScript((entries) => {
    if (sessionStorage.getItem('m22-seeded')) return;
    sessionStorage.setItem('m22-seeded', '1');
    for (const [k, v] of entries) localStorage.setItem(k, v);
  }, seed(spec));
  await openApp(page, build.url());
}

async function openSandboxSave(page: Page, id = 's1'): Promise<void> {
  const there = await page.evaluate(() => typeof (window.__bridgeTest as unknown as { openSandboxSave?: unknown }).openSandboxSave);
  expect(there, 'the test hook’s openSandboxSave(saveId) is missing').toBe('function');
  await page.evaluate((s) => (window.__bridgeTest as unknown as { openSandboxSave(id: string): void }).openSandboxSave(s), id);
  await expect.poll(() => screen(page)).toBe('build');
  expect((await level(page)).id).toBe(`sandbox:${id}`);
}

const title = (page: Page) => byTestId(page, 'level-title');

test('AC-M22-09: the first button reads Menu, and it goes to the main menu', async ({ page }) => {
  await openWithSave(page);
  await openSandboxSave(page);
  const first = page.locator('.toolbar button').first();
  await expect(first).toHaveText('Menu');
  await first.click();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
});

test('AC-M22-09: there is no Hint button, and the vehicle picker is before Speed', async ({ page }) => {
  await openWithSave(page);
  await startLevel(page, 1);
  await expect(byTestId(page, 'hint-button'), 'fixture check').toBeVisible();
  await openSandboxSave(page);
  await expect(byTestId(page, 'hint-button')).toBeHidden();
  await expect(byTestId(page, 'vehicle-picker')).toBeVisible();
  // M23 revision (AC-M23-77).
  const [picker, speed] = [(await byTestId(page, 'vehicle-picker').boundingBox())!, (await byTestId(page, 'test-speed').boundingBox())!];
  expect([right(picker) <= speed.x, speed.x - right(picker) < 12, Math.abs(picker.y - speed.y) <= 0.5]).toEqual([true, true, true]);
});

test('AC-M22-09: the toolbar and the result panel show the save’s name on its own, with no level number and no "New best!"', async ({ page }) => {
  await openWithSave(page, { name: 'My river bridge', design: reference(FIRST) });
  await openSandboxSave(page);
  await expect(title(page)).toHaveText('My river bridge');
  expect((await runTest(page)).passed, 'fixture check').toBe(true);
  await expect(byTestId(page, 'result-level')).toHaveText('My river bridge');
  await expect(byTestId(page, 'result-panel')).not.toContainText('New best');
  await expect(byTestId(page, 'result-next')).toBeHidden();
});

const ORDINARY = 'My stone arch with forty characters in i';
const WIDE = 'WWWWWWWWWW MMMMMMMMMM WWWWWWWWWW MMMMMMM';

/** The name's lines as drawn, and whether any of it is cut away. */
const drawnName = (page: Page) =>
  title(page).evaluate((root) => {
    const lines: { top: number; text: string }[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      for (const m of n.textContent!.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(n, m.index);
        range.setEnd(n, m.index + m[0].length);
        const r = range.getBoundingClientRect();
        const mid = r.top + r.height / 2;
        const line = lines.find((l) => Math.abs(l.top - mid) < 5);
        if (line) line.text += ` ${m[0]}`;
        else lines.push({ top: mid, text: m[0] });
      }
    }
    const holders = [root, ...root.querySelectorAll('*')] as HTMLElement[];
    const clipped = holders.some((e) => getComputedStyle(e).overflow !== 'visible' && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1));
    const marked = holders.some((e) => getComputedStyle(e).webkitLineClamp !== 'none' || getComputedStyle(e).textOverflow === 'ellipsis');
    return {
      lines: lines.sort((a, b) => a.top - b.top).map((l) => l.text),
      clipped,
      // "…": either written in the text, or drawn by the browser where it cuts.
      ellipsis: (root.textContent ?? '').trimEnd().endsWith('…') || (clipped && marked),
      tooltip: root.getAttribute('title') ?? root.querySelector('[title]')?.getAttribute('title'),
    };
  });

for (const view of MAIN_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M22-09: ${view.name}: an ordinary 40-character name shows in full on two lines`, async ({ page }) => {
      expect(ORDINARY, 'fixture check').toHaveLength(40);
      await openWithSave(page, { name: ORDINARY });
      await openSandboxSave(page);
      await expect(title(page)).toHaveText(ORDINARY);
      const seen = await drawnName(page);
      expect(seen.lines).toHaveLength(2);
      expect(seen.lines.join(' ')).toBe(ORDINARY);
      expect(seen.clipped).toBe(false);
      expect(await cutOff(page)).toEqual([]);
    });

    test(`AC-M22-09: ${view.name}: a wider name ends in "…", with the whole name in its tooltip`, async ({ page }) => {
      expect(WIDE, 'fixture check').toHaveLength(40);
      await openWithSave(page, { name: WIDE });
      await openSandboxSave(page);
      const seen = await drawnName(page);
      expect(seen.ellipsis).toBe(true);
      expect(seen.tooltip).toBe(WIDE);
      expect((await title(page).boundingBox())!.height, 'two lines at most').toBeLessThanOrEqual(36);
    });
  });
}

/** The toolbar's material buttons, as drawn. */
const materials = (page: Page) => page.locator('.toolbar [data-testid^="material-"]:visible').evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')!.slice('material-'.length)));

async function expectAllWork(page: Page, expected: string[]): Promise<void> {
  expect(await materials(page)).toEqual(expected);
  for (const id of expected) {
    await byTestId(page, `material-${id}`).click();
    await expect(byTestId(page, `material-${id}`)).toBeEnabled();
    expect((await editor(page)).material, id).toBe(id);
  }
}

for (const [label, levelId] of [['the Stone arch', STONE], ['the Stone viaduct', VIADUCT]] as const) {
  test(`AC-M22-09: a copy of ${label} shows Road, Wood, Steel, Cable and Stone, and all five work`, async ({ page }) => {
    await openWithSave(page, { levelId });
    await openSandboxSave(page);
    await expectAllWork(page, ['road', 'wood', 'steel', 'cable', 'masonry']);
    await expect(byTestId(page, 'material-masonry')).toHaveText(/^Stone/); // M23 revision (AC-M23-80): then its price
  });
}

test('AC-M22-09: a copy of a level without Stone shows the usual four', async ({ page }) => {
  await openWithSave(page);
  await openSandboxSave(page);
  await expectAllWork(page, ['road', 'wood', 'steel', 'cable']);
});

test.describe(IPAD_VIEW.name, () => {
  test.use(contextOf(IPAD_VIEW));

  test('AC-M22-09: on the iPad, five material buttons fit in the second row with nothing cut off', async ({ page }) => {
    await openWithSave(page, { levelId: STONE });
    await openSandboxSave(page);
    await expect(byTestId(page, 'material-masonry')).toBeVisible();
    const cancel = (await byTestId(page, 'cancel-placement').boundingBox())!;
    expect(right(cancel), 'M23 revision (AC-M23-77): the budget is in the first row').toBeLessThanOrEqual(1024);
    expect(await cutOff(page)).toEqual([]);
  });
});

/** Open the save, then go to the menu and into level 1, so that Back has somewhere to come back from. */
async function saveThenLevelOne(page: Page): Promise<void> {
  await openWithSave(page, { design: reference(FIRST) });
  await openSandboxSave(page);
  await page.locator('.toolbar button').first().click();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevel(page, 1);
}

test('AC-M22-09: browser Back into a save opens it', async ({ page }) => {
  const problems = trackProblems(page);
  await saveThenLevelOne(page);
  expect((await design(page)).members, 'fixture check: level 1 is empty').toEqual([]);
  await page.goBack(); // level select
  await page.goBack(); // the menu
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await page.goBack(); // the save
  await expect.poll(() => screen(page)).toBe('build');
  expect((await level(page)).id).toBe('sandbox:s1');
  expect((await design(page)).members).toHaveLength(reference(FIRST).members.length);
  expect(problems.pageErrors).toEqual([]);
});

test('AC-M22-09: browser Back to a deleted save stays where you are, with no page error, and the buttons still work', async ({ page }) => {
  const problems = trackProblems(page);
  await saveThenLevelOne(page);
  await page.evaluate((k) => localStorage.removeItem(k), saveKey('s1'));
  await page.goBack(); // level select
  await page.goBack(); // the menu
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await page.goBack(); // the deleted save
  // popstate is asynchronous: give it a turn before looking.
  await page.evaluate(() => new Promise((done) => setTimeout(done, 200)));
  expect(await screen(page)).toBe('menu');
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  await expect.poll(() => screen(page)).toBe('levels');
  expect(problems.pageErrors).toEqual([]);
});
