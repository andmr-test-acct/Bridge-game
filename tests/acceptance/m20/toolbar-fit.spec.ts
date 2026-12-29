import { openFreeBuild } from '../../support/free-build';
// M20a acceptance: the toolbar fits and nothing in it moves (AC-M20-19). Contract: support/toolbar.ts.
//
// "The widest case" is a real one (over budget on River crossing, a piece in hand, Slow-mo, the 0.25 m grid) with the budget's figures
// overwritten by the largest it must have room for, because no level reaches them.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, clickAt, cost, editor, useTestBuild } from '../../support/game';
import { MAIN_IDS } from '../../support/hook-m20';
import { startLevelById } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';
import { expectTouchable, IPAD } from '../../support/touch';
import { hintLeft } from '../../support/hint-label'; // M23 revision (AC-M23-88)
import { ALL_VIEWS, barBox, bottom, chooseGrid, contextOf, controlBoxes, cutOff, expectSame, hudBox, IPAD_VIEW, LAPTOP, MAIN_VIEWS, meet, openToolbar, overBudgetDesign, press, right, writeWidest, type View } from './support/toolbar';

const build = useTestBuild();

/** Over budget, a piece in hand, slow motion and the 0.25 m grid, with the largest figures. */
async function widest(page: Page, view: View) {
  await useDesign(page, overBudgetDesign());
  expect(await cost(page), 'fixture check: over budget').toBeGreaterThan(8800);
  await expect(byTestId(page, 'hud-over-budget')).toBeVisible();
  await press(page, view, 'test-speed');
  await expect(byTestId(page, 'test-speed')).toHaveText('Slow-mo ¼×'); // M23 revision (AC-M23-78)
  await chooseGrid(page, view, 0.25);
  await clickAt(page, { x: 0, y: 0 });
  await expect(byTestId(page, 'cancel-placement')).toBeVisible();
  await writeWidest(page);
}

/** Two rows of the right height, everything inside the bar, nothing cut off or overlapping, and room between each row's two groups. */
async function expectFits(page: Page, view: View, where: string) {
  const boxes = await controlBoxes(page);
  const bar = await barBox(page);
  const hud = await hudBox(page);
  const rowHeight = view.tall ? 44 : 32;
  expect(Math.abs(bar.height - (view.tall ? 104 : 84)), `${where}: the bar is ${bar.height} px high`).toBeLessThanOrEqual(0.5);
  expect(new Set(Object.values(boxes).map((b) => Math.round(b.y + b.height / 2))).size, `${where}: two rows`).toBe(2);
  expect(await cutOff(page), `${where}: cut off`).toEqual([]);
  const all = [...Object.entries(boxes), ['the budget', hud] as const];
  for (const [i, [id, b]] of all.entries()) {
    if (id !== 'the budget') expect(Math.abs(b.height - rowHeight), `${where}: ${id} is ${b.height} px high`).toBeLessThanOrEqual(0.5);
    expect(b.y >= bar.y && bottom(b) <= bottom(bar) && b.x >= 0 && right(b) <= view.size.width, `${where}: ${id} is inside the bar`).toBe(true);
    for (const [other, o] of all.slice(i + 1)) expect(meet(b, o), `${where}: ${id} and ${other} overlap`).toBe(false);
  }
  // M23 revision (AC-M23-77, 79): the budget ends the first row's left group; the second row has one group.
  expect(boxes['help-button'].x - right(hud), `${where}: room between the first row's groups`).toBeGreaterThanOrEqual(20);
}

for (const view of ALL_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M20-19: ${view.name}: the toolbar fits in two rows, in the widest case too`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      await expectFits(page, view, 'on opening');
      if (view.touch) await expectTouchable(page, page.locator('.toolbar button, .toolbar select'));
      await widest(page, view);
      await expectFits(page, view, 'the widest case');
      if (view.touch) await expectTouchable(page, page.locator('.toolbar button'));
    });
  });
}

for (const view of MAIN_VIEWS) {
  test.describe(`${view.name}, nothing moves`, () => {
    test.use(contextOf(view));

    test(`AC-M20-19: ${view.name}: every control keeps its box in every state`, async ({ page }) => {
      test.setTimeout(90_000);
      await openToolbar(page, build.url(), 'river-crossing');
      const idle = await controlBoxes(page);
      // A button just tapped is still drawn pressed, 2 px lower, for a moment.
      const same = (where: string) => expect(async () => expectSame(await controlBoxes(page), idle, where)).toPass({ timeout: 2000 });

      await clickAt(page, { x: 0, y: 0 });
      await expect(byTestId(page, 'cancel-placement')).toBeVisible();
      await same('placing');
      await page.keyboard.press('Escape');
      await useDesign(page, overBudgetDesign());
      await expect(byTestId(page, 'hud-over-budget')).toBeVisible();
      await same('over budget');
      await press(page, view, 'analysis-toggle');
      await same('Force Analysis open');
      await press(page, view, 'analysis-toggle');
      await press(page, view, 'tool-select');
      await clickAt(page, { x: 1, y: 0 });
      expect((await editor(page)).selection?.kind, 'fixture check').toBe('member');
      await same('a member selected');
      await press(page, view, 'tool-erase');
      await same('Erase on');
      await press(page, view, 'tool-build');
      await press(page, view, 'mirror-toggle');
      await same('Mirror on');
      await press(page, view, 'mirror-toggle');

      await press(page, view, 'grid-size');
      await expect(byTestId(page, 'grid-menu')).toBeVisible();
      await same('the grid menu open');
      await press(page, view, 'grid-size');
      for (const size of [0.25, 1, 0.5] as const) {
        await chooseGrid(page, view, size);
        await same(`the ${size} m grid`);
      }
      await press(page, view, 'test-speed');
      await same('slow motion');
      await press(page, view, 'test-speed');

      for (const n of [3, 2]) {
        await press(page, view, 'hint-button');
        await expect(byTestId(page, 'hint-button')).toHaveText(hintLeft(n)); // M23 revision (AC-M23-88)
        await same(`${n} hints left`);
      }

      await press(page, view, 'test-start');
      await expect(byTestId(page, 'tool-build'), 'M20b revision: the toolbar isn’t shown during a test').toBeHidden();
      const panel = byTestId(page, 'result-panel');
      await fastForwardUntil(page, () => panel.isVisible());
      await expect(panel).toBeVisible({ timeout: 30_000 });
      await expect(byTestId(page, 'tool-build'), 'nor with the result panel').toBeHidden(); // M20b revision
      await openReplay(page);
      for (const id of ['tool-build', 'hud-cost']) await expect(byTestId(page, id), `${id} is hidden in the replay`).toBeHidden(); // M20b revision
      await press(page, view, 'replay-build'); // M20b revision
      await same('back in Build'); // M20b revision
    });

    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-M20-19: ${view.name}: every control keeps its box on every main level and in the sandbox, with each vehicle`, async ({ page }) => {
      await openToolbar(page, build.url(), 'first-crossing', 'm18-before-m18-all-ten');
      const base = await controlBoxes(page);
      for (const id of MAIN_IDS.slice(1)) {
        await byTestId(page, 'levels-button').click();
        await startLevelById(page, id);
        expectSame(await controlBoxes(page), base, id);
        expect(await cutOff(page), id).toEqual([]);
      }
      await byTestId(page, 'levels-button').click();
      await byTestId(page, 'level-select-back').click();
      await openFreeBuild(page);
      const picker = byTestId(page, 'vehicle-picker');
      const values = await picker.locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
      expect(values.length, 'fixture check: vehicles').toBeGreaterThanOrEqual(4);
      // Revised 2026-12-29 (S14): free build has Stone, so its material buttons and what follows them may differ from the levels (they still stay put
      // from one vehicle to another).
      const stone = (id: string) => /^(material-|lay-road$|mirror-toggle$|cancel-placement$)/.test(id);
      const levelBar = (await barBox(page)).height;
      let own: Awaited<ReturnType<typeof controlBoxes>> | null = null;
      for (const v of values) {
        await picker.selectOption(v);
        const now = await controlBoxes(page);
        // M23 revision (AC-M23-77): no Help or Hint in the sandbox, and the picker is before Speed, so Force Analysis is elsewhere; the rest is in place.
        // Revised 2026-12-27 (S12: the free build gains Save a copy; the user agreed)
        const elsewhere = ['help-button', 'hint-button', 'analysis-toggle', 'vehicle-picker', 'free-save-copy'];
        const rest = (all: typeof now) => Object.fromEntries(Object.entries(all).filter(([id]) => !elsewhere.includes(id) && !stone(id))); // Revised 2026-12-29 (S14)
        expectSame(rest(now), rest(base), `the sandbox with ${v}`);
        // Revised 2026-12-29 (S14): the rest holds from vehicle to vehicle, and everything fits at the same height.
        const following = Object.fromEntries(Object.entries(now).filter(([id]) => stone(id)));
        expectSame(following, (own ??= following), `the sandbox with ${v}: from the materials on`);
        expect((await barBox(page)).height, `the sandbox with ${v}`).toBeCloseTo(levelBar, 0);
        expect(await cutOff(page), `the sandbox with ${v}`).toEqual([]);
      }
    });
  });
}

test('AC-M20-19: resizing the window puts everything in place at once, with no mouse move', async ({ page }) => {
  await page.setViewportSize(LAPTOP.size);
  await openToolbar(page, build.url(), 'river-crossing');
  const wide = await controlBoxes(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect.poll(async () => (await barBox(page)).height, { timeout: 3000 }).toBeCloseTo(104, 0);
  await expect.poll(() => cutOff(page), { timeout: 3000 }).toEqual([]);
  await page.setViewportSize(LAPTOP.size);
  await expect.poll(async () => JSON.stringify(await controlBoxes(page)), { timeout: 3000 }).toBe(JSON.stringify(wide));
});

test.describe('narrower than 1000 px', () => {
  test.use(IPAD);
  test('AC-M20-19: at 768 px wide (not a target) the rows wrap, the bar grows and nothing is cut off', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await openToolbar(page, build.url(), 'river-crossing');
    expect((await barBox(page)).height).toBeGreaterThan(104);
    expect(await cutOff(page)).toEqual([]);
    const boxes = await controlBoxes(page);
    expect(boxes['tool-build'].height, `fixture check: finger-sized, as on ${IPAD_VIEW.name}`).toBeGreaterThanOrEqual(44);
    const ids = Object.keys(boxes);
    for (const [i, a] of ids.entries()) for (const b of ids.slice(i + 1)) expect(meet(boxes[a], boxes[b]), `${a} and ${b} overlap`).toBe(false);
  });
});
