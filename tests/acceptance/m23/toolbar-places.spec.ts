// The new toolbar (H+ Light): where everything is (AC-M23-77). What's greyed out in a test, the replay, the compare view and Force Analysis, the guide's
// outlines and the shortcuts are the earlier tests', with the new places (tests/m23-updates/toolbar.patch). Contract: support/toolbar-page.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, cost, design, editor, useTestBuild } from '../../support/game';
import { openFreeBuild } from '../../support/free-build';
import { startLevelById } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { bottom, controlBoxes, contextOf, hudBox, LAPTOP, MAIN_VIEWS, openToolbar, press, right, type Boxes } from '../m20/support/toolbar';
import { money } from '../m20/support/test-run';
import { triangles } from './support/fix';
import { levelOf } from './support/fix-page';
import { box } from './support/page';
import { FIVE, FOUR, openFive, ROW_1, ROW_1_SANDBOX, row2 } from './support/toolbar-page';

const build = useTestBuild();
const wood = triangles(levelOf('stronger-stuff'), 1, 'wood');

/** These controls, in this order for Tab, in two rows from left to right. */
function expectRows(boxes: Boxes, first: string[], second: string[], where: string) {
  expect(Object.keys(boxes), `${where}: the controls, in Tab order`).toEqual([...first, ...second]);
  for (const row of [first, second])
    for (const [i, id] of row.entries()) {
      const [b, start] = [boxes[id], boxes[row[0]]];
      expect(Math.abs(b.y + b.height / 2 - start.y - start.height / 2), `${where}: ${id} is on the row of ${row[0]}`).toBeLessThanOrEqual(1.5);
      if (i) expect(b.x, `${where}: ${id} is right of ${row[i - 1]}`).toBeGreaterThanOrEqual(right(boxes[row[i - 1]]) - 0.5);
    }
  expect(boxes[second[0]].y, `${where}: the bridge's row is under the puzzle's`).toBeGreaterThanOrEqual(bottom(boxes[first[0]]) - 0.5);
}
/** The title, View, the budget, then the group at the right, which ends at the edge. */
async function expectFirstRow(page: Page, boxes: Boxes, next: string, where: string) {
  const [title, hud, bar] = [await box(page, 'level-title'), await hudBox(page), (await page.locator('.top-bar').boundingBox())!];
  expect([title.x >= right(boxes['levels-button']) - 0.5, right(title) <= boxes['grid-size'].x + 0.5], `${where}: the title is between Levels and View`).toEqual([true, true]);
  expect([hud.x >= right(boxes['grid-size']) - 0.5, right(hud) <= boxes[next].x], `${where}: the budget is after View, and before the group at the right`).toEqual([true, true]);
  expect(bottom(hud), `${where}: the budget is in the first row`).toBeLessThanOrEqual(boxes['undo'].y + 1);
  expect(right(bar) - right(boxes['test-start']), `${where}: Test is at the right`).toBeLessThanOrEqual(16);
}

for (const view of MAIN_VIEWS)
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-77: ${view.name}: the puzzle's row, then the bridge's; Build, Select and Erase are one group`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      const boxes = await controlBoxes(page);
      expectRows(boxes, ROW_1, row2(FOUR), 'River crossing');
      await expectFirstRow(page, boxes, 'help-button', 'River crossing');
      const gap = (a: string, b: string) => boxes[b].x - right(boxes[a]);
      const inside = Math.max(gap('tool-build', 'tool-select'), gap('tool-select', 'tool-erase'));
      expect(inside, 'nothing between the three').toBeLessThanOrEqual(4);
      for (const [a, b] of [['clear-design', 'tool-build'], ['tool-erase', 'material-road'], ['material-cable', 'lay-road']]) expect(gap(a, b), `${a} and ${b} are in different groups`).toBeGreaterThan(inside + 4);
      // A world level has only its own materials.
      await byTestId(page, 'levels-button').click();
      await startLevelById(page, 'stone-arch');
      expectRows(await controlBoxes(page), ROW_1, row2(['road', 'masonry']), 'the Stone arch');
    });

    test(`AC-M23-77: ${view.name}: the sandbox: Menu first, Help and no Hint, the vehicle before Speed; a named save shows its cost alone`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      await byTestId(page, 'levels-button').click();
      await byTestId(page, 'level-select-back').click();
      await openFreeBuild(page);
      const free = await controlBoxes(page);
      // Revised 2026-12-27 (S12: free Build adds Save a copy after cost; the user agreed)
      // Revised 2026-12-30 (S20: Help is in Create too; the user agreed)
      expectRows(free, [...ROW_1_SANDBOX.slice(0, 2), 'free-save-copy', 'help-button', ...ROW_1_SANDBOX.slice(2)], row2(FIVE), 'the sandbox'); // Revised 2026-12-29 (S14): the sandbox gains Stone
      await expectFirstRow(page, free, 'free-save-copy', 'the sandbox');
      await expect(byTestId(page, 'levels-button')).toHaveText('Menu');
      await page.evaluate(() => localStorage.clear());
      await openFive(page, build.url());
      await press(page, view, 'lay-road');
      const five = await controlBoxes(page);
      // Revised 2026-12-30 (S20: Help is in Create too; the user agreed)
      expectRows(five, [...ROW_1_SANDBOX.slice(0, 2), 'help-button', ...ROW_1_SANDBOX.slice(2)], row2(FIVE), 'a named save');
      await expectFirstRow(page, five, 'help-button', 'a named save');
      expect((await page.locator('.hud').innerText()).match(/\$[\d,]+/g), 'the cost alone').toEqual([money(await cost(page))]);
      for (const id of ['hud-budget', 'hud-bar', 'hud-left', 'hud-over-budget']) await expect(byTestId(page, id), id).toBeHidden();
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-77: Tab goes in that order and skips a hidden Cancel; Clear still asks first; one press each', async ({ page }) => {
    await openToolbar(page, build.url(), 'stronger-stuff');
    await useDesign(page, wood);
    const members = async () => (await design(page)).members.length;
    await press(page, LAPTOP, 'clear-design');
    expect(await members(), 'it asks').toBe(wood.members.length);
    await press(page, LAPTOP, 'clear-confirm-structure');
    expect(await members()).toBeLessThan(wood.members.length);
    await press(page, LAPTOP, 'undo');
    expect(await members(), 'one undo').toBe(wood.members.length);
    // Undo, Redo and Clear can all be pressed now; Cable and Lay road can't.
    const order = [...ROW_1, ...row2(FOUR)].filter((id) => !['material-cable', 'lay-road'].includes(id));
    const walk = async (ids: string[]) => {
      await byTestId(page, 'levels-button').focus();
      for (const id of ids) {
        await expect(byTestId(page, id), `the focus is on ${id}`).toBeFocused();
        await page.keyboard.press('Tab');
      }
      expect(await page.evaluate(() => !!document.activeElement?.closest('.toolbar')), 'then it leaves the toolbar').toBe(false);
    };
    await walk(order.filter((id) => id !== 'cancel-placement'));
    await clickAt(page, { x: 0, y: 0 });
    await expect(byTestId(page, 'cancel-placement')).toBeVisible();
    await walk(order);
    await page.keyboard.press('Escape');

    for (const [id, tool] of [['tool-select', 'select'], ['tool-erase', 'erase'], ['tool-build', 'build']]) {
      await press(page, LAPTOP, id);
      expect((await editor(page)).tool).toBe(tool);
    }
    for (const [key, tool] of [['v', 'select'], ['e', 'erase'], ['b', 'build']]) {
      await page.keyboard.press(key);
      expect((await editor(page)).tool, `${key} still works`).toBe(tool);
    }
    await page.keyboard.press('m');
    expect((await editor(page)).mirror).toBe(true);
    await press(page, LAPTOP, 'mirror-toggle');
    expect((await editor(page)).mirror).toBe(false);
  });
});
