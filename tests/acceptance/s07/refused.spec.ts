// S7a: when the copy can't be saved (AC-S7-04). Contract: see ./support.ts.
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { INDEX, snapshot } from '../s01/ui';
import {
  click, d, form, nameField, open, openEdited, openForm, press, question, sandboxSaves, saveCopyButton, state, stored,
} from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

/** You're still in Destroy it with your edits, and leaving still asks. */
async function guarded(page: Page) {
  expect(await screen(page)).toBe('destroy');
  expect((await state(page))?.tally.pieces).toBe(25);
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
}

test('AC-S7-04: a refused write keeps the form and says why, and Try again works once storage allows', async ({ page }) => {
  await openEdited(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
  const before = await snapshot(page);
  await openForm(page);
  await page.evaluate(() => { sessionStorage.fault = 'write'; });
  await press(page, 'copy-save');
  const error = d(page, 'copy-error');
  await expect(error).toContainText('Storage is blocked or full.');
  expect(await error.evaluate((e) => !!e.closest('[role=alert],[role=status],[aria-live]'))).toBe(true);
  await expect(form(page)).toBeVisible();
  await expect(d(page, 'copy-save')).toHaveText(/try again/i);
  expect(await snapshot(page)).toEqual(before);
  await page.evaluate(() => { sessionStorage.fault = ''; });
  await press(page, 'copy-save');
  await expect(form(page)).toBeHidden();
  expect((await stored(page)).map((s) => s.name)).toEqual(['Mine', 'Starter bridge copy 1']);
});

for (const [what, name, message] of [
  ['a blank name', '   ', 'Choose a name of 1 to 40 characters.'],
  ['a 41 character name', 'a'.repeat(41), 'Choose a name of 1 to 40 characters.'],
  ['a name a starter copy already has', 'Mine', 'This level already has a remix with that name.'],
] as const) {
  test(`AC-S7-04: ${what} is refused in the form with S1’s words, and the text is kept`, async ({ page }) => {
    await openEdited(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
    const before = await snapshot(page);
    await openForm(page);
    await nameField(page).fill(name);
    await press(page, 'copy-save');
    await expect(d(page, 'copy-error')).toContainText(message);
    await expect(nameField(page)).toHaveValue(name);
    expect(await snapshot(page)).toEqual(before);
    await press(page, 'copy-cancel');
    await guarded(page);
  });
}

for (const mode of ['read-only', 'no storage'] as const) {
  test(`AC-S7-04: with ${mode} Save a copy is shown disabled with its reason on focus`, async ({ page }) => {
    const data = mode === 'read-only' ? { ...sandboxSaves([{ name: 'Mine' }]), [INDEX]: '{"version":2}' } : sandboxSaves([]);
    await open(page, build.url(), data);
    if (mode === 'no storage') {
      // Storage starts refusing, then Destroy it opens again.
      await press(page, 'back');
      await page.evaluate(() => { sessionStorage.fault = 'unavailable'; });
      await page.getByTestId('sandbox-starter').click(); // Revised 2026-12-29 (M27 slice B)
    }
    const button = saveCopyButton(page);
    await expect(button).toBeVisible();
    await expect(button).toBeDisabled();
    const words = mode === 'read-only' ? 'A newer version made this list. It is read-only.' : /Storage is blocked or full\.|can’t be used here|can't be used here/;
    await expect(button).toHaveAccessibleDescription(words);
    await button.focus();
    await expect(button).toBeFocused();
    await expect(page.getByText(words).filter({ visible: true }).first()).toBeVisible();
    await button.click({ force: true });
    await expect(form(page)).toBeHidden();
    expect((await state(page))?.phase).toBe('ready');
  });
}

test('AC-S7-04: with 100 bridges the form is replaced by a message and OK, and nothing is removed', async ({ page }) => {
  const full = sandboxSaves(Array.from({ length: 100 }, (_, i) => ({ name: `Bridge ${i + 1}` })));
  await openEdited(page, build.url(), full);
  const before = await snapshot(page);
  await click(saveCopyButton(page));
  await expect(form(page)).toBeVisible();
  await expect(form(page)).toContainText(/100 saved bridges/);
  await expect(form(page)).toContainText(/delete one/i);
  await expect(nameField(page)).toBeHidden();
  await expect(form(page).getByRole('button')).toHaveText(['OK']);
  await form(page).getByRole('button', { name: 'OK' }).click();
  await expect(form(page)).toBeHidden();
  expect(await snapshot(page)).toEqual(before);
  await guarded(page);
});

test('AC-S7-04: a 100-bridge library still guards your edits when you leave and ask to save', async ({ page }) => {
  const full = sandboxSaves(Array.from({ length: 100 }, (_, i) => ({ name: `Bridge ${i + 1}` })));
  await openEdited(page, build.url(), full);
  await press(page, 'back');
  await click(d(page, 'leave-save'));
  await expect(form(page)).toContainText(/100 saved bridges/);
  await form(page).getByRole('button', { name: 'OK' }).click();
  await expect(question(page)).toBeVisible();
  expect(await screen(page)).toBe('destroy');
});
