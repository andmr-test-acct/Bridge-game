// S16 browser tests: the button on the held cards (docs/acceptance/S16-heavier-vehicle.md).
// New test ID the build must provide:
//   destroy-heavier   "Try a truck" … "Try a train" (the next in VEHICLE_CHOICES order), second on the held and held-extreme cards,
//                     after the main button; not there with the train, or on the fell, cut and damaged cards.
// No new hook method: S4's getDestroyState() and M14b's getDrawnVehicles().
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnVehicles } from '../../support/hook-m14b';
import { recordWrites } from '../s02/storage';
import { card, choose, d, open, press, scene, state, step } from '../s04/room';
import { click, freeze, openEdit, sandboxSaves, saveCopy, stored, toCard } from '../s07/support';
import { braced, LADDER, WATCH } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

const heavier = (p: Page) => d(p, 'heavier');
const buttons = (p: Page) => d(p, 'card').getByRole('button');
const types = async (p: Page) => (await drawnVehicles(p)).map((v) => v.type);
/** S5's part of the state, which S4's helper type leaves out. */
const spotAt = (s: object) => (s as { spot: { at: number } }).spot.at;
const braceSave = () => sandboxSaves([{ name: 'Braced', design: braced }]);

async function openBraced(p: Page) {
  await open(p, build.url(), braceSave());
  await choose(p, 'Braced');
  await freeze(p);
}

/** The card's main button keeps the focus and the highlight; the new one has neither. */
async function mainStays(p: Page) {
  await expect(buttons(p).first()).toBeFocused();
  await expect(buttons(p).first()).toHaveClass(/primary/);
  await expect(heavier(p)).not.toHaveClass(/primary/);
}

/** Presses the card's vehicle button after its guard, and runs a few frames. */
async function tryNext(p: Page) {
  await click(heavier(p));
  await expect(d(p, 'card')).toBeHidden();
  await p.clock.runFor(60);
}

test('AC-S16-01: the ready-made starter: after Try Severe, and Try Severe still keeps the car', async ({ page }) => {
  await scene(page, build.url());
  await card(page, 'strong');
  await expect(buttons(page)).toHaveText(['Try Severe', 'Try a truck', WATCH, 'Edit']);
  await mainStays(page);
  await page.clock.runFor(550);
  await press(page, 'stronger');
  await page.clock.runFor(60);
  expect(await state(page)).toMatchObject({ strength: 'severe', phase: 'shaking' });
  expect(await types(page)).toEqual(['car']);
});

test('AC-S16-01: a held Extreme with Traffic off offers it after Reset, which still leaves Traffic off', async ({ page }) => {
  await scene(page, build.url());
  await card(page, 'extreme', false);
  await expect(buttons(page)).toHaveText(['Reset', 'Try a truck', WATCH, 'Edit']);
  await mainStays(page);
  await page.clock.runFor(550);
  await press(page, 'restore');
  await expect(d(page, 'card')).toBeHidden();
  expect(await state(page)).toMatchObject({ phase: 'ready', traffic: false });
  expect(await types(page)).toEqual([]);
});

test('AC-S16-01: a ready-made Extreme survivor keeps Change bridge first', async ({ page }) => {
  await open(page, build.url());
  await choose(page, 'Two towers', true); // Revised 2027-01-01 (the user agreed)
  await freeze(page);
  await press(page, 'disaster');
  await press(page, 'pick-monster');
  await press(page, 'aim');
  await d(page, 'aim-slider').fill('8');
  await press(page, 'extreme');
  await toCard(page);
  expect((await state(page))?.ending).toBe('held-extreme');
  await expect(buttons(page)).toHaveText(['Change bridge', 'Try a truck', WATCH, 'Edit']);
  await press(page, 'change');
  await expect(d(page, 'shelf')).toBeVisible();
});

test('AC-S16-01: your own bridge keeps the starter offer first', async ({ page }) => {
  await openBraced(page);
  await press(page, 'extreme');
  await toCard(page);
  await expect(buttons(page)).toHaveText(['Now try to smash the starter bridge', 'Try a truck', WATCH, 'Edit', 'Change bridge']);
  await mainStays(page);
});

test('AC-S16-01: a fallen bridge is offered no heavier vehicle, a held one is', async ({ page }) => {
  await scene(page, build.url());
  await card(page, 'severe');
  expect((await state(page))?.ending).toBe('fell');
  await expect(heavier(page)).toHaveCount(0);
  await page.clock.runFor(550);
  await press(page, 'restore');
  await card(page, 'strong');
  await expect(heavier(page)).toHaveText('Try a truck');
});

test('AC-S16-01: one tap at a time from the car to the train, which has no button', async ({ page }) => {
  test.setTimeout(45000);
  await openBraced(page);
  await press(page, 'strong');
  await toCard(page);
  for (const rung of LADDER) {
    await expect(heavier(page)).toHaveText(rung.label);
    await expect(buttons(page)).toHaveText(['Try Severe', rung.label, WATCH, 'Edit']);
    await tryNext(page);
    expect(await types(page)).toEqual(rung.types);
    await step(page, 2200);
    await expect(d(page, 'card')).toBeVisible();
    expect(await state(page)).toMatchObject({ ending: 'held', strength: 'strong' });
    await page.clock.runFor(550);
  }
  await expect(heavier(page)).toHaveCount(0);
  await expect(buttons(page)).toHaveText(['Try Severe', WATCH, 'Edit']);
});

test('AC-S16-02: it ignores the first half second, then calls the same monster on the same spot with a truck', async ({ page }) => {
  await scene(page, build.url());
  await press(page, 'disaster');
  await press(page, 'pick-monster');
  await card(page, 'strong');
  const before = (await state(page))!;
  expect(before.ending).toBe('held');
  await page.clock.runFor(490);
  await expect(heavier(page)).toHaveText('Try a truck');
  await heavier(page).dispatchEvent('click');
  await expect(d(page, 'card')).toBeVisible();
  expect(await types(page)).toEqual(['car']);
  await page.clock.runFor(20);
  await tryNext(page);
  const after = (await state(page))!;
  expect(after).toMatchObject({ disaster: 'monster', look: 'rumble', strength: 'strong', phase: 'shaking', traffic: true, ending: null, firstBreak: null });
  expect(spotAt(after)).toBe(spotAt(before));
  expect(after.frame, 'the bridge was put back whole').toBeLessThan(60);
  expect(after.frame).toBeGreaterThan(0);
  expect(after.tally).toMatchObject({ broken: 0, loose: 0 });
  expect(await types(page)).toEqual(['truck']);
});

test('AC-S16-02: the meteor comes again where you aimed it, and Traffic turns on', async ({ page }) => {
  await openBraced(page);
  await press(page, 'disaster');
  await press(page, 'pick-rock');
  await press(page, 'aim');
  await d(page, 'aim-slider').fill('3');
  await press(page, 'extreme');
  await press(page, 'traffic');
  await toCard(page);
  expect(await state(page)).toMatchObject({ traffic: false, look: 'meteor' });
  await tryNext(page);
  const after = (await state(page))!;
  expect(after).toMatchObject({ disaster: 'rock', look: 'meteor', strength: 'extreme', traffic: true, phase: 'shaking', spot: { at: 3, aiming: true } });
  expect(await types(page)).toEqual(['truck']);
});

test('AC-S16-03: Reset, Shake it!, Edit’s picker and Save a copy keep the truck, and nothing asks or writes progress', async ({ page }) => {
  await open(page, build.url());
  const writes = await recordWrites(page);
  await freeze(page);
  await press(page, 'strong');
  await toCard(page);
  await tryNext(page);
  await press(page, 'restore');
  expect(await state(page)).toMatchObject({ phase: 'ready', edited: false });
  expect(await types(page)).toEqual(['truck']);
  await press(page, 'shake');
  await page.clock.runFor(60);
  expect(await types(page)).toEqual(['truck']);
  await press(page, 'restore');
  await openEdit(page);
  await expect(page.getByTestId('vehicle-picker')).toHaveValue('truck');
  await press(page, 'done-edit');
  await press(page, 'back');
  await expect(d(page, 'leave')).toBeHidden();
  await expect(page.getByTestId('sandbox-starter')).toBeFocused(); // Revised 2026-12-29 (M27 slice B; the user agreed)
  await page.getByTestId('sandbox-starter').click();
  await press(page, 'strong');
  await toCard(page);
  await tryNext(page);
  await press(page, 'restore');
  await saveCopy(page);
  expect(await stored(page)).toMatchObject([{ rules: { vehicle: 'truck' } }]);
  const log = await writes();
  expect(log, 'fixture check: the log sees writes').toContain('bridge-game.sandbox.save.s1');
  expect(log.filter((k) => k === 'clear' || k === 'bridge-game.progress')).toEqual([]);
});

test('AC-S16-03: another bridge opens with its own vehicle', async ({ page }) => {
  await open(page, build.url(), sandboxSaves([{ name: 'Mine', vehicle: 'heavy-truck' }]));
  await freeze(page);
  await press(page, 'strong');
  await toCard(page);
  await tryNext(page);
  expect(await types(page)).toEqual(['truck']);
  await press(page, 'restore');
  await choose(page, 'Two towers', true); // Revised 2027-01-01 (the user agreed)
  expect(await types(page)).toEqual(['car']);
  await choose(page, 'Mine');
  expect(await types(page)).toEqual(['heavy-truck']);
});
