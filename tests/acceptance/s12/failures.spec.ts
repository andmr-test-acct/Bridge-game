// New interface: recordWritten is a boolean on the failed create result,
// passed through saveCopy. Existing S7a form IDs and free-save-copy.
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { list, reload, row } from '../s01/ui';
import { button, field, form, free, index, nameField, onScreen, openForm, piece, saveKey, seeds, snapshot, stored, watch } from './support';
import { pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

for (const fault of ['newer','unavailable']) {
  test(`AC-S12-05: ${fault} storage leaves unavailable button focusable with the reason`, async ({ page }) => {
    await free(page, build.url(), fault==='newer' ? {...seeds([{name:'Mine'}]),[index]:'{"version":2}'} : seeds());
    await piece(page);
    if (fault==='unavailable') {
      await page.evaluate(()=>{sessionStorage.fault='unavailable';});
      // Return through the menu so storage availability is read again.
      await page.getByTestId('levels-button').click();
      await page.getByTestId('menu-sandbox').click();
      await pressBuildIt(page); // Revised 2026-12-29 (S14)
    }
    const reason = fault==='newer' ? /newer version.*read-only/i : /storage is blocked or full|can.t be used here/i;
    await expect(button(page)).toBeVisible();
    await expect(button(page)).toBeDisabled();
    await expect(button(page)).toHaveAccessibleDescription(reason);
    await button(page).focus();
    await expect(button(page)).toBeFocused();
    await expect(page.getByText(reason).filter({visible:true}).first()).toBeVisible();
    await button(page).click({force:true});
    await expect(form(page)).toBeHidden();
  });
}

test('AC-S12-05: 100 rows including an unreadable save use the cap message, OK and Escape', async ({ page }) => {
  const data = seeds(Array.from({length:100},(_,i)=>({name:'Bridge '+i})));
  data[saveKey('s100')]='broken';
  await free(page, build.url(),data);
  await piece(page);
  const before = await snapshot(page);
  const writes = await watch(page);
  for (const how of ['OK','Escape']) {
    await expect(button(page)).toBeVisible();
    await button(page).click();
    await expect(form(page)).toContainText('You have 100 saved bridges, the most there can be. Delete one in My bridges, then save this copy.'); // M34 revision
    await expect(nameField(page)).toBeHidden();
    await expect(form(page).getByRole('button')).toHaveText(['OK']);
    if (how==='OK') await form(page).getByRole('button',{name:'OK'}).click();
    else await page.keyboard.press('Escape');
    await expect(form(page)).toBeHidden();
    await expect(button(page)).toBeFocused();
  }
  expect(await snapshot(page)).toEqual(before);
  expect(await writes()).toEqual([]);
});

for (const exit of ['retry','cancel']) {
  test(`AC-S12-05 AC-S12-06: a failed record write keeps name/design; ${exit} protects every existing key`, async ({ page }) => {
    await free(page, build.url(), seeds([{name:'Mine'}]));
    await piece(page);
    const design=await onScreen(page);
    const before=await snapshot(page);
    const writes=await watch(page);
    await openForm(page);
    await nameField(page).fill('My copy');
    await page.evaluate(()=>{sessionStorage.fault='write';});
    await field(page,'save').click();
    await expect(field(page,'error')).toContainText('Storage is blocked or full.');
    await expect(field(page,'save')).toHaveText(/try again/i);
    await expect(nameField(page)).toHaveValue('My copy');
    expect(await onScreen(page)).toEqual(design);
    expect(await snapshot(page)).toEqual(before);
    await page.evaluate(()=>{sessionStorage.fault='';});
    if(exit==='retry') {
      await field(page,'save').click();
      await expect(form(page)).toBeHidden();
      expect(await writes()).toEqual([['set',saveKey('s2')],['set',saveKey('s2')],['set',index]]);
      expect((await stored(page)).map(s=>s.name)).toEqual(['Mine','My copy']);
    } else {
      await field(page,'cancel').click();
      expect(await writes()).toEqual([['set',saveKey('s2')]]);
      expect(await snapshot(page)).toEqual(before);
    }
    const after=await snapshot(page);
    expect(Object.fromEntries(Object.entries(after).filter(([k])=>k!==saveKey('s2')&&k!==index))).toEqual(Object.fromEntries(Object.entries(before).filter(([k])=>k!==index)));
  });
}

test('AC-S12-05 AC-S12-06: failed index write offers OK only, retains record, repairs list once after reload', async ({ page }) => {
  await free(page,build.url(),seeds([{name:'Mine'}]));
  await piece(page);
  const before=await snapshot(page);
  const writes=await watch(page);
  await openForm(page);
  await nameField(page).fill('My copy');
  await page.evaluate(()=>{sessionStorage.fault='index';});
  await field(page,'save').click();
  await expect(form(page)).toContainText(/could not save the list/i);
  await expect(form(page)).toContainText(/copy (was|is|has been) saved/i);
  await expect(form(page).getByRole('button')).toHaveText(['OK']);
  await expect(nameField(page)).toBeHidden();
  await form(page).getByRole('button',{name:'OK'}).click();
  await expect(button(page)).toBeFocused();
  expect(await writes()).toEqual([['set',saveKey('s2')],['set',index]]);
  const after=await snapshot(page);
  expect(Object.fromEntries(Object.entries(after).filter(([k])=>k!==saveKey('s2')))).toEqual(before);
  expect((await stored(page)).map(s=>s.name)).toEqual(['Mine','My copy']);
  await page.evaluate(()=>{sessionStorage.fault='';});
  await reload(page);
  await list(page);
  await expect(row(page,'s2')).toContainText('My copy');
  await expect(row(page,'s2')).toHaveCount(1);
  // Revised 2026-12-27 (build review; the user agreed)
  expect(JSON.parse((await snapshot(page))[index]).saves.map((s:{id:string})=>s.id).sort()).toEqual(['s1','s2']);
});

test('AC-S12-05: starter form still offers Try again after failed list write',async({page})=>{
  const { openForm: starterForm, d }=await import('../s07/support');
  const { landing }=await import('./support');
  await free(page,build.url());
  await landing(page);
  await page.getByTestId('sandbox-starter').click(); // Revised 2026-12-29 (M27 slice B)
  await starterForm(page);
  await page.evaluate(()=>{sessionStorage.fault='index';});
  await d(page,'copy-save').click();
  await expect(d(page,'copy-error')).toContainText(/could not save the list/i);
  await expect(d(page,'copy-save')).toHaveText(/try again/i);
  await expect(d(page,'copy-name')).toBeVisible();
  expect((await stored(page)).map(s=>s.name)).toEqual(['Starter bridge copy 1']);
});
