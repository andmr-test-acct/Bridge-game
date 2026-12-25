import { openFreeBuild } from '../../support/free-build';
// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M8 acceptance (amended 2026-11-22, from play-testing): the Clear button (AC-M8-24), and Clear by touch (AC-M8-20).
// Revised 2026-11-30 for AC-M13-10: Clear offers two choices; AC-M8-24's Clear is now "Clear everything" (clear-confirm-everything, Editor.clear({ keepRoad: false })), and the body reads "Undo brings it back."
// Revised 2026-11-30 for AC-M13-22: Load into editor turns the guide off, so Show guide brings it back before the guide is checked.
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions; decision 15): "clear-design" in the Build
// toolbar, after "redo", on levels, in the sandbox and on custom levels. Disabled when the design is empty (no members,
// joints or bought piers), in Test mode, on the result panel and in the replay, and while the hint confirmation is
// open. Pressing it cancels any placement and opens "clear-confirm" (a modal dialog over "clear-confirm-backdrop"):
// title "Clear the bridge?", body "This removes every member and joint, and sells any pier you've bought. Undo brings
// it back.", buttons "clear-confirm-ok" (Clear) and "clear-confirm-cancel" (Cancel). Cancel, Esc or a tap outside
// change nothing (Esc doesn't also clear the selection). Clear calls Editor.clear(): one undo step, cost $0, the
// selection cleared, and "message" reads "Bridge cleared. Undo brings it back." The cleared design is your own again,
// the visit isn't ended, the guide stays shown with nothing matched, and the design is saved as the last design at
// once (nothing is saved on a custom level).
// Hook: getDesign().origin, getHints(), getDrawnOverlay() (tests/support/hook-m08.ts), getEditor(), getLevel().
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, cost, editor, level, openLevel, useTestBuild } from '../../support/game';
import { designM8, drawnOverlay, hints } from '../../support/hook-m08';
import { helpLevel, loadSolution, nextFrame, revealTo, showGuide, starter, storage, unlockAll } from '../../support/help';
import { openApp, startLevel, useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';
import { expectTouchable, Fingers, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';
import { startLevelById } from '../../support/level-by-id';
import { RIVER_CROSSING } from '../../support/level-ids';
import { useFrozenRivers } from '../../support/m16-frozen-browser';

const build = useTestBuild();
useFrozenRivers();
const TITLE = 'Clear the bridge?';
const BODY = 'Undo brings it back.';
const MESSAGE = 'Bridge cleared. Undo brings it back.';
const dialog = (page: Page) => byTestId(page, 'clear-confirm');
const SMALL = { schemaVersion: 1, joints: [{ id: 'K1', x: 2, y: 0 }], members: [{ id: 'R1', a: 'A1', b: 'K1', material: 'road' }] };
const piersBought = async (page: Page) => (await level(page)).pierSlots.filter((p) => p.bought).map((p) => p.id);

async function snapshot(page: Page) {
  const e = await editor(page);
  return { design: await designM8(page), cost: await cost(page), canUndo: e.canUndo, canRedo: e.canRedo, selection: e.selection, piers: await piersBought(page), storage: await storage(page) };
}

// ---- Where it is, and when it's disabled ----

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M8-24: Clear is in the Build toolbar after Redo, on a level, in the sandbox and on a custom level', async ({ page }) => {
  const afterRedo = () =>
    page.evaluate(() => {
      const redo = document.querySelector('[data-testid="redo"]');
      const clear = document.querySelector('[data-testid="clear-design"]');
      return !!redo && !!clear && !!(redo.compareDocumentPosition(clear) & Node.DOCUMENT_POSITION_FOLLOWING) && redo.closest('.toolbar') === clear.closest('.toolbar');
    });
  await openApp(page, build.url());
  await startLevel(page, 1);
  await expect(byTestId(page, 'clear-design'), 'a level').toBeVisible();
  expect(await afterRedo(), 'after Redo, in the toolbar').toBe(true);
  await byTestId(page, 'levels-button').click();
  await byTestId(page, 'level-select-back').click();
  await openFreeBuild(page);
  await expect(byTestId(page, 'clear-design'), 'the sandbox').toBeVisible();
  await openLevel(page, build.url(), helpLevel());
  await expect(byTestId(page, 'clear-design'), 'a custom level').toBeVisible();
  expect(await afterRedo()).toBe(true);
});

test('AC-M8-24: Clear is disabled on an empty design, in Test mode, on the result panel, in the replay, and while the hint confirmation is open', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  const clear = byTestId(page, 'clear-design');
  await expect(clear, 'an empty design').toBeDisabled();
  await useDesign(page, SMALL);
  await expect(clear, 'something to clear').toBeEnabled();
  await useDesign(page, starter(1).reference);

  await byTestId(page, 'test-start').click();
  await expect(clear, 'Test mode').toBeDisabled();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expect(clear, 'the result panel').toBeDisabled();
  await openReplay(page);
  await expect(clear, 'the replay').toBeDisabled();
  await byTestId(page, 'replay-build').click();
  await expect(clear).toBeEnabled();

  await revealTo(page, 2);
  await byTestId(page, 'hint-button').click();
  await expect(byTestId(page, 'hint-confirm'), 'fixture check: the hint confirmation').toBeVisible();
  await expect(clear, 'while the hint confirmation is open').toBeDisabled();
  await byTestId(page, 'hint-confirm-cancel').click();
  await expect(clear).toBeEnabled();
});

// ---- It asks first ----

test('AC-M8-24: pressing Clear cancels a placement and asks, with the exact text', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 4, y: 0 }, zoom: 50 }));
  await useDesign(page, SMALL);
  await byTestId(page, 'tool-build').click();
  await clickAt(page, { x: 0, y: -2 });
  expect((await editor(page)).placing, 'fixture check: placing').not.toBeNull();
  await byTestId(page, 'clear-design').click();
  expect((await editor(page)).placing, 'the placement is cancelled').toBeNull();
  await expect(dialog(page)).toBeVisible();
  const role = await dialog(page).evaluate((el) => el.getAttribute('role') ?? (el.tagName === 'DIALOG' ? 'dialog' : null));
  expect(['dialog', 'alertdialog']).toContain(role);
  await expect(dialog(page)).toContainText(TITLE);
  await expect(dialog(page)).toContainText(BODY);
  await expect(byTestId(page, 'clear-confirm-everything')).toHaveText('Clear everything');
  await expect(byTestId(page, 'clear-confirm-cancel')).toHaveText('Cancel');
  await expect(byTestId(page, 'clear-confirm-backdrop')).toBeVisible();
});

test('AC-M8-24: Cancel, Esc and a tap outside close it with nothing changed; Esc doesn’t also clear the selection', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 4, y: 0 }, zoom: 50 }));
  await useDesign(page, { ...SMALL, members: [...SMALL.members] });
  await useDesign(page, starter(1).reference);
  await byTestId(page, 'undo').click(); // an undo history both ways
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1, y: 0 });
  expect((await editor(page)).selection, 'fixture check: R1 selected').toEqual({ kind: 'member', id: 'R1' });
  const before = await snapshot(page);

  for (const how of ['cancel', 'esc', 'outside'] as const) {
    await byTestId(page, 'clear-design').click();
    await expect(dialog(page), how).toBeVisible();
    if (how === 'cancel') await byTestId(page, 'clear-confirm-cancel').click();
    if (how === 'esc') await page.keyboard.press('Escape');
    if (how === 'outside') await page.mouse.click(5, page.viewportSize()!.height - 5);
    await expect(dialog(page), how).toBeHidden();
    expect(await snapshot(page), `${how}: the design, cost, undo history, selection and storage are as they were`).toEqual(before);
  }
});

// ---- Clear ----

test('AC-M8-24: Clear removes the bridge and sells the pier as one undo step; $0, no selection, the message; undo brings it all back, redo clears again', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevelById(page, RIVER_CROSSING);
  await loadSolution(page); // the full guide on, River crossing's reference loaded: origin 'solution', P1 bought
  const before = await designM8(page);
  expect(before.origin).toBe('solution');
  expect(await piersBought(page)).toEqual(['P1']);
  const costBefore = await cost(page);
  await byTestId(page, 'tool-select').click();

  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  await expect(dialog(page)).toBeHidden();
  const after = await designM8(page);
  expect([after.joints, after.members]).toEqual([[], []]);
  expect(after.origin, 'your own again (AC-M8-07)').toBe('player');
  expect(await piersBought(page), 'the pier is sold').toEqual([]);
  expect(await cost(page)).toBe(0);
  await expect(byTestId(page, 'hud-cost')).toContainText('$0');
  expect((await editor(page)).selection).toBeNull();
  await expect(byTestId(page, 'message')).toHaveText(MESSAGE);
  await expect(byTestId(page, 'clear-design'), 'nothing left to clear').toBeDisabled();

  await byTestId(page, 'undo').click();
  expect(await designM8(page), 'one undo: deep-equal, origin included').toEqual(before);
  expect(await piersBought(page)).toEqual(['P1']);
  expect(await cost(page)).toBe(costBefore);
  await byTestId(page, 'redo').click();
  expect(await designM8(page)).toEqual(after);
  expect(await piersBought(page)).toEqual([]);
});

test('AC-M8-24: clearing doesn’t end the visit; the guide stays shown, with nothing matched; a loaded design stops being assisted', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  await showGuide(page, 'full'); // AC-M13-22: loading turns the guide off
  await nextFrame(page);
  expect((await drawnOverlay(page))!.members.every((m) => m.matched), 'fixture check: the loaded solution matches the whole guide').toBe(true);
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  await nextFrame(page);
  expect(await hints(page), 'the same, assisted visit, with the guide shown').toMatchObject({ visitAssisted: true, guide: 'full' });
  const o = await drawnOverlay(page);
  expect(o, 'the guide is still drawn').not.toBeNull();
  expect(o!.members.some((m) => m.matched), 'nothing matched any more').toBe(false);
  expect(o!.joints.some((j) => j.matched)).toBe(false);
  expect((await designM8(page)).origin, 'no longer the loaded solution').toBe('player');
});

test('AC-M8-24: the cleared design is saved as the last design at once, and comes back empty after a reload; on a custom level nothing is saved', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  const saved = JSON.parse((await storage(page))['bridge-game.progress']!);
  expect(saved.levels['first-crossing'].last.members, 'saved at once').toEqual([]);
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevel(page, 1);
  const d = await designM8(page);
  expect([d.joints, d.members]).toEqual([[], []]);

  await openLevel(page, build.url(), helpLevel());
  await useDesign(page, helpLevel().reference);
  const before = await storage(page);
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  expect((await designM8(page)).members).toEqual([]);
  expect(await storage(page), 'a custom level: nothing saved').toEqual(before);
});

// ---- Touch (AC-M8-20) ----

test.describe('AC-M8-20 / AC-M8-24: Clear by touch', () => {
  test.use(IPAD);
  for (const [name, size] of [
    ['landscape', IPAD_LANDSCAPE],
    ['portrait', IPAD_PORTRAIT],
  ] as const) {
    test(`AC-M8-20 / AC-M8-24: iPad ${name}: Clear and both its dialog buttons are at least 44 × 44 px; a tap outside cancels; Clear works by touch`, async ({ page }) => {
      await page.setViewportSize(size);
      await openApp(page, build.url());
      await byTestId(page, 'menu-play').tap();
      await byTestId(page, 'level-tile').first().tap();
      await useDesign(page, starter(1).reference);
      await expectTouchable(page, byTestId(page, 'clear-design'));
      await byTestId(page, 'clear-design').tap();
      await expect(dialog(page)).toBeVisible();
      await expectTouchable(page, page.locator('[data-testid="clear-confirm-everything"], [data-testid="clear-confirm-cancel"]'));

      const box = (await dialog(page).boundingBox())!;
      const outside = box.y + box.height + 30 < size.height ? { x: size.width / 2, y: size.height - 10 } : { x: size.width / 2, y: Math.max(5, box.y - 20) };
      await (await Fingers.on(page)).tap(outside);
      await expect(dialog(page), 'a tap outside cancels').toBeHidden();
      expect((await designM8(page)).members.length).toBeGreaterThan(0);

      await byTestId(page, 'clear-design').tap();
      await byTestId(page, 'clear-confirm-everything').tap();
      expect((await designM8(page)).members).toEqual([]);
      await byTestId(page, 'undo').tap();
      expect((await designM8(page)).members.length).toBeGreaterThan(0);
    });
  }
});

