// IDs: free-save-copy and S7a's destroy-copy-form/name/save/cancel/error.
import { expect, test } from '@playwright/test';
import { byTestId, cost, useTestBuild } from '../../support/game';
import { runTest, useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';
import { openFreeBuild, pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)
import { openRow, row, action, confirmDelete } from '../s01/ui';
import { enter, d, press } from '../s04/room';
import { money } from '../m20/support/test-run';
import { button, current, field, form, free, landing, nameField, openForm, piece, picker, seeds, snapshot, stored, watch } from './support';

const build = useTestBuild();
test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });

test('AC-S12-01: empty, loose joint and picked vehicle stay unavailable; cost follows a piece, Undo and Clear', async ({ page }) => {
  await free(page, build.url());
  await expect(button(page)).toHaveText('Save a copy');
  const initial = await button(page).boundingBox();
  const empty = async () => {
    await expect(button(page)).toBeDisabled();
    await button(page).focus();
    await expect(button(page)).toBeFocused();
    await expect(page.getByText('Add a piece first.', { exact: true }).filter({ visible: true })).toBeVisible();
    const before = await snapshot(page);
    await button(page).click({ force: true });
    await expect(form(page)).toBeHidden();
    expect(await snapshot(page)).toEqual(before);
  };
  await empty();
  await picker(page).selectOption('train');
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 0 }], members: [] });
  await empty();
  await piece(page);
  await expect(button(page)).toBeEnabled();
  await expect(byTestId(page, 'hud-cost')).toHaveText(money(await cost(page)));
  for (const id of ['hud-budget','hud-bar','hud-left','hud-over-budget']) await expect(byTestId(page,id)).toBeHidden();
  expect(await button(page).boundingBox()).toEqual(initial);
  await byTestId(page, 'undo').click();
  await empty();
  await piece(page);
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-structure').click();
  await empty();
});

test('AC-S12-01: absent in analysis, Test, results, replay, named Build and Destroy it including Edit', async ({ page }) => {
  await free(page, build.url(), seeds([{ name: 'Mine' }]));
  await piece(page);
  await expect(button(page)).toBeVisible();
  await byTestId(page,'analysis-toggle').click();
  await expect(button(page)).toBeHidden();
  await byTestId(page,'analysis-toggle').click();
  await byTestId(page,'test-start').click();
  await expect(button(page)).toBeHidden();
  // runTest starts a run itself, so advance this one with the shared clock.
  await expect(byTestId(page,'result-panel')).toBeHidden();
  const { fastForwardUntil } = await import('../../support/clock');
  await fastForwardUntil(page, () => byTestId(page,'result-panel').isVisible(), 30_000);
  await expect(byTestId(page,'result-panel')).toBeVisible();
  await expect(button(page)).toBeHidden();
  await openReplay(page);
  await expect(button(page)).toBeHidden();
  await byTestId(page,'replay-build').click();
  await expect(button(page)).toBeVisible();
  await landing(page);
  await openRow(page,'s1');
  await expect(button(page)).toBeHidden();
  await landing(page);
  await enter(page).click();
  await expect(button(page)).toBeHidden();
  await expect(d(page,'save-copy')).toBeVisible();
  await press(page,'edit');
  await expect(button(page)).toBeHidden();
  await expect(d(page,'save-copy')).toBeVisible();
});

test('AC-S12-02: lowest unused number across sites, selected name and exact explanation; deletion frees the number', async ({ page }) => {
  await free(page, build.url(), seeds([{ name: 'My bridge copy 1', other: true }, { name: 'My bridge copy 2' }])); // M34 revision
  await piece(page);
  await openForm(page);
  await expect(form(page)).toContainText('Your copy will be available in Create and Survive. You can keep editing your current bridge.'); // M34 revision
  await expect(nameField(page)).toHaveValue('My bridge copy 3'); // M34 revision
  await expect(nameField(page)).toHaveAccessibleName(/name/i);
  await expect(nameField(page)).toBeFocused();
  expect(await nameField(page).evaluate((e: HTMLInputElement) => [e.selectionStart,e.selectionEnd])).toEqual([0,16]); // M34 revision
  await field(page,'cancel').click();
  await landing(page);
  await action(row(page,'s1'), /^delete/i).click();
  await confirmDelete(page).click();
  await expect(row(page,'s1')).toBeHidden();
  await pressBuildIt(page); // Revised 2026-12-29 (S14)
  await openForm(page);
  await expect(nameField(page)).toHaveValue('My bridge copy 1'); // M34 revision
});

for (const exit of ['Cancel','Escape']) {
  test(`AC-S12-02: ${exit} writes nothing and preserves editor, camera, picker and Undo`, async ({ page }) => {
    await free(page, build.url());
    await piece(page);
    await picker(page).selectOption('monster-truck');
    await byTestId(page,'tool-select').click();
    const before = await current(page);
    const bytes = await snapshot(page);
    const log = await watch(page);
    await openForm(page);
    if (exit === 'Cancel') await field(page,'cancel').click();
    else await page.keyboard.press('Escape');
    await expect(form(page)).toBeHidden();
    await expect(button(page)).toBeFocused();
    expect(await current(page)).toEqual(before);
    expect(await snapshot(page)).toEqual(bytes);
    expect(await log()).toEqual([]);
    await byTestId(page,'undo').click();
    await expect(button(page)).toBeDisabled();
  });
}

test('AC-S12-02: blank and 41 chars are refused; same-site match wins over other site; cross-site warning allows Enter once', async ({ page }) => {
  await free(page, build.url(), seeds([{name:'Both'}, {name:'Both',other:true}, {name:'Other',other:true}]));
  await piece(page);
  await openForm(page);
  const before = await snapshot(page);
  const writes = await watch(page);
  for (const name of ['   ', 'a'.repeat(41), ' Both ']) {
    await nameField(page).fill(name);
    await field(page,'save').click();
    await expect(field(page,'error')).toContainText(name.trim() === 'Both' ? 'This level already has a remix with that name.' : 'Choose a name of 1 to 40 characters.');
    await expect(nameField(page)).toHaveValue(name);
    expect(await snapshot(page)).toEqual(before);
    expect(await writes()).toEqual([]);
  }
  await nameField(page).fill(' Other ');
  await expect(form(page).getByText(/another (site|level)|different (site|level)|other (site|level)/i)).toBeVisible();
  expect(await snapshot(page)).toEqual(before);
  await nameField(page).dispatchEvent('keydown', { key:'Enter', isComposing:true, bubbles:true });
  expect(await snapshot(page)).toEqual(before);
  await expect(form(page)).toBeVisible();
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(form(page)).toBeHidden();
  expect((await stored(page)).map(s => s.name)).toEqual(['Both','Both','Other','Other']);
  expect(await writes()).toEqual([['set','bridge-game.sandbox.save.s4'],['set','bridge-game.sandbox.index']]);
});

for (const length of [1,40]) {
  test(`AC-S12-02: button accepts a trimmed ${length}-character name`, async ({ page }) => {
    await free(page, build.url());
    await piece(page);
    await openForm(page);
    const name = 'a'.repeat(length);
    await nameField(page).fill(' '+name+' ');
    await field(page,'save').click();
    await expect(form(page)).toBeHidden();
    expect((await stored(page)).map(s => s.name)).toEqual([name]);
  });
}

test('AC-S12-01: a failed crossing still permits copying the original editor bridge', async ({ page }) => {
  await free(page, build.url());
  await piece(page);
  await expect(button(page)).toBeEnabled();
  expect((await runTest(page)).passed).toBe(false);
  await byTestId(page,'result-back').click();
  await expect(button(page)).toBeEnabled();
  await openForm(page);
  await nameField(page).fill('Gap');
  await field(page,'save').click();
  expect((await stored(page))[0].design.members).toHaveLength(1);
  await landing(page);
  await pressBuildIt(page); // Revised 2026-12-29 (S14)
  await expect(button(page)).toBeEnabled();
  // Build it keeps its own place, independent of the saved copy.
  await byTestId(page,'levels-button').click();
  await openFreeBuild(page);
  await expect(button(page)).toBeEnabled();
});

test('AC-S12-01: campaign and a custom editor never offer the free copy button', async ({ page }) => {
  const { boot } = await import('../s01/ui');
  const { startLevel } = await import('../../support/loop');
  await boot(page,build.url());
  await startLevel(page,1);
  await expect(byTestId(page,'test-start')).toBeVisible();
  await expect(button(page)).toBeHidden();
  const { DEFAULT_LEVEL } = await import('../../../src/core/level');
  await page.evaluate(level => window.__bridgeTest!.loadLevel(level), { ...DEFAULT_LEVEL, id:'s12-custom', name:'Custom site' });
  await expect(byTestId(page,'level-title')).toHaveText('Custom site');
  await expect(button(page)).toBeHidden();
});

test('AC-S12-03: each current picker choice after editing is saved, not the prior test or placement preview',async({page})=>{
  await free(page,build.url());
  await piece(page);
  const before=await (await import('./support')).onScreen(page);
  for(const vehicle of ['car','truck','heavy-truck','monster-truck','truck-convoy','train']){
    await picker(page).selectOption(vehicle);
    if(vehicle==='train') await (await import('./support')).preview(page);
    await openForm(page);
    await nameField(page).fill(vehicle);
    await field(page,'save').click();
    await expect(form(page)).toBeHidden();
    expect((await stored(page)).at(-1)).toMatchObject({design:before,rules:{vehicle}});
  }
});
