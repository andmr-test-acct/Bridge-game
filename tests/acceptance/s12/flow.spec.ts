// Free Build uses free-save-copy, sharing S7a's destroy-copy-* form IDs.
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openFreeBuild, pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)
import { progress } from '../../support/loop';
import { openMyBridges, openReadyMade } from '../../support/my-bridges';
import { action, confirmDelete, list, openRow, reload, row } from '../s01/ui';
import { choose, d, enter, press, state, step } from '../s04/room';
import { button, current, free, landing, onScreen, piece, picker, save, seeds, snapshot, stored, watch, index, saveKey } from './support';

const build = useTestBuild();
test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });

test('AC-S12-04: copy stays independent, appears newest first and opens through both doors after reload', async ({ page }) => {
  await free(page, build.url(), seeds([{name:'Older'}]));
  await piece(page);
  await picker(page).selectOption('truck-convoy');
  await byTestId(page,'tool-select').click();
  const before = await current(page);
  await save(page,'My copy');
  await expect(button(page)).toBeFocused();
  const notice = page.getByText('Copy saved. You can now test it in Survive.', {exact:true}).filter({visible:true}); // M34 revision
  await expect(notice).toHaveCount(1);
  expect(await notice.evaluate(e => !!e.closest('[role=status], [role=alert], [aria-live]'))).toBe(true);
  expect(await current(page)).toEqual(before);
  const original = (await stored(page))[1];
  expect(original).toMatchObject({name:'My copy',design:before.design,rules:{vehicle:'truck-convoy'}});
  await byTestId(page,'undo').click();
  await expect(button(page)).toBeDisabled();
  await piece(page);
  await save(page,'Second copy');
  expect((await stored(page)).map(s => s.name)).toEqual(['Older','My copy','Second copy']);
  await landing(page);
  await expect(byTestId(page,'sandbox-site-sandbox')).toBeVisible(); // Revised 2026-12-29 (M27 slice B)
  await expect(byTestId(page,'sandbox-carry-on')).toBeHidden();
  const mine = row(page,'s2');
  await expect(mine).toContainText('My copy');
  // Revised 2026-12-29 (the user renamed the first site "Ravine").
  await expect(mine).toContainText('Ravine');
  await expect(mine.getByTestId('sandbox-row-picture')).toHaveCount(1);
  expect(await page.getByRole('group',{name:/\bs\d+\b/}).evaluateAll(rs => rs.map(r=>r.getAttribute('data-save-id')))).toEqual(['s3','s2','s1']);
  await enter(page).click();
  expect((await state(page))?.bridge.name).toBe('Starter bridge');
  await press(page,'bridge');
  const shelf = d(page,'shelf');
  // Revised 2027-01-01 (the user agreed)
  await openReadyMade(page);
  const ready = await shelf.getByTestId('destroy-group-ready-items').getByRole('button').allTextContents();
  expect(ready[0]).toContain('Starter bridge');
  await openMyBridges(page); // Revised 2027-01-01 (M37; the user agreed)
  const names = await shelf.getByRole('button').allTextContents();
  expect(names.filter(n=>n.includes('My copy'))).toHaveLength(1);
  expect([...ready, ...names].join(' ')).not.toMatch(/Free build/);
  await shelf.getByRole('button',{name:/My copy/}).click();
  await press(page,'edit');
  // Revised 2026-12-27 (build review; the user agreed)
  expect(await onScreen(page)).toEqual({joints:original.design.joints,members:original.design.members});
  await expect(picker(page)).toHaveValue('truck-convoy');
  await press(page,'done-edit');
  await press(page,'shake');
  await step(page,2200);
  expect((await stored(page))[1]).toEqual(original);
  await reload(page);
  await list(page);
  await openRow(page,'s2');
  // Revised 2026-12-27 (build review; the user agreed)
  expect(await onScreen(page)).toEqual({joints:original.design.joints,members:original.design.members});
  await expect(picker(page)).toHaveValue('truck-convoy');
  await piece(page,1);
  const changed = await onScreen(page);
  await landing(page);
  await expect(byTestId(page,'sandbox-carry-on')).toContainText('My copy');
  await expect(byTestId(page,'sandbox-carry-on')).toContainText(/carry on building/i);
  await enter(page).click();
  await choose(page,'My copy');
  await press(page,'edit');
  expect(await onScreen(page)).toEqual(changed);
  await reload(page);
  await list(page);
  await expect(byTestId(page,'sandbox-carry-on')).toContainText(/carry on testing/i); // M34 revision
  await pressBuildIt(page); // Revised 2026-12-29 (S14)
  expect(await onScreen(page)).toEqual(before.design);
  // Revised 2026-12-27 (build review; the user agreed)
  const {joints,members}=(await stored(page))[2].design;
  expect({joints,members}).toEqual(before.design);
});

test('AC-S12-06: success writes only new record then index, and later free edits and copy deletion stay separate', async ({ page }) => {
  await free(page, build.url(), {...seeds([{name:'Older'}]), 'bridge-game.progress.corrupt':'old broken record', 'bridge-game.guide':'done', 'bridge-game.grid':'first-crossing'});
  await piece(page);
  await picker(page).selectOption('monster-truck');
  const design = await onScreen(page);
  const before = await snapshot(page);
  const campaign = await progress(page);
  const writes = await watch(page);
  await save(page,'My copy');
  expect(await writes()).toEqual([['set',saveKey('s2')],['set',index]]);
  const after = await snapshot(page);
  expect(Object.fromEntries(Object.entries(after).filter(([k])=>k!==saveKey('s2')&&k!==index))).toEqual(Object.fromEntries(Object.entries(before).filter(([k])=>k!==index)));
  expect(await progress(page)).toEqual(campaign);
  const record = after[saveKey('s2')];
  await piece(page,1);
  const edited = await onScreen(page);
  expect(edited).not.toEqual(design);
  expect((await snapshot(page))['bridge-game.progress']).not.toBe(before['bridge-game.progress']);
  expect((await snapshot(page))[saveKey('s2')]).toBe(record);
  await reload(page);
  await openFreeBuild(page);
  expect(await onScreen(page)).toEqual(edited);
  expect((await stored(page))[1]).toMatchObject({design,rules:{vehicle:'monster-truck'}});
  await landing(page);
  await action(row(page,'s2'),/^delete/i).click();
  await confirmDelete(page).click();
  await expect(row(page,'s2')).toBeHidden();
  await pressBuildIt(page); // Revised 2026-12-29 (S14)
  expect(await onScreen(page)).toEqual(edited);
});
