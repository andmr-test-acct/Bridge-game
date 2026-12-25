import { expect, test, type Page } from '@playwright/test';
import { trackProblems } from '../../support/browser';
import { byTestId, design, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { FIRST, reference, saveKey } from '../m22/support/saves';
import { action, back, boot, choice, cleared, confirmDelete, dialog, emptyList, form, INDEX, inBuild, list, menu, nameBox, openHook, openRow, raw, reload, row, rows, saved, seed, snapshot, remix, submit, twins } from './ui';

const build = useTestBuild();
test.describe.configure({ timeout: 20_000 });
const vehicle = (page: Page) => byTestId(page, 'vehicle-picker');
const del = (page: Page, id: string) => action(row(page, id), /^delete/i);

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed): the two "Twin" remixes are made through the panel on two
// levels, as the rule allows (AC-S1-25 checks the warning). Old same-level twins are covered where other tests seed them.
// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-17: automatic saving keeps two identical names separate through switching and reload', async ({ page }) => {
  await boot(page, build.url(), seed(), cleared);
  for (const [id, level] of [['s1', 'First crossing'], ['s2', 'Soft ground']] as const) {
    await list(page);
    await form(page, 'Empty', 'Twin', level);
    await expect(dialog(page)).toContainText(/auto.?sav|sav.*automat|automat.*sav/i);
    await submit(page).click();
    await inBuild(page, id);
    await menu(page);
  }
  await list(page);
  for (const id of ['s1', 's2']) {
    await expect(row(page, id)).toHaveAccessibleName(/Twin/);
    await expect(row(page, id)).toContainText('Twin');
    await expect(row(page, id)).toHaveAccessibleName(new RegExp('\\b' + id + '\\b'));
  }
  const other = await raw(page, 's2');
  await openRow(page, 's2');
  const otherVehicle = await vehicle(page).inputValue();
  await menu(page);
  await list(page);
  await openRow(page, 's1');
  await byTestId(page, 'lay-road').click();
  const edited = await design(page);
  expect(edited.members.length).toBeGreaterThan(0);
  await vehicle(page).selectOption('truck');
  await menu(page);
  for (const id of ['s2', 's1', 's2']) {
    if (id === 's1') await reload(page);
    await list(page);
    await openRow(page, id);
    if (id === 's1') expect(await design(page)).toEqual(edited);
    else expect((await design(page)).members).toEqual([]);
    await expect(vehicle(page)).toHaveValue(id === 's1' ? 'truck' : otherVehicle);
    await menu(page);
  }
  expect(await raw(page, 's2')).toBe(other);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-17: an existing bridge still opens without a qualifying star', async ({ page }) => {
  const original = reference(FIRST);
  await boot(page, build.url(), seed([{ design: original }]));
  await list(page);
  await openRow(page, 's1');
  expect(await design(page)).toMatchObject({ joints: original.joints, members: original.members });
});

test('AC-S1-17: Back to a deleted bridge explains the failure and leaves the menu usable', async ({ page }) => {
  const problems = trackProblems(page);
  await boot(page, build.url(), seed([{}]));
  await openHook(page, 's1');
  await inBuild(page, 's1');
  await menu(page);
  await page.evaluate(k => localStorage.removeItem(k), saveKey('s1'));
  await page.goBack();
  await expect(page.getByText(/Save not found\./)).toBeVisible();
  expect(await screen(page)).toBe('menu');
  await byTestId(page, 'menu-play').click();
  expect(await screen(page)).toBe('levels');
  expect(problems.pageErrors).toEqual([]);
});

for (const name of ['X', '<b>' + 'i'.repeat(33) + '</b>']) {
  // Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-18: cancel, correct and rename the last open twin to ${name.length} characters`, async ({ page }) => {
    await boot(page, build.url(), seed(twins));
    await openHook(page, 's2');
    await inBuild(page, 's2');
    await byTestId(page, 'lay-road').click();
    await vehicle(page).selectOption('truck');
    const before = await snapshot(page);
    const bridge = await design(page);
    await menu(page);
    await list(page);
    const rename = action(row(page, 's2'), /^rename/i);
    await rename.click();
    await expect(nameBox(page)).toHaveValue('Twin');
    await nameBox(page).fill('Discard');
    await back(page).click();
    expect(await snapshot(page)).toEqual(before);
    await rename.click();
    for (const bad of [' ', 'a'.repeat(41)]) {
      await nameBox(page).fill(bad);
      if (await submit(page).isEnabled()) await submit(page).click();
      await expect(nameBox(page)).toHaveValue(bad);
      await expect(dialog(page)).toContainText(/1 to 40|enter a name|blank|too long|at most 40/i);
      expect(await snapshot(page)).toEqual(before);
    }
    await nameBox(page).fill(' ' + name + ' ');
    await submit(page).click();
    await expect(row(page, 's2')).toContainText(name);
    await expect(row(page, 's1')).toContainText('Twin');
    expect(await raw(page, 's1')).toBe(before[saveKey('s1')]);
    expect(await saved(page, 's2')).toMatchObject({ name, id: 's2', rules: { vehicle: 'truck' } });
    await openRow(page, 's2');
    await expect(byTestId(page, 'level-title')).toHaveText(name);
    await expect(vehicle(page)).toHaveValue('truck');
    expect(await design(page)).toEqual(bridge);
  });
}

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-18: delete by ID, cancel first, reload and remove the last twin', async ({ page }) => {
  await boot(page, build.url(), seed(twins));
  await list(page);
  const before = await snapshot(page);
  await del(page, 's2').click();
  await expect(dialog(page)).toContainText('Twin');
  await expect(dialog(page)).toHaveAccessibleName(/\bs2\b/);
  await expect(dialog(page)).not.toHaveAccessibleName(/\bs1\b/);
  await back(page).click();
  expect(await snapshot(page)).toEqual(before);
  await del(page, 's2').click();
  await confirmDelete(page).click();
  await expect(rows(page)).toHaveCount(1);
  await reload(page);
  await list(page);
  await expect(rows(page)).toHaveCount(1);
  expect(await raw(page, 's1')).toBe(before[saveKey('s1')]);
  expect(await raw(page, 's2')).toBeNull();
  await del(page, 's1').click();
  await confirmDelete(page).click();
  await expect(rows(page)).toHaveCount(0);
  await expect(dialog(page)).toContainText(emptyList);
});

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-19: only confirmed deletion can change an unreadable or newer row beside a working bridge', async ({ page }) => {
  const data = seed([{}]);
  data[saveKey('s2')] = '{bad';
  data[saveKey('s3')] = '{"version":2}';
  await boot(page, build.url(), data);
  await list(page);
  await openRow(page, 's1');
  await byTestId(page, 'lay-road').click();
  expect((await saved(page)).design.members.length).toBeGreaterThan(0);
  await menu(page);
  await list(page);
  for (const [id, reason] of [['s2', /can.t be read/i], ['s3', /made by a newer version/i]] as const) {
    const item = row(page, id);
    await expect(item).toContainText(reason);
    await expect(item).toHaveAccessibleName(new RegExp('\\b' + id + '\\b'));
    for (const button of await item.getByRole('button').all())
      if (await button.isEnabled()) await expect(button).toHaveAccessibleName(/^delete/i);
    await del(page, id).click();
    await expect(dialog(page)).toContainText(reason);
    await expect(dialog(page)).toHaveAccessibleName(new RegExp('\\b' + id + '\\b'));
    await back(page).click();
    expect(await raw(page, id)).toBe(data[saveKey(id)]);
    await del(page, id).click();
    await confirmDelete(page).click();
    await expect(item).toHaveCount(0);
    expect(await raw(page, id)).toBeNull();
  }
  await openRow(page, 's1');
  expect((await design(page)).members.length).toBeGreaterThan(0);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-19: a newer index permits inspection and opening but no persistent changes', async ({ page }) => {
  const data = { ...seed(twins), [INDEX]: '{"version":2}' };
  await boot(page, build.url(), data, cleared);
  await list(page);
  await expect(dialog(page)).toContainText(/newer version.*read.only/i);
  await expect(rows(page)).toHaveCount(2);
  await expect(remix(page)).toBeVisible();
  await expect(remix(page)).toBeDisabled();
  // Read-only actions may be absent, disabled or refused by the store.
  for (const edit of [action(row(page, 's1'), /^rename/i), remix(page)]) {
    if (!await edit.count() || !await edit.isEnabled()) continue;
    await edit.click();
    if (await nameBox(page).count() && await nameBox(page).isEditable()) {
      if (await choice(page, 'Empty').count()) await choice(page, 'Empty').check();
      await nameBox(page).fill('Should not persist');
      if (await submit(page).isEnabled()) await submit(page).click();
    }
    expect(await snapshot(page)).toEqual(data);
    if (!await row(page, 's1').isVisible()) await back(page).click();
  }
  const remove = del(page, 's1');
  if (await remove.count() && await remove.isEnabled()) {
    await remove.click();
    if (await confirmDelete(page).count() && await confirmDelete(page).isEnabled()) await confirmDelete(page).click();
    await expect(row(page, 's1')).toBeVisible();
  }
  await openRow(page, 's2');
  await byTestId(page, 'lay-road').click();
  expect((await design(page)).members.length).toBeGreaterThan(0);
  await expect(page.getByText(/newer version.*read.only/i)).toBeVisible();
  expect(await snapshot(page)).toEqual(data);
});

for (const fault of ['read', 'index', 'unavailable'] as const) {
  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-19: ${fault} failure is not an empty list and leaves a way back`, async ({ page }) => {
    const data = seed([{}]);
    delete data[INDEX];
    await boot(page, build.url(), data, undefined, fault);
    await list(page);
    await expect(dialog(page)).not.toContainText(emptyList);
    if (fault === 'unavailable') {
      await expect(dialog(page)).toContainText(/saves can.t be used|storage.*(?:unavailable|blocked)/i);
      await expect(byTestId(page, 'storage-notice')).toContainText(/Progress can.t be saved in this browser/);
    } else {
      await expect(dialog(page)).toContainText(fault === 'index' ? 'Could not save the list. Storage is blocked or full.' : 'Storage is blocked or full.');
    }
    await back(page).click();
    await expect(byTestId(page, 'main-menu')).toBeVisible();
    if (fault === 'index') {
      await list(page);
      await openRow(page, 's1');
    }
  });
}
