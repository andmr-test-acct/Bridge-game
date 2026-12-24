// M20a acceptance: the View menu, with Fit view and the grid's sizes (AC-M20-22), and closing it (AC-M20-23). Contract: support/toolbar.ts.
//
// Revised 2026-12-24 (the View button; the user agreed): Fit view is in the menu.
// "grid-size" opens and closes "grid-menu", which holds "fit-view", then a group named "Grid spacing" with "grid-0.25", "grid-0.5" and "grid-1", each with
// aria-pressed. The arrow has aria-expanded. Everything here runs by mouse and by touch, except what's about the keyboard.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, design, editor, toScreen, useTestBuild } from '../../support/game';
import { bundledLevelJson } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { expectTouchable, Fingers } from '../../support/touch';
import { viewWords } from '../../support/grid';
import { bottom, chooseGrid, contextOf, controlBoxes, gridSize, LAPTOP, MAIN_VIEWS, openToolbar, press, right, type Box, type View } from './support/toolbar';

const build = useTestBuild();
const arrow = (page: Page) => byTestId(page, 'grid-size');
const menu = (page: Page) => byTestId(page, 'grid-menu');
const focused = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());

async function openMenu(page: Page, view: View) {
  await press(page, view, 'grid-size');
  await expect(menu(page)).toBeVisible();
  await expect(arrow(page)).toHaveAttribute('aria-expanded', 'true');
}
async function expectClosed(page: Page, why: string) {
  await expect(menu(page), why).toBeHidden();
  await expect(arrow(page), why).toHaveAttribute('aria-expanded', 'false');
}
/** Click or tap the scene at a point in the world. */
async function pressScene(page: Page, view: View, p: { x: number; y: number }) {
  if (view.touch) await (await Fingers.on(page)).tap(await toScreen(page, p));
  else await clickAt(page, p);
}
/** What a stray press on the scene could change. */
const untouched = async (page: Page) => {
  const e = await editor(page);
  return JSON.stringify({ design: await design(page), placing: e.placing, selection: e.selection, tool: e.tool, canUndo: e.canUndo });
};

for (const view of MAIN_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M20-22: ${view.name}: View opens the menu under it, on top of everything and wholly on screen, with the size in use marked`, async ({ page }) => {
      await openToolbar(page, build.url(), 'first-crossing');
      await expect(menu(page)).toBeHidden();
      await expect(arrow(page)).toHaveAttribute('title', 'Fit view, and grid size (G)');
      await openMenu(page, view);
      await expect(menu(page)).toContainText('Grid spacing');
      await expect(menu(page).locator('button').first(), 'Fit view comes first').toHaveText('Fit view');
      const sizes = menu(page).getByRole('group').locator('button');
      await expect(sizes).toHaveText(['0.25 m', '0.5 m', '1 m']);
      expect(await sizes.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-pressed')))).toEqual(['false', 'true', 'false']);
      const box = (await menu(page).boundingBox()) as Box;
      const at = (await controlBoxes(page))['grid-size'];
      expect(box.y, 'under the button').toBeGreaterThanOrEqual(bottom(at) - 0.5);
      expect(box.y - bottom(at), 'and next to it').toBeLessThanOrEqual(12);
      expect(box.x < right(at) && right(box) > at.x, 'in line with it').toBe(true);
      expect(box.x >= 0 && right(box) <= view.size.width && bottom(box) <= view.size.height, 'on screen').toBe(true);
      const covered = await menu(page).evaluate((m) =>
        [m, ...m.querySelectorAll('button')].filter((e) => {
          const r = e.getBoundingClientRect();
          return !m.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
        }).length,
      );
      expect(covered, 'nothing is on top of it').toBe(0);
      if (view.touch) await expectTouchable(page, menu(page).locator('button'));
      await press(page, view, 'grid-size');
      await expectClosed(page, 'View closes it again');
    });

    test(`AC-M20-22: ${view.name}: choosing a size sets the grid and closes the menu; View says it; a piece in hand stays in hand`, async ({ page }) => {
      await openToolbar(page, build.url(), 'first-crossing');
      await expect(arrow(page)).toHaveText(viewWords(0.5));
      const width = (await controlBoxes(page))['grid-size'].width;
      await clickAt(page, { x: 0, y: 0 });
      const inHand = (await editor(page)).placing;
      expect(inHand, 'fixture check: a piece in hand').not.toBeNull();
      for (const size of [0.25, 1, 0.5] as const) {
        await chooseGrid(page, view, size);
        await expect(arrow(page)).toHaveText(viewWords(size));
        expect((await controlBoxes(page))['grid-size'].width, `View’s width at ${size} m`).toBeCloseTo(width, 0);
        expect((await editor(page)).placing, `the piece at ${size} m`).toEqual(inHand);
      }
      await page.keyboard.press('Escape');
      expect((await editor(page)).canUndo, 'choosing a size is not an undo step').toBe(false);
      // A new point goes to the size chosen: 0.25 m takes a start that 1 m would round away.
      await chooseGrid(page, view, 0.25);
      await pressScene(page, view, { x: 2.75, y: 1.25 });
      expect((await editor(page)).placing?.from).toEqual({ x: 2.75, y: 1.25 });
    });

    test(`AC-M20-22: ${view.name}: Fit view, in the menu, frames the scene and closes the menu`, async ({ page }) => {
      await openToolbar(page, build.url(), 'first-crossing');
      const framed = await camera(page);
      await page.evaluate((c) => window.__bridgeTest!.setCamera(c), { center: { x: 1, y: 1 }, zoom: 30 });
      expect(await camera(page), 'fixture check: the view moved').not.toEqual(framed);
      await expect(byTestId(page, 'fit-view'), 'out of the way until you ask').toBeHidden();
      await openMenu(page, view);
      await press(page, view, 'fit-view');
      const again = await camera(page);
      expect(again.zoom).toBeCloseTo(framed.zoom, 3);
      expect(again.center.x).toBeCloseTo(framed.center.x, 3);
      await expect(menu(page)).toBeHidden();
    });

    test(`AC-M20-23: ${view.name}: a press on the scene closes the menu and does nothing else; a press on another button closes it and works`, async ({ page }) => {
      await openToolbar(page, build.url(), 'first-crossing');
      await useDesign(page, bundledLevelJson('first-crossing').reference);
      const spots = { 'an empty point': { x: 3, y: -1.5 }, 'a joint': { x: 2, y: 0 } };
      for (const [what, p] of Object.entries(spots)) {
        const before = await untouched(page);
        await openMenu(page, view);
        await pressScene(page, view, p);
        await expectClosed(page, `a press on ${what}`);
        expect(await untouched(page), `a press on ${what} changes nothing`).toBe(before);
      }
      // The next press works as usual.
      await pressScene(page, view, spots['a joint']);
      expect((await editor(page)).placing, 'the scene works again').not.toBeNull();
      const placing = await untouched(page);
      await openMenu(page, view);
      await pressScene(page, view, { x: 4, y: 0 });
      expect(await untouched(page), 'a piece in hand stays in hand, and isn’t placed').toBe(placing);
      await press(page, view, 'cancel-placement');

      await press(page, view, 'tool-erase');
      const erasing = await untouched(page);
      await openMenu(page, view);
      await pressScene(page, view, { x: 1, y: 0 });
      expect(await untouched(page), 'Erase removes nothing').toBe(erasing);

      await openMenu(page, view);
      await press(page, view, 'material-wood');
      await expectClosed(page, 'a press on Wood');
      expect((await editor(page)).material, 'and Wood is chosen').toBe('wood');
    });
  });
}

test.describe('laptop, by keyboard', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M20-22: G steps 0.5, 0.25, 1, 0.5 m with the menu closed or open, and the menu follows', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing');
    const seen = [await gridSize(page)];
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('g');
      seen.push(await gridSize(page));
    }
    expect(seen).toEqual([0.5, 0.25, 1, 0.5]);
    await openMenu(page, LAPTOP);
    for (const size of [0.25, 1, 0.5]) {
      await page.keyboard.press('g');
      expect(await gridSize(page)).toBe(size);
      await expect(byTestId(page, `grid-${size}`)).toHaveAttribute('aria-pressed', 'true');
      await expect(menu(page).locator('[aria-pressed="true"]')).toHaveCount(1);
      await expect(menu(page), 'the menu stays open').toBeVisible();
    }
  });

  test('AC-M20-23: Escape closes the menu and nothing else; a second Escape works as before', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing');
    await clickAt(page, { x: 0, y: 0 });
    const inHand = (await editor(page)).placing;
    await openMenu(page, LAPTOP);
    await page.keyboard.press('Escape');
    await expectClosed(page, 'Escape');
    expect((await editor(page)).placing, 'the piece stays in hand').toEqual(inHand);
    await page.keyboard.press('Escape');
    expect((await editor(page)).placing, 'the second Escape lets it go').toBeNull();

    await useDesign(page, bundledLevelJson('first-crossing').reference);
    await byTestId(page, 'tool-select').click();
    await clickAt(page, { x: 1, y: 0 });
    const selected = (await editor(page)).selection;
    expect(selected, 'fixture check: a selection').not.toBeNull();
    await openMenu(page, LAPTOP);
    await page.keyboard.press('Escape');
    expect((await editor(page)).selection, 'the selection stays').toEqual(selected);
  });

  // Enter only (the user, 2026-12-23): Space presses no focused button anywhere in the game, because it pans the view (src/ui/input.ts).
  test('AC-M20-23: Enter opens it on the size in use; Tab moves; choosing or closing returns to View', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing');
    await arrow(page).focus();
    await page.keyboard.press('Enter');
    await expect(menu(page)).toBeVisible();
    expect(await focused(page), 'on the size in use').toBe('grid-0.5');
    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('grid-1');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    expect(await focused(page)).toBe('grid-0.25');
    await page.keyboard.press('Shift+Tab');
    expect(await focused(page), 'Fit view is before the sizes').toBe('fit-view');
    await page.keyboard.press('Enter');
    await expectClosed(page, 'Enter on Fit view');
    expect(await focused(page), 'and back on View').toBe('grid-size');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expectClosed(page, 'Enter chooses');
    expect(await gridSize(page)).toBe(0.25);
    expect(await focused(page), 'back on View').toBe('grid-size');
    await page.keyboard.press('Enter');
    await expect(menu(page)).toBeVisible();
    await page.keyboard.press('Escape');
    expect(await focused(page), 'Escape returns to View').toBe('grid-size');
  });

  test('AC-M20-23: opened by mouse it takes no focus, so the shortcuts still work', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing');
    // Revised 2026-12-24 (the user agreed). The level's card was pressed and has gone: the browser takes the focus off it a moment later, so wait for that first.
    await expect.poll(() => focused(page), 'nothing has the focus').toBe('');
    await openMenu(page, LAPTOP);
    expect(await focused(page)).toBe('');
    await page.keyboard.press('v');
    expect((await editor(page)).tool).toBe('select');
  });

  test('AC-M20-23: it closes when a test starts, a dialog or the compare view opens, you leave the level, or the window changes size', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing');
    await useDesign(page, bundledLevelJson('first-crossing').reference);
    await openMenu(page, LAPTOP);
    await page.keyboard.press('t');
    await expect(byTestId(page, 'sim-bar'), 'fixture check: Test mode').toBeVisible();
    await expect(menu(page), 'a test').toBeHidden();
    await page.keyboard.press('Escape');

    await openMenu(page, LAPTOP);
    await byTestId(page, 'clear-design').click();
    await expect(byTestId(page, 'clear-confirm')).toBeVisible();
    await expect(menu(page), 'a dialog').toBeHidden();
    await byTestId(page, 'clear-confirm-cancel').click();

    await openMenu(page, LAPTOP);
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(menu(page), 'a resize').toBeHidden();

    await openMenu(page, LAPTOP);
    await page.goBack();
    await expect.poll(() => page.evaluate(() => window.__bridgeTest!.getScreen())).toBe('levels');
    await expect(menu(page), 'leaving the level').toBeHidden();
  });

  test('AC-M20-23: what a screen reader hears', async ({ page }) => {
    await openToolbar(page, build.url(), 'stone-arch');
    await expect(page.getByRole('button', { name: viewWords(0.25), exact: true })).toHaveAttribute('aria-expanded', 'false');
    await openMenu(page, LAPTOP);
    const group = page.getByRole('group', { name: 'Grid spacing', exact: true });
    await expect(group).toBeVisible();
    await expect(group.getByRole('button', { name: '0.25 m', exact: true, pressed: true })).toBeVisible();
    for (const name of ['0.5 m', '1 m']) await expect(group.getByRole('button', { name, exact: true, pressed: false })).toBeVisible();
  });
});
