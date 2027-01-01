// S7a: ask before you leave an edited copy (AC-S7-05). Contract: see ./support.ts.
// Revised 2026-12-27 (from the S7a build: a save holds no `origin` or `length`, which the hook's getDesign adds, so saves are compared
// with the screen through `onScreen`; the user agreed)
import { expect, test, type Page } from '@playwright/test';
import { design as pieces, useTestBuild } from '../../support/game';
import { destroyEdited } from '../../support/hook-s07';
import { screen } from '../../support/loop';
import { openMyBridges, openReadyMade } from '../../support/my-bridges';
import { raw, reload, snapshot } from '../s01/ui';
import { recordWrites } from '../s02/storage';
import {
  addPiece, atDoor, atMenu, click, d, editStarter, enter, form, freeze, nameField, noHistory, onScreen, open, openEdit, openEdited, press,
  question, reopenAsBuilt, sandboxSaves, saveCopy, state, stored, STRONG, toCard,
} from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

const choose = async (p: Page, name: RegExp, readyMade = false) => {
  await press(p, 'bridge');
  // Revised 2027-01-01 (the user agreed)
  if (readyMade) await openReadyMade(p);
  else await openMyBridges(p);
  await d(p, 'shelf').getByRole('button', { name }).click();
  await expect(d(p, 'shelf')).toBeHidden();
};

interface Exit {
  name: string;
  history?: false;
  /** Whether the exit is from Edit. */
  fromEdit?: true;
  go: (p: Page) => Promise<unknown>;
  arrive: (p: Page) => Promise<void>;
}
const EXITS: Exit[] = [
  { name: 'Back', go: (p) => press(p, 'back'), arrive: atDoor },
  { name: 'Escape', go: (p) => p.keyboard.press('Escape'), arrive: atDoor },
  { name: 'the browser’s Back', go: (p) => p.goBack(), arrive: atDoor },
  { name: 'Back without browser history', history: false, go: (p) => press(p, 'back'), arrive: atDoor },
  { name: 'Destroy it’s Menu', go: (p) => press(p, 'menu'), arrive: atMenu },
  { name: 'the toolbar’s Menu in Edit', fromEdit: true, go: (p) => p.getByTestId('levels-button').click(), arrive: atMenu },
];

for (const exit of EXITS) {
  test(`AC-S7-05: ${exit.name} asks, Stay keeps your edits, and Leave goes where you were going`, async ({ page }) => {
    if (exit.history === false) await noHistory(page);
    await openEdited(page, build.url());
    if (exit.fromEdit) await openEdit(page);
    await exit.go(page);
    await expect(question(page)).toBeVisible();
    await press(page, 'leave-stay');
    await expect(question(page)).toBeHidden();
    expect(await screen(page)).toBe(exit.fromEdit ? 'build' : 'destroy');
    expect((await pieces(page)).members).toHaveLength(25);
    // Asking again works the same way.
    await exit.go(page);
    await expect(question(page)).toBeVisible();
    await press(page, 'leave-go');
    await exit.arrive(page);
    await expect(question(page)).toBeHidden();
    // The edits are gone.
    if (exit.arrive === atMenu) await page.getByTestId('menu-sandbox').click();
    await reopenAsBuilt(page);
  });
}

test('AC-S7-05: Back in Edit’s bar returns to Destroy it without asking, and Back from there asks', async ({ page }) => {
  await openEdited(page, build.url());
  await openEdit(page);
  await press(page, 'back');
  await expect(d(page, 'dock')).toBeVisible();
  await expect(question(page)).toBeHidden();
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
});

test('AC-S7-05: the question has its words and three buttons, and keys underneath do nothing', async ({ page }) => {
  await openEdited(page, build.url());
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
  await expect(question(page)).toHaveRole('alertdialog');
  await expect(question(page)).toHaveAccessibleName('Leave your changes?');
  await expect(question(page).getByRole('button')).toHaveText(['Stay', 'Leave', 'Save a copy']);
  // A line under the heading (its wording is checked in play-test).
  expect((await question(page).innerText()).replace(/Leave your changes\?|Stay|Leave|Save a copy/g, '').trim().length).toBeGreaterThan(10);
  const before = await state(page);
  for (const key of ['t', 'b', 'v', 'Delete', 'Control+z']) await page.keyboard.press(key);
  await page.clock.runFor(1000);
  expect(await state(page)).toEqual(before);
  expect(await screen(page)).toBe('destroy');
  await expect(question(page)).toBeVisible();
  // Modal: what's underneath can't be pressed.
  expect(await d(page, 'shake').evaluate((b) => {
    const r = b.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b;
  })).toBe(false);
});

for (const [how, close] of [
  ['Stay', (p: Page) => press(p, 'leave-stay')],
  ['Escape', (p: Page) => p.keyboard.press('Escape')],
  ['the browser’s Back', (p: Page) => p.goBack()],
] as const) {
  test(`AC-S7-05: ${how} closes the question, changes nothing, and it can be asked again`, async ({ page }) => {
    await openEdited(page, build.url());
    await press(page, 'strong');
    const before = await state(page);
    const writes = await snapshot(page);
    await page.goBack();
    await expect(question(page)).toBeVisible();
    await close(page);
    await expect(question(page)).toBeHidden();
    expect(await screen(page)).toBe('destroy');
    expect(await state(page)).toEqual(before);
    expect(await snapshot(page)).toEqual(writes);
    // The entry is put back: the browser's Back asks again.
    await page.goBack();
    await expect(question(page)).toBeVisible();
  });
}

test('AC-S7-05: an unchanged starter, whatever its vehicle, strength, Traffic or damage, leaves without asking', async ({ page }) => {
  await open(page, build.url());
  await openEdit(page);
  await page.getByTestId('vehicle-picker').selectOption('truck');
  await press(page, 'done-edit');
  await press(page, 'extreme');
  await press(page, 'traffic');
  await press(page, 'traffic');
  await freeze(page);
  await toCard(page);
  expect((await state(page))!.tally.broken, 'fixture check: it was shaken until it broke').toBeGreaterThan(0);
  await press(page, 'restore');
  await press(page, 'back');
  await atDoor(page);
  await expect(question(page)).toBeHidden();
  // The question does exist: an edit brings it.
  await enter(page).click();
  await editStarter(page);
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
});

test('AC-S7-05: undoing every edit leaves without asking', async ({ page }) => {
  await open(page, build.url());
  await openEdit(page);
  await addPiece(page);
  await page.getByTestId('undo').click();
  expect((await pieces(page)).members).toHaveLength(24);
  await press(page, 'done-edit');
  await press(page, 'back');
  await atDoor(page);
  await enter(page).click();
  await editStarter(page);
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
});

test('AC-S7-05: a saved copy leaves without asking, and editing the starter again asks', async ({ page }) => {
  await openEdited(page, build.url());
  await saveCopy(page);
  await press(page, 'back');
  await atDoor(page);
  await expect(question(page)).toBeHidden();
  await enter(page).click();
  await editStarter(page);
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
});

test('AC-S7-05: moving about inside Destroy it never asks', async ({ page }) => {
  await open(page, build.url(), sandboxSaves([{ name: 'Mine', design: STRONG }]));
  await freeze(page);
  await editStarter(page);
  const quiet = async (step_: string) => {
    await expect(question(page), step_).toBeHidden();
    expect(await screen(page), step_).toBe('destroy');
  };
  await openEdit(page);
  await press(page, 'done-edit');
  await quiet('Edit and Back to Destroy it');
  await press(page, 'bridge');
  await press(page, 'back');
  await quiet('the shelf, closed');
  await toCard(page);
  await press(page, 'why');
  await quiet('Why');
  await press(page, 'back');
  await page.clock.runFor(550);
  await press(page, 'watch');
  await page.clock.runFor(900);
  await press(page, 'skip');
  await quiet('the replay');
  await page.clock.runFor(550);
  await press(page, 'restore');
  await choose(page, /Mine/);
  await quiet('choosing your bridge');
  // Your bridge holds at Extreme, so its card offers the starter.
  await press(page, 'extreme');
  await toCard(page);
  expect((await state(page))?.ending, 'fixture check: your bridge holds at Extreme').toBe('held-extreme');
  await press(page, 'change');
  await expect(d(page, 'shelf')).toBeVisible();
  await quiet('Change bridge');
  await press(page, 'back');
  await press(page, 'starter-again');
  await quiet('Now try to smash the starter bridge');
  expect((await state(page))?.tally.pieces, 'your edits are still there').toBe(25);
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
});

test('AC-S7-05: the hook’s edited is true only while the starter’s changes are unsaved, on show or held', async ({ page }) => {
  await open(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
  expect(await destroyEdited(page)).toBe(false);
  await editStarter(page);
  expect(await destroyEdited(page)).toBe(true);
  await choose(page, /Mine/);
  expect(await destroyEdited(page), 'held').toBe(true);
  await choose(page, /^Starter bridge$/, true); // Revised 2027-01-01 (the user agreed)
  await saveCopy(page);
  expect(await destroyEdited(page), 'saved').toBe(false);
});

test('AC-S7-05: it asks from your bridge while the starter’s edits are held, and Leave loses them', async ({ page }) => {
  await openEdited(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
  await choose(page, /Mine/);
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
  await press(page, 'leave-go');
  await atDoor(page);
  await reopenAsBuilt(page);
});

for (const [from, go, arrive] of [
  ['Back', (p: Page) => press(p, 'back'), atDoor],
  ['Menu', (p: Page) => press(p, 'menu'), atMenu],
] as const) {
  test(`AC-S7-05: Save a copy from the question after ${from} saves your edits, then goes where you were going`, async ({ page }) => {
    await openEdited(page, build.url());
    const edited = await onScreen(page);
    await go(page);
    await click(d(page, 'leave-save'));
    await expect(form(page)).toBeVisible();
    await expect(nameField(page)).toHaveValue('Starter bridge copy 1');
    await press(page, 'copy-save');
    await arrive(page);
    await expect(form(page)).toBeHidden();
    await expect(question(page)).toBeHidden();
    expect(await stored(page)).toMatchObject([{ name: 'Starter bridge copy 1', start: 'copy', design: edited }]);
  });
}

test('AC-S7-05: Cancel returns to the question, and a refused save never leaves', async ({ page }) => {
  await openEdited(page, build.url());
  await press(page, 'back');
  await click(d(page, 'leave-save'));
  await press(page, 'copy-cancel');
  await expect(form(page)).toBeHidden();
  await expect(question(page)).toBeVisible();
  await page.evaluate(() => { sessionStorage.fault = 'write'; });
  await click(d(page, 'leave-save'));
  await press(page, 'copy-save');
  await expect(d(page, 'copy-error')).toContainText('Storage is blocked or full.');
  await expect(form(page)).toBeVisible();
  expect(await screen(page)).toBe('destroy');
  await press(page, 'copy-cancel');
  await expect(question(page)).toBeVisible();
  expect(await stored(page)).toEqual([]);
  expect((await state(page))?.tally.pieces).toBe(25);
});

test('AC-S7-05: from your bridge, Save a copy saves the held starter with the car and leaves your bridge byte for byte', async ({ page }) => {
  await open(page, build.url(), sandboxSaves([{ name: 'Mine', vehicle: 'truck' }]));
  await openEdit(page);
  await addPiece(page);
  await page.getByTestId('vehicle-picker').selectOption('heavy-truck');
  const held = await onScreen(page);
  await press(page, 'done-edit');
  await choose(page, /Mine/);
  const before = await raw(page, 's1');
  const writes = await recordWrites(page);
  await press(page, 'menu');
  await click(d(page, 'leave-save'));
  await press(page, 'copy-save');
  await atMenu(page);
  expect(await raw(page, 's1')).toBe(before);
  expect(await writes()).not.toContain('bridge-game.sandbox.save.s1');
  const [mine, copy] = await stored(page);
  expect(copy).toMatchObject({ name: 'Starter bridge copy 1', start: 'copy', design: held, rules: { vehicle: 'car' } });
  expect(copy.design).not.toEqual(mine.design);
});

test('AC-S7-05: reload doesn’t ask, and only the starter’s edits are lost', async ({ page }) => {
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.type());
    void dialog.accept();
  });
  await openEdited(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
  // The question does exist on the other ways out.
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
  await press(page, 'leave-stay');
  const before = await snapshot(page);
  await reload(page);
  expect(dialogs).toEqual([]);
  await expect(page.getByTestId('destroy-leave')).toBeHidden();
  expect(await snapshot(page)).toEqual(before);
  await page.getByTestId('menu-sandbox').click();
  await reopenAsBuilt(page);
});

test('AC-S7-05: ten rounds of edit, Back, Stay, Back, Leave leave no stale layer, entry or timer', async ({ page }) => {
  await open(page, build.url());
  for (let i = 0; i < 10; i++) {
    if (i) await enter(page).click();
    await editStarter(page);
    await page.goBack();
    await expect(question(page), `round ${i + 1}`).toBeVisible();
    await press(page, 'leave-stay');
    await page.goBack();
    await expect(question(page), `round ${i + 1}, asked again`).toBeVisible();
    await press(page, 'leave-go');
    await atDoor(page);
    await page.clock.fastForward(12_000);
    expect(await state(page)).toBeNull();
    await expect(page.getByTestId('destroy-leave')).toBeHidden();
  }
  // Nothing left behind: one press leaves the Sandbox screen for the menu.
  await page.goBack();
  await expect(page.getByTestId('main-menu')).toBeVisible();
});
