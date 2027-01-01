// New row IDs and bridge.ready in pages.ts. Existing S4, S7, S11 and S13 controls.
import { expect, test, type Page } from '@playwright/test';
import { VEHICLE_CHOICES } from '../../../src/core/vehicles';
import { useTestBuild } from '../../support/game';
import { openMyBridges, openReadyMade } from '../../support/my-bridges';
import { recordWrites } from '../s02/storage';
import { d, enter, press, state, step } from '../s04/room';
import { click, freeze, openEdit, sandboxSaves, STRONG, toCard } from '../s07/support';
import { ALL_MATERIALS } from '../s14/table';
import { button, pick, shelf, start, whole } from './pages';
import { bridges } from './table';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
async function noteClearOfBacks(page: Page) {
  const note = page.getByTestId('level-note');
  if ((await page.getByTestId('left-rail-toggle').getAttribute('aria-expanded')) === 'false') await page.getByTestId('left-rail-toggle').click();
  await expect(note).toContainText(/pier/i);
  const a = (await note.boundingBox())!;
  for (const id of ['destroy-back', 'destroy-done-edit']) {
    const b = (await page.getByTestId(id).filter({ visible: true }).boundingBox())!;
    expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, `the pier note covers ${id}`).toBe(false);
  }
}

for (const [b, kind, look] of [
  [bridges[2], 'quake', null], [bridges[1], 'monster', 'rumble'],
  [bridges[3], 'rock', 'rocks'], [bridges[4], 'rock', 'meteor'],
] as const) {
  test(`AC-S15-06: ${b.name} from ${look ?? kind} through replay, explanation, Reset and Edit`, async ({ page }) => {
    test.setTimeout(35000);
    await start(page, build.url());
    const writes = await recordWrites(page);
    await click(button(page, b));
    await freeze(page);
    if (kind !== 'quake') await pick(page, kind);
    if (look === 'meteor') await press(page, 'extreme');
    await press(page, 'traffic');
    expect(await state(page)).toMatchObject({ traffic: false });
    await press(page, 'traffic');
    await press(page, 'shake');
    await step(page, 2200);
    expect(await state(page)).toMatchObject({ disaster: kind, look, traffic: true, ending: 'fell', replaying: true });
    await page.clock.runFor(850);
    await press(page, 'skip');
    await expect(d(page, 'card')).toBeVisible();
    if (kind === 'quake') await expect(d(page, 'card')).toContainText('0 of 13 pieces broke. 2 supports came loose.');
    await page.clock.runFor(550);
    await press(page, 'why');
    await expect(d(page, 'why-figures')).toBeVisible();
    if (kind === 'quake') await expect(d(page, 'why-card').locator('p').first())
      .toHaveText('A soft ground support carried too much and pulled out.');
    await press(page, 'back');
    await page.clock.runFor(550);
    await press(page, 'restore');
    await whole(page, b);
    if (kind !== 'quake') {
      await press(page, 'aim');
      await d(page, 'aim-slider').fill('3');
      expect(await state(page)).toMatchObject({ spot: { at: 3, aiming: true } });
      await press(page, 'new-spot');
      expect(await state(page)).toMatchObject({ spot: { aiming: false, shown: false } });
    }
    await page.clock.resume();
    await openEdit(page);
    await expect(page.getByTestId('vehicle-picker')).toHaveValue('car');
    for (const m of ALL_MATERIALS) await expect(page.getByTestId('material-' + m)).toBeEnabled();
    const picker = page.getByTestId('vehicle-picker');
    expect(await picker.locator('option:enabled').evaluateAll(opts => opts.map(o => (o as HTMLOptionElement).value).sort()))
      .toEqual([...VEHICLE_CHOICES].sort());
    if (b.design.piers) await noteClearOfBacks(page);
    await picker.selectOption('heavy-truck');
    await press(page, 'done-edit');
    await whole(page, b);
    expect((await writes()).filter(k => k === 'clear' || k === 'bridge-game.progress')).toEqual([]);
  });
}

test('AC-S15-06: Extreme survivor offers Change bridge, a saved survivor offers the starter', async ({ page }) => {
  await start(page, build.url(), sandboxSaves([{ name: 'Survivor', design: STRONG }]));
  await enter(page).click();
  await press(page, 'bridge');
  await openReadyMade(page); // Revised 2027-01-01 (the user agreed)
  await click(shelf(page).filter({ hasText: 'Two towers' }));
  await freeze(page);
  await pick(page, 'monster');
  await press(page, 'aim');
  await d(page, 'aim-slider').fill('8');
  await press(page, 'extreme');
  await toCard(page);
  expect(await state(page)).toMatchObject({ ending: 'held-extreme' });
  await expect(d(page, 'card').getByRole('button').first()).toHaveText('Change bridge');
  await press(page, 'change');
  await openMyBridges(page); // Revised 2027-01-01 (M37; the user agreed)
  await click(shelf(page).filter({ hasText: 'Survivor' }));
  await press(page, 'disaster');
  await press(page, 'pick-quake');
  await toCard(page);
  expect(await state(page)).toMatchObject({ ending: 'held-extreme' });
  await expect(d(page, 'starter-again')).toHaveText('Now try to smash the starter bridge');
  await press(page, 'starter-again');
  await whole(page, bridges[0]);
});
