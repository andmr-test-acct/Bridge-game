import { openFreeBuild } from '../../support/free-build';
// M20a acceptance: where everything in the toolbar is (AC-M20-17), and that its words are the ones the game's texts use (AC-M20-25).
// Contract: support/toolbar.ts and support/toolbar-labels.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, useTestBuild } from '../../support/game';
import { bundledLevelJson } from '../../support/level-by-id';
import { runTest, useDesign } from '../../support/loop';
import { bottom, controlBoxes, hudBox, MAIN_VIEWS, contextOf, openToolbar, right, type Boxes } from './support/toolbar';
import { TOOLBAR_LABELS } from './support/toolbar-labels';

const build = useTestBuild();

// M23 revision (AC-M23-77; the user agreed 2026-12-25): the puzzle's row, then the bridge's, which starts with Undo, Redo and Clear.
const ROW_1_LEFT = ['levels-button', 'grid-size'];
// Revised 2026-12-25 (Help; the user agreed): Help is first in the right-hand group (AC-M23-33).
const row1 = (hint: string) => [...ROW_1_LEFT, 'help-button', ...(hint === 'hint-button' ? [hint, 'analysis-toggle'] : ['analysis-toggle', hint]), 'test-speed', 'test-start'];
const row2 = (materials: string[]) => ['undo', 'redo', 'clear-design', 'tool-build', 'tool-select', 'tool-erase', ...materials.map((m) => `material-${m}`), 'lay-road', 'mirror-toggle', 'cancel-placement'];
const FOUR = ['road', 'wood', 'steel', 'cable'];

/** The controls are these, in this order, in two rows, and each row runs from left to right. */
function expectRows(boxes: Boxes, first: string[], second: string[], where: string) {
  expect(Object.keys(boxes), `${where}: the controls, in tab order`).toEqual([...first, ...second]);
  for (const row of [first, second])
    for (const [i, id] of row.entries()) {
      const b = boxes[id];
      expect(Math.abs(b.y + b.height / 2 - (boxes[row[0]].y + boxes[row[0]].height / 2)), `${where}: ${id} is on the row of ${row[0]}`).toBeLessThanOrEqual(1);
      if (i) expect(b.x, `${where}: ${id} is right of ${row[i - 1]}`).toBeGreaterThanOrEqual(right(boxes[row[i - 1]]));
    }
  expect(boxes[second[0]].y, `${where}: the second row is under the first`).toBeGreaterThanOrEqual(bottom(boxes[first[0]]));
}

const pressed = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');

for (const view of MAIN_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-M20-17: ${view.name}: two rows in the agreed order, the title after Levels, the budget after View; the sandbox and a world level too`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      const boxes = await controlBoxes(page);
      expectRows(boxes, row1('hint-button'), row2(FOUR), 'River crossing');
      const title = (await byTestId(page, 'level-title').boundingBox())!;
      expect(title.x, 'the title is after Levels').toBeGreaterThanOrEqual(right(boxes['levels-button']));
      expect(right(title), 'and before View').toBeLessThanOrEqual(boxes['grid-size'].x + 0.5); // M23 revision
      const hud = await hudBox(page);
      expect([hud.x >= right(boxes['grid-size']), right(hud) <= boxes['help-button'].x], 'the budget is between View and Help').toEqual([true, true]); // M23 revision

      await byTestId(page, 'levels-button').click();
      await byTestId(page, 'level-select-back').click();
      await openFreeBuild(page);
      await expect(byTestId(page, 'levels-button')).toHaveText('Menu');
      const sandbox = await controlBoxes(page);
      // Revised 2026-12-27 (S12: free Build adds Save a copy after cost; the user agreed)
      expectRows(sandbox, row1('vehicle-picker').flatMap(id => id === 'help-button' ? ['free-save-copy', id] : [id]), row2([...FOUR, 'masonry']), 'the sandbox'); // Revised 2026-12-30 (S20: Help is in Create too; the user agreed). Revised 2026-12-29 (S14): the sandbox gains Stone
      await expect(byTestId(page, 'hint-button'), 'no Hint in the sandbox').toBeHidden();
    });

    test(`AC-M20-17: ${view.name}: a main level greys out the materials it doesn’t allow; a world level shows only its own`, async ({ page }) => {
      await openToolbar(page, build.url(), 'first-crossing');
      for (const m of FOUR) {
        const b = byTestId(page, `material-${m}`);
        await expect(b).toBeVisible();
        if (m === 'road' || m === 'wood') await expect(b).toBeEnabled();
        else {
          await expect(b).toBeDisabled();
          await expect(b).toHaveAttribute('title', 'Locked on this level');
        }
      }
      await openToolbar(page, build.url(), 'stone-arch');
      expectRows(await controlBoxes(page), row1('hint-button'), row2(['road', 'masonry']), 'the Stone arch');
      // Revised 2026-12-29 (M27: Lay road is offered on the real-bridge levels; the user agreed)
      await expect(byTestId(page, 'lay-road'), 'Lay road is offered on a world level').toBeEnabled();
    });
  });
}

test.describe('laptop, by keyboard', () => {
  test.use(contextOf(MAIN_VIEWS[0]));

  test('AC-M20-17: Tab goes through the buttons as they stand, row by row, and skips a hidden Cancel', async ({ page }) => {
    await openToolbar(page, build.url(), 'river-crossing');
    // Undo, Redo and Clear can all be pressed: two edits, one of them undone.
    await useDesign(page, bundledLevelJson('river-crossing').reference);
    await byTestId(page, 'clear-design').click();
    await byTestId(page, 'clear-confirm-structure').click();
    await byTestId(page, 'undo').click();
    const enabled = async () =>
      page.locator('.toolbar button, .toolbar select').evaluateAll((els) =>
        els.filter((e) => (e as HTMLElement).offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && !(e as HTMLButtonElement).disabled).map((e) => e.getAttribute('data-testid')),
      );
    const walk = async (n: number) => {
      await byTestId(page, 'levels-button').focus();
      const seen = [await pressed(page)];
      for (let i = 1; i < n; i++) {
        await page.keyboard.press('Tab');
        seen.push(await pressed(page));
      }
      return seen;
    };
    const idle = await enabled();
    for (const id of ['undo', 'redo', 'clear-design']) expect(idle, 'fixture check: it can be pressed').toContain(id);
    expect(idle).not.toContain('cancel-placement');
    expect(await walk(idle.length)).toEqual(idle);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('.toolbar')), 'the next Tab leaves the toolbar').toBe(false);

    await clickAt(page, { x: 0, y: 0 });
    await expect(byTestId(page, 'cancel-placement')).toBeVisible();
    const placing = await enabled();
    expect(placing.at(-1)).toBe('cancel-placement');
    expect(await walk(placing.length)).toEqual(placing);
  });

  test('AC-M20-17: what’s greyed out in Test mode, the replay and Force Analysis is what it was', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing');
    await useDesign(page, bundledLevelJson('first-crossing').reference);
    await byTestId(page, 'analysis-toggle').click();
    await expect(byTestId(page, 'tool-erase'), 'revised 2026-12-24 (AC-M19-13)').toBeEnabled();
    await expect(byTestId(page, 'grid-size')).toBeEnabled();
    await byTestId(page, 'analysis-toggle').click();

    await byTestId(page, 'test-start').click();
    for (const id of ['tool-build', 'tool-select', 'tool-erase', 'material-road', 'lay-road', 'mirror-toggle', 'grid-size', 'undo', 'analysis-toggle', 'hint-button', 'test-speed', 'test-start', 'levels-button'])
      await expect(byTestId(page, id), `${id} in Test mode`).toBeDisabled();
    await expect(byTestId(page, 'fit-view'), 'Fit view still works in Test mode').toBeEnabled();
  });

  test('AC-M20-25: each control reads as the texts name it', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing');
    await clickAt(page, { x: 0, y: 0 });
    for (const [id, words] of Object.entries(TOOLBAR_LABELS)) {
      await expect(byTestId(page, id), id).toBeVisible();
      // M23 revision (AC-M23-80, 88): a material's price, and how many hints are left, follow the name.
      await expect(byTestId(page, id), id).toHaveText(/^material-|^hint-/.test(id) ? new RegExp(`^${words}`) : words);
    }
    await page.keyboard.press('Escape');
    await useDesign(page, bundledLevelJson('first-crossing').reference);
    expect((await runTest(page)).passed, 'fixture check').toBe(true);
    await expect(byTestId(page, 'result-next')).toHaveText(/^Next level: /); // M20b revision
    await expect(byTestId(page, 'result-back')).toHaveText('Back to build');
  });
});
