import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { FIRST, reference, saveKey } from '../m22/support/saves';
import { action, boot, choice, cleared, confirmDelete, dialog, form, INDEX, inBuild, list, nameBox, openHook, raw, row, rows, saved, seed, snapshot, submit, twins } from './ui';

const build = useTestBuild();
test.describe.configure({ timeout: 20_000 });
const blocked = 'Storage is blocked or full.';
const indexFailure = 'Could not save the list. ' + blocked;
const missing = 'Save not found.';
const full = 'Saved bridge storage exceeds the 500,000 character limit.'; // M34 revision
const recover = (p: Page) => p.evaluate(() => { sessionStorage.fault = ''; });

async function announced(page: Page, reason: string) {
  const warning = page.locator('[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]').filter({ hasText: reason }).first();
  await expect(warning, 'Missing visible live warning: ' + reason).toBeVisible({ timeout: 1000 });
  expect(await warning.ariaSnapshot()).toContain(reason);
  return warning;
}

for (const fault of ['', 'read'] as const) {
  test(`AC-S1-20: ${fault || 'missing save'} on open announces the reason without replacing a bridge`, async ({ page }) => {
    await boot(page, build.url(), seed([{ design: reference(FIRST) }, {}]));
    await openHook(page, 's1');
    await inBuild(page, 's1');
    const bridge = await design(page);
    if (fault) await page.evaluate(() => { sessionStorage.fault = 'read'; });
    await openHook(page, fault ? 's2' : 's9');
    await inBuild(page, 's1');
    expect(await design(page)).toEqual(bridge);
    const warning = await announced(page, fault ? blocked : missing);
    await recover(page);
    await openHook(page, 's2');
    await inBuild(page, 's2');
    await expect(warning).toBeHidden();
  });
}

for (const fault of ['write', 'full'] as const) {
  test(`AC-S1-20: ${fault} failure leaves edits visible and retries all changes after recovery`, async ({ page }) => {
    const data = seed(twins);
    const backup = INDEX + '.corrupt';
    if (fault === 'full') {
      const used = Object.entries(data).reduce((n, [k, v]) => n + k.length + v.length, 0);
      data[backup] = 'x'.repeat(500_000 - used - backup.length);
    }
    await boot(page, build.url(), data, undefined, fault === 'write' ? fault : '');
    await openHook(page, 's1');
    await inBuild(page, 's1');
    await byTestId(page, 'lay-road').click();
    const edited = await design(page);
    expect(edited.members.length).toBeGreaterThan(0);
    // Revised 2026-12-26 (S6: opening a saved bridge records it for Carry on, in one new key; the user agreed)
    const { 'bridge-game.sandbox.last': _last, ...kept } = await snapshot(page);
    expect(kept).toEqual(data);
    const warning = await announced(page, fault === 'write' ? blocked : full);
    await expect(warning).toContainText(/not saved|unsaved|sav(?:e|ing).*(?:fail|couldn.t|can.t)|(?:couldn.t|can.t|could not).*sav/i);
    await page.clock.fastForward(60_000);
    await byTestId(page, 'material-steel').click();
    await expect(warning).toBeVisible();
    if (fault === 'full') await page.evaluate(k => localStorage.setItem(k, 'shorter'), backup);
    else await recover(page);
    await byTestId(page, 'vehicle-picker').selectOption('truck');
    await expect(warning).toBeHidden();
    const save = await saved(page);
    expect(save.rules.vehicle).toBe('truck');
    expect(edited).toMatchObject({ members: save.design.members, joints: save.design.joints });
    expect(await raw(page, 's2')).toBe(data[saveKey('s2')]);
  });
}

for (const operation of ['create', 'rename', 'delete'] as const) {
  for (const partial of [false, true]) {
    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-S1-20: ${operation} with a refused ${partial ? 'index update' : 'save operation'}`, async ({ page }) => {
      const data = seed(twins);
      await boot(page, build.url(), data, cleared, partial ? 'index' : operation === 'delete' ? 'remove' : 'write');
      await list(page);
      if (operation === 'create') await form(page, 'Last', 'New');
      else if (operation === 'rename') {
        await action(row(page, 's2'), /^rename/i).click();
        await nameBox(page).fill('New');
      } else await action(row(page, 's2'), /^delete/i).click();
      const apply = operation === 'delete' ? confirmDelete(page) : submit(page);
      await apply.click();
      const reason = operation === 'delete' ? 'Save removed. Could not update the list. ' + indexFailure : indexFailure;
      await expect(dialog(page)).toContainText(partial ? reason : blocked);
      expect(await screen(page)).toBe('sandbox');
      expect(await raw(page, 's1')).toBe(data[saveKey('s1')]);
      if (!partial) {
        expect(await snapshot(page)).toEqual(data);
        await expect(dialog(page)).not.toContainText(/successfully|changes saved|save deleted/i);
        if (operation === 'delete') return;
        await recover(page);
        if (operation === 'create') await expect(choice(page, 'Last')).toBeChecked();
        await nameBox(page).fill('Corrected');
        await apply.click();
        expect((await saved(page, operation === 'create' ? 's3' : 's2')).name).toBe('Corrected');
        return;
      }
      await expect(rows(page)).toHaveCount({ create: 3, rename: 2, delete: 1 }[operation]);
      if (operation === 'delete') {
        expect(await raw(page, 's2')).toBeNull();
        await expect(row(page, 's2')).toHaveCount(0);
      } else {
        const id = operation === 'create' ? 's3' : 's2';
        await expect(row(page, id)).toContainText('New');
        expect((await saved(page, id)).name).toBe('New');
      }
    });
  }
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-20: the hundred-save limit refuses creation without evicting a neighbour', async ({ page }) => {
  const data = seed(Array.from({ length: 100 }, () => ({})));
  await boot(page, build.url(), data, cleared);
  await list(page);
  await form(page);
  await submit(page).click();
  await expect(dialog(page)).toContainText('The limit is 100 saves.');
  expect(await snapshot(page)).toEqual(data);
});
