// S7a: Save a copy of the starter (AC-S7-03). Contract: see ./support.ts.
//   After Save: destroy-bridge shows the new name, the top bar's tag reads "Saves as you edit", destroy-save-copy goes, and the
//   status strip says it was saved (words checked in play-test).
// Revised 2026-12-27 (from the S7a build: a save holds no `origin` or `length`, which the hook's getDesign adds, so saves are compared
// with the screen through `onScreen`; the user agreed)
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnVehicles } from '../../support/hook-m14b';
import { screen } from '../../support/loop';
import { openMyBridges, openReadyMade } from '../../support/my-bridges';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { action, list, openRow, reload, row, snapshot } from '../s01/ui';
import { recordWrites } from '../s02/storage';
import { onScreen,
  addPiece, atDoor, click, d, editStarter, enter, form, freeze, nameField, open, openEdit, openEdited, openForm, press,
  question, sandboxSaves, saveCopy, saveCopyButton, state, step, stored, toCard,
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
const vehiclePicker = (p: Page) => p.getByTestId('vehicle-picker');
const camera = (p: Page) => p.evaluate(() => window.__bridgeTest!.getCamera() as unknown as Record<string, number>);
const HEAVY = 'heavy-truck';

test('AC-S7-03: Save a copy sits in the top bar beside “Temporary copy” for the starter only', async ({ page }) => {
  await open(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
  const button = saveCopyButton(page);
  await expect(button).toHaveText('Save a copy');
  await expect(d(page, 'top')).toContainText('Temporary copy');
  await expect(d(page, 'top').getByTestId('destroy-save-copy')).toBeVisible();
  await choose(page, /Mine/);
  await expect(button).toBeHidden();
  await choose(page, /^Starter bridge$/, true); // Revised 2027-01-01 (the user agreed)
  await expect(button).toBeVisible();
});

test('AC-S7-03: Save a copy shows while ready, shaking, in the replay, on the card and in Why', async ({ page }) => {
  await open(page, build.url());
  await freeze(page);
  const shown = (when: string) => expect(saveCopyButton(page), when).toBeVisible();
  await shown('ready');
  await press(page, 'shake');
  await step(page, 100);
  await shown('shaking');
  await step(page, 500);
  await expect(d(page, 'skip')).toBeVisible();
  await shown('the replay');
  await page.clock.runFor(900);
  await press(page, 'skip');
  await shown('the card');
  await page.clock.runFor(550);
  await press(page, 'why');
  await shown('Why');
});

test('AC-S7-03: in Edit, Save a copy sits in Edit’s bar beside Back to Destroy it', async ({ page }) => {
  await open(page, build.url());
  await openEdit(page);
  const [done, save] = [d(page, 'done-edit'), saveCopyButton(page)];
  await expect(save).toBeVisible();
  expect(await save.evaluate((b) => b.parentElement?.querySelector('[data-testid=destroy-done-edit]') !== null)).toBe(true);
  await expect(done).toBeVisible();
});

test('AC-S7-03: the form is headed “Save a copy”, with a line and the ready name selected', async ({ page }) => {
  await open(page, build.url(), sandboxSaves([{ name: 'Starter bridge copy 1' }]));
  await openForm(page);
  await expect(form(page).getByRole('heading', { name: 'Save a copy' })).toBeVisible();
  const field = nameField(page);
  await expect(field).toHaveAccessibleName(/name/i);
  await expect(field).toHaveValue('Starter bridge copy 2');
  expect(await field.evaluate((i: HTMLInputElement) => i.value.slice(i.selectionStart!, i.selectionEnd!))).toBe('Starter bridge copy 2');
  await expect(d(page, 'copy-cancel')).toHaveText('Cancel');
  await expect(d(page, 'copy-save')).toHaveText('Save');
  // A line under the heading (its words are checked in play-test).
  expect((await form(page).innerText()).replace(/Save a copy|Name|Cancel|Save/g, '').trim().length).toBeGreaterThan(10);
});

for (const how of ['Cancel', 'Escape']) {
  test(`AC-S7-03: ${how} closes the form with nothing written and focus back on Save a copy`, async ({ page }) => {
    await openEdited(page, build.url());
    const before = await snapshot(page);
    const writes = await recordWrites(page);
    await openForm(page);
    if (how === 'Cancel') await press(page, 'copy-cancel');
    else await page.keyboard.press('Escape');
    await expect(form(page)).toBeHidden();
    await expect(saveCopyButton(page)).toBeFocused();
    expect(await writes()).toEqual([]);
    expect(await snapshot(page)).toEqual(before);
    expect(await screen(page)).toBe('destroy');
  });
}

test('AC-S7-03: Enter in the name field saves, under the name typed', async ({ page }) => {
  await openEdited(page, build.url());
  await openForm(page);
  await nameField(page).fill('  My arch  ');
  await page.keyboard.press('Enter');
  await expect(form(page)).toBeHidden();
  expect(await stored(page)).toMatchObject([{ name: 'My arch', start: 'copy' }]);
  await expect(d(page, 'bridge')).toContainText('My arch');
});

test('AC-S7-03: Save changes the bar in place, says so once, and reloads nothing', async ({ page }) => {
  await openEdited(page, build.url());
  await page.evaluate(() => {
    (window as unknown as { marker: boolean }).marker = true;
    const log: string[] = [];
    new MutationObserver((records) => {
      const changed = new Set<Element>();
      for (const r of records) {
        const node = r.target instanceof Element ? r.target : r.target.parentElement;
        const region = node?.closest('[role=status],[aria-live=polite],[aria-live=assertive]');
        if (region) changed.add(region);
      }
      for (const e of changed) if (e.getClientRects().length) log.push(e.textContent ?? '');
      sessionStorage.announcements = JSON.stringify(log);
    }).observe(document.body, { subtree: true, characterData: true, childList: true });
  });
  await saveCopy(page);
  await expect(d(page, 'bridge')).toContainText('Starter bridge copy 1');
  await expect(d(page, 'top')).toContainText('Saves as you edit');
  await expect(d(page, 'top')).not.toContainText('Temporary copy');
  await expect(saveCopyButton(page)).toBeHidden();
  await expect(d(page, 'status')).toContainText(/saved/i);
  await page.clock.runFor(2000);
  const log: string[] = await page.evaluate(() => JSON.parse(sessionStorage.announcements ?? '[]'));
  expect(log.filter((s) => /saved/i.test(s))).toHaveLength(1);
  expect(await page.evaluate(() => (window as unknown as { marker?: boolean }).marker)).toBe(true);
});

test('AC-S7-03: saving from the end card keeps the card, the run, the strength, Traffic and the camera', async ({ page }) => {
  await open(page, build.url());
  await freeze(page);
  await press(page, 'extreme');
  await press(page, 'traffic');
  await toCard(page);
  const { history: _history, bridge: _bridge, ...run } = (await state(page)) as unknown as Record<string, unknown>;
  const heading = await d(page, 'card').getByRole('heading').innerText();
  const view = await camera(page);
  await saveCopy(page);
  await expect(d(page, 'card')).toBeVisible();
  await expect(d(page, 'card').getByRole('heading')).toHaveText(heading);
  const { history: _h, bridge, edited: _e, ...after } = (await state(page)) as unknown as Record<string, unknown>;
  const { edited: _f, ...before } = run;
  expect(after).toEqual(before);
  expect(bridge).toMatchObject({ kind: 'save' });
  const now = await camera(page);
  for (const [k, v] of Object.entries(view)) if (typeof v === 'number') expect(now[k], k).toBeCloseTo(v, 6);
});

test('AC-S7-03: saving from Edit stays in Edit with the camera, and saves the whole bridge and the vehicle chosen', async ({ page }) => {
  await openEdited(page, build.url());
  await freeze(page);
  await press(page, 'extreme');
  await toCard(page);
  expect((await state(page))?.tally.broken, 'fixture check: it has damage').toBeGreaterThan(0);
  await press(page, 'restore');
  await openEdit(page);
  await vehiclePicker(page).selectOption(HEAVY);
  const whole = await onScreen(page);
  const view = await camera(page);
  await saveCopy(page);
  expect(await screen(page)).toBe('build');
  await expect(d(page, 'done-edit')).toBeVisible();
  const now = await camera(page);
  for (const [k, v] of Object.entries(view)) if (typeof v === 'number') expect(now[k], k).toBeCloseTo(v, 6);
  expect(await stored(page)).toMatchObject([{ design: whole, start: 'copy', rules: { vehicle: HEAVY } }]);
});

test('AC-S7-03: a shake after saving writes nothing, and a later edit saves to that one save', async ({ page }) => {
  await openEdited(page, build.url());
  await saveCopy(page);
  const saved = await snapshot(page);
  await freeze(page);
  await press(page, 'extreme');
  await toCard(page);
  expect((await state(page))?.tally.broken, 'fixture check: it was damaged').toBeGreaterThan(0);
  expect(await snapshot(page)).toEqual(saved);
  await press(page, 'restore');
  await openEdit(page);
  await addPiece(page, { x: 10, y: 0 }, { x: 11, y: -1 });
  const after = await stored(page);
  expect(after).toHaveLength(1);
  expect(after[0].design.members).toHaveLength(26);
});

test('AC-S7-03: the copy is first in Your bridges with its picture and “Sandbox”, and on the shelf', async ({ page }) => {
  await openEdited(page, build.url(), sandboxSaves([{ name: 'Older' }]));
  await saveCopy(page, 'My copy');
  await press(page, 'bridge');
  await openMyBridges(page); // Revised 2027-01-01 (M37; the user agreed)
  await expect(d(page, 'shelf').getByRole('button', { name: /My copy/ })).toBeVisible();
  await press(page, 'back');
  await press(page, 'back');
  await atDoor(page);
  await expect(question(page)).toBeHidden();
  const mine = row(page, 's2');
  await expect(mine).toContainText('My copy');
  // Revised 2026-12-29 (the user renamed the first site "Ravine").
  await expect(mine).toContainText('Ravine');
  await expect(mine.getByTestId('sandbox-row-picture')).toHaveCount(1);
  expect(await page.getByRole('group', { name: /\bs\d+\b/ }).evaluateAll((rows) => rows.map((r) => r.getAttribute('data-save-id')))).toEqual(['s2', 's1']);
  const carry = page.getByTestId('sandbox-carry-on');
  await expect(carry).toContainText('Carry on testing'); // M34 revision
  await expect(carry).toContainText('My copy');
});

test('AC-S7-03: the copy opens in Build and in Destroy it with the same pieces and vehicle, after a reload and a later edit', async ({ page }) => {
  await openEdited(page, build.url());
  await openEdit(page);
  await vehiclePicker(page).selectOption(HEAVY);
  await saveCopy(page);
  // A later edit keeps the vehicle.
  await addPiece(page, { x: 10, y: 0 }, { x: 11, y: -1 });
  const pieces = await onScreen(page);
  expect((await stored(page))[0]).toMatchObject({ design: pieces, rules: { vehicle: HEAVY } });
  await reload(page);
  await list(page);
  await openRow(page, 's1');
  expect(await onScreen(page)).toEqual(pieces);
  await expect(vehiclePicker(page)).toHaveValue(HEAVY);
  await click(page.getByTestId('levels-button'));
  await list(page);
  await enter(page).click();
  await choose(page, /Starter bridge copy 1/);
  expect(await onScreen(page)).toEqual(pieces);
  expect((await drawnVehicles(page))[0].type).toBe(HEAVY);
});

test('AC-S7-03: the starter itself opens as built from the shelf, the door and the row', async ({ page }) => {
  await openEdited(page, build.url());
  await saveCopy(page);
  await choose(page, /^Starter bridge$/, true); // Revised 2027-01-01 (the user agreed)
  expect((await state(page))?.tally.pieces).toBe(24);
  await press(page, 'back');
  await atDoor(page);
  await enter(page).click();
  expect((await state(page))?.tally.pieces).toBe(24);
  await press(page, 'back');
  await click(page.getByTestId('sandbox-starter'));
  expect((await state(page))?.tally.pieces).toBe(24);
  expect((await stored(page))[0].design.members).toHaveLength(25);
});

test('AC-S7-03: edits held behind your bridge don’t come back once saved, and Back doesn’t ask', async ({ page }) => {
  await openEdited(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
  await choose(page, /Mine/);
  await choose(page, /^Starter bridge$/, true); // Revised 2027-01-01 (the user agreed)
  expect((await state(page))?.tally.pieces, 'fixture check: your edits are back').toBe(25);
  await saveCopy(page);
  await choose(page, /^Starter bridge$/, true); // Revised 2027-01-01 (the user agreed)
  expect((await state(page))?.tally.pieces).toBe(24);
  await press(page, 'back');
  await atDoor(page);
  await expect(question(page)).toBeHidden();
});

test('AC-S7-03: Undo after saving steps back past the save, and the reopened save matches the screen', async ({ page }) => {
  await open(page, build.url());
  await openEdit(page);
  await addPiece(page);
  await saveCopy(page);
  await page.getByTestId('undo').click();
  const pieces = await onScreen(page);
  expect(pieces.members).toHaveLength(24);
  expect((await stored(page))[0].design).toMatchObject(pieces);
  await reload(page);
  await list(page);
  await openRow(page, 's1');
  expect(await onScreen(page)).toEqual(pieces);
});

test('AC-S7-03: the starter row says you can save a copy, and Open a copy still opens Destroy it', async ({ page }) => {
  await open(page, build.url());
  await press(page, 'back');
  const item = page.getByRole('group', { name: /^Starter bridge/ });
  await expect(item).toContainText(/save a copy/i);
  await expect(item).not.toContainText(/changes aren.t kept/i);
  await action(item, /^try in survive$/i).click(); // M34 revision
  await expect.poll(() => screen(page)).toBe('destroy');
});

test('AC-S7-03: saving, refusing, cancelling and leaving write nothing outside the sandbox', async ({ page }) => {
  await open(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
  const writes = await recordWrites(page);
  const progress = await page.evaluate((k) => localStorage.getItem(k), PROGRESS_KEY);
  expect(progress, 'fixture check: there is campaign progress').not.toBeNull();
  await editStarter(page);
  await openForm(page);
  await press(page, 'copy-cancel');
  await page.evaluate(() => { sessionStorage.fault = 'write'; });
  await openForm(page);
  await press(page, 'copy-save');
  await expect(d(page, 'copy-error')).toBeVisible();
  await press(page, 'copy-cancel');
  await page.evaluate(() => { sessionStorage.fault = ''; });
  await saveCopy(page);
  await press(page, 'back');
  await atDoor(page);
  const log = await writes();
  expect(log, 'fixture check: the copy was written').toContain('bridge-game.sandbox.save.s2');
  expect(log.filter((k) => !k.startsWith('bridge-game.sandbox.') && k !== 'bridge-game.forces')).toEqual([]);
  expect(await page.evaluate((k) => localStorage.getItem(k), PROGRESS_KEY)).toBe(progress);
});
