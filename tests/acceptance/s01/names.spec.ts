import { expect, test, type Page } from '@playwright/test';
import { design, useTestBuild } from '../../support/game';
import { saveKey, STONE, VIADUCT } from '../m22/support/saves';
import {
  action, back, boot, choice, cleared, dialog, form, inBuild, list, menu, nameBox, raw, row, rows,
  saved, seed, snapshot, remix, source, submit, twins,
} from './ui';

const build = useTestBuild();

async function suggestion(page: Page, value: string) {
  await remix(page).click();
  await source(page).click();
  const input = nameBox(page);
  await expect(input).toBeFocused();
  await expect(input).toHaveValue(value);
  expect(await input.evaluate((e: HTMLInputElement) => [e.selectionStart, e.selectionEnd])).toEqual([0, value.length]);
  await expect(dialog(page)).toContainText('First crossing');
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-24: accept the first suggestion and recalculate after creation and cancellation', async ({ page }) => {
  await boot(page, build.url(), seed(), cleared);
  await list(page);
  await suggestion(page, 'Remix 1');
  await submit(page).click();
  await inBuild(page, 's1');
  expect((await saved(page)).name).toBe('Remix 1');
  await menu(page);
  await list(page);
  const before = await snapshot(page);
  await suggestion(page, 'Remix 2');
  await page.keyboard.type('Discard');
  await back(page).click();
  await expect(source(page)).toBeFocused();
  await back(page).click();
  await expect(row(page, 's1')).toBeVisible();
  expect(await snapshot(page)).toEqual(before);
  await suggestion(page, 'Remix 2');
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-24: type over the first exact gap across levels and keep it through a start change and retry', async ({ page }) => {
  const data = seed([{ levelId: STONE, name: 'Remix 1' }, { levelId: VIADUCT, name: 'Remix 3' }, { name: 'remix 2' }]);
  data[saveKey('s4')] = '{"version":2,"name":"Remix 2"}';
  await boot(page, build.url(), data, cleared, 'write');
  await list(page);
  await suggestion(page, 'Remix 2');
  await page.keyboard.type('My choice');
  await choice(page, 'Road').check();
  await expect(nameBox(page)).toHaveValue('My choice');
  await submit(page).click();
  await expect(dialog(page)).toContainText(/blocked|full/i);
  await expect(nameBox(page)).toHaveValue('My choice');
  await page.evaluate(() => { sessionStorage.fault = ''; });
  await submit(page).click();
  await inBuild(page, 's5');
  expect(await saved(page, 's5')).toMatchObject({ name: 'My choice', start: 'road' });
});

const warning = /another level|different level|other level|Stone arch/i;
const duplicate = /already|taken|in use|choose (a )?(different|another)|same name|used/i;
const invalid = /1 to 40|enter a name|too long|blank|at most 40/i;

for (const op of ['Create', 'Rename']) {
  const create = op === 'Create';
  async function edit(page: Page) {
    if (create) await form(page, 'Road', 'Mine');
    else await action(row(page, 's2'), /^rename/i).click();
  }

  async function confirmed(page: Page, id: string, name: string) {
    if (create) {
      await inBuild(page, id);
      const record = await saved(page, id);
      expect(record.start).toBe('road');
      expect(record.design.members.length).toBeGreaterThan(0);
      // Revised 2026-12-24 (the test hook adds each member's computed length; compare the saved fields; the user agreed).
      expect((await design(page)).members).toMatchObject(record.design.members);
      await menu(page);
      await list(page);
    }
    await expect(row(page, id)).toContainText(name);
    expect((await saved(page, id)).name).toBe(name);
  }

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-25: ${op} ignores composition and submits once on held Enter`, async ({ page }) => {
    await boot(page, build.url(), seed(twins), cleared);
    await list(page);
    await edit(page);
    const before = await snapshot(page);
    const input = nameBox(page);
    await input.fill('  New  ');
    await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true });
    expect(await snapshot(page)).toEqual(before);
    await expect(input).toBeFocused();
    await page.evaluate(() => {
      const set = Storage.prototype.setItem;
      sessionStorage.writes = '0';
      Storage.prototype.setItem = function(k, v) {
        if (k.startsWith('bridge-game.sandbox.save.')) sessionStorage.writes = String(+sessionStorage.writes + 1);
        set.call(this, k, v);
      };
    });
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    expect(await page.evaluate(() => Number(sessionStorage.writes))).toBe(1);
    await confirmed(page, create ? 's3' : 's2', 'New');
    await expect(rows(page)).toHaveCount(create ? 3 : 2);
    expect(await raw(page, 's1')).toBe(before[saveKey('s1')]);
    if (create) expect(await raw(page, 's2')).toBe(before[saveKey('s2')]);
  });

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-25: ${op} Enter and button give the same validation and allow correction`, async ({ page }) => {
    await boot(page, build.url(), seed(twins), cleared);
    await list(page);
    const before = await snapshot(page);
    for (const bad of ['  ', ' ' + 'x'.repeat(41) + ' ']) {
      await edit(page);
      const input = nameBox(page);
      await input.fill(bad);
      await submit(page).click();
      await expect(input).toHaveValue(bad);
      if (create) await expect(choice(page, 'Road')).toBeChecked();
      const error = dialog(page).getByText(invalid).last();
      await expect(error).toBeVisible();
      const text = await error.innerText();
      expect(await snapshot(page)).toEqual(before);
      await back(page).click();
      if (create) await back(page).click();
      await edit(page);
      await input.fill(bad);
      await page.keyboard.down('Enter');
      await expect(error).toBeVisible();
      await expect(error).toHaveText(text);
      await expect(input).toHaveValue(bad);
      if (create) await expect(choice(page, 'Road')).toBeChecked();
      expect(await snapshot(page)).toEqual(before);
      // A repeated keydown must not submit even after the input becomes valid.
      await input.fill('Corrected');
      await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');
      await expect(input).toHaveValue('Corrected');
      if (create) await expect(choice(page, 'Road')).toBeChecked();
      expect(await snapshot(page)).toEqual(before);
      if (!bad.trim()) {
        await back(page).click();
        if (create) await back(page).click();
      }
    }
    await nameBox(page).fill('  Corrected ');
    await nameBox(page).press('Enter');
    await confirmed(page, create ? 's3' : 's2', 'Corrected');
  });

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-25: ${op} warns before a different-level match and clears the warning on correction`, async ({ page }) => {
    const data = seed([{ name: 'Away', levelId: STONE }, { name: 'Mine' }]);
    await boot(page, build.url(), data, cleared);
    await list(page);
    await edit(page);
    await nameBox(page).fill(' Away ');
    await expect(dialog(page).getByText(warning).last()).toBeVisible();
    expect(await snapshot(page)).toEqual(data);
    await nameBox(page).fill('away');
    await expect(dialog(page)).not.toContainText(warning);
    await nameBox(page).fill(' Away ');
    await submit(page).click();
    await confirmed(page, create ? 's3' : 's2', 'Away');
    expect(await raw(page, 's1')).toBe(data[saveKey('s1')]);
  });

  for (const method of ['Enter', 'button']) {
    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-S1-25: ${op} by ${method} refuses same-level matches even with a cross-level twin`, async ({ page }) => {
      const data = seed([{ name: 'Local' }, { name: 'Mine' }, { name: 'Both' },
        { name: 'Both', levelId: STONE }, { name: 'Away', levelId: STONE }]);
      await boot(page, build.url(), data, cleared);
      await list(page);
      await edit(page);
      const input = nameBox(page);
      const apply = () => method === 'Enter' ? input.press('Enter') : submit(page).click();
      for (const name of [' Local ', ' Both ']) {
        await input.fill(name);
        await apply();
        await expect(input).toHaveValue(name);
        await expect(dialog(page).getByText(duplicate).last()).toBeVisible();
        await expect(dialog(page)).not.toContainText(warning);
        if (create) await expect(choice(page, 'Road')).toBeChecked();
        expect(await snapshot(page)).toEqual(data);
      }
      await input.fill(' Away ');
      await expect(dialog(page).getByText(warning).last()).toBeVisible();
      await apply();
      await confirmed(page, create ? 's6' : 's2', 'Away');
      for (const id of ['s1', 's3', 's4', 's5']) expect(await raw(page, id)).toBe(data[saveKey(id)]);
    });
  }
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-25: Enter allows a legacy twin to keep its trimmed name', async ({ page }) => {
  const data = seed(twins);
  await boot(page, build.url(), data);
  await list(page);
  await action(row(page, 's2'), /^rename/i).click();
  await nameBox(page).fill(' Twin ');
  await nameBox(page).press('Enter');
  await expect(row(page, 's2')).toBeVisible();
  expect((await saved(page, 's2')).name).toBe('Twin');
  expect(await raw(page, 's1')).toBe(data[saveKey('s1')]);
});
