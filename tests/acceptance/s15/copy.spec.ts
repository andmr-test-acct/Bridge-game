// New row IDs and bridge.ready in pages.ts. S7 form and leave controls keep their IDs.
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { openMyBridges } from '../../support/my-bridges';
import { entry, raw, reload, saved } from '../s01/ui';
import { recordWrites } from '../s02/storage';
import { d, press, state } from '../s04/room';
import { addPiece, click, nameField, onScreen, openEdit, openForm, question, sandboxSaves } from '../s07/support';
import { button, offer, shelf, start, whole } from './pages';
import { additions, bridges } from './table';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
const towers = bridges[4], next = bridges[1];

async function offerSaved(page: Page, name: string) {
  await press(page, 'bridge');
  await openMyBridges(page); // Revised 2027-01-01 (M37; the user agreed)
  await click(shelf(page).filter({ hasText: new RegExp('^' + name + '( ·|$)') }));
}

async function edit(page: Page) {
  await openEdit(page);
  await addPiece(page, { x: 0, y: 0 }, { x: 1, y: 1 });
  await page.getByTestId('vehicle-picker').selectOption('truck');
  await press(page, 'done-edit');
  expect(await state(page)).toMatchObject({ edited: true });
  return onScreen(page);
}

test('AC-S15-07: each changed copy keeps its vehicle, name and ground after reload', async ({ page }) => {
  test.setTimeout(50000);
  await start(page, build.url(), sandboxSaves([{ name: 'Starter bridge copy 1' }]));
  const previous = await raw(page, 's1');
  const writes = await recordWrites(page);
  const copies = [];
  for (const [i, b] of additions.entries()) {
    await click(button(page, b));
    const design = await edit(page);
    const name = b.name + ' copy 1', id = 's' + (i + 2);
    await openForm(page);
    await expect(nameField(page)).toHaveValue(name);
    await press(page, 'copy-save');
    expect(await state(page)).toMatchObject({ bridge: { kind: 'save', saveId: id }, edited: false });
    await expect(d(page, 'save-copy')).toBeHidden();
    expect(await saved(page, id)).toMatchObject({ name, design, source: { packId: 'sandbox', levelId: b.site.id }, rules: { vehicle: 'truck' } });
    copies.push({ name, design });
    await press(page, 'back');
  }
  expect((await writes()).filter(k => k === 'clear' || k === 'bridge-game.progress')).toEqual([]);
  await reload(page);
  await entry(page).click();
  await click(button(page, towers));
  for (const copy of copies) {
    await offerSaved(page, copy.name);
    expect(await onScreen(page)).toEqual(copy.design);
    await openEdit(page);
    await expect(page.getByTestId('vehicle-picker')).toHaveValue('truck');
    await press(page, 'done-edit');
  }
  expect(await raw(page, 's1')).toBe(previous);
});

test('AC-S15-07: Stay, Leave, Save a copy and reload when switching ready-made bridges', async ({ page }) => {
  await start(page, build.url());
  await click(button(page, towers));
  const changed = await edit(page);
  const before = await state(page);
  const line = "You changed Two towers and haven't saved it.";
  await press(page, 'back');
  await expect(question(page)).toContainText(line);
  await press(page, 'leave-stay');
  await offer(page, next.name);
  await expect(question(page)).toContainText(line);
  await press(page, 'leave-stay');
  expect(await state(page)).toEqual(before);
  expect(await onScreen(page)).toEqual(changed);
  await offer(page, next.name);
  await press(page, 'leave-go');
  await whole(page, next);
  await offer(page, towers.name);
  await whole(page, towers);
  const again = await edit(page);
  await offer(page, next.name);
  await press(page, 'leave-save');
  await expect(nameField(page)).toHaveValue('Two towers copy 1');
  await press(page, 'copy-save');
  await whole(page, next);
  expect(await saved(page)).toMatchObject({ design: again, source: { levelId: towers.site.id }, rules: { vehicle: 'truck' } });
  await edit(page);
  await reload(page);
  await entry(page).click();
  await click(button(page, next));
  await whole(page, next);
});

test('AC-S15-07: visiting a save holds edits, returning restores them, switching asks about the held bridge', async ({ page }) => {
  await start(page, build.url(), sandboxSaves([{ name: 'Earlier' }]));
  const earlier = await raw(page, 's1');
  await click(button(page, towers));
  const changed = await edit(page);
  await offerSaved(page, 'Earlier');
  await expect(question(page)).toBeHidden();
  expect(await state(page)).toMatchObject({ bridge: { saveId: 's1' } });
  await offer(page, towers.name);
  await expect(question(page)).toBeHidden();
  expect(await onScreen(page)).toEqual(changed);
  await offerSaved(page, 'Earlier');
  await offer(page, next.name);
  await expect(question(page)).toContainText("You changed Two towers and haven't saved it.");
  await press(page, 'leave-save');
  await expect(nameField(page)).toHaveValue('Two towers copy 1');
  await press(page, 'copy-save');
  await whole(page, next);
  expect(await saved(page, 's2')).toMatchObject({ design: changed, source: { levelId: towers.site.id } });
  expect(await raw(page, 's1')).toBe(earlier);
});
