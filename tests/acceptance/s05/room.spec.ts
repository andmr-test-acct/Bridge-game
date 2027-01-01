// PR B
import { expect, test } from '@playwright/test';
import { clickAt, placeMember, toScreen, useTestBuild } from '../../support/game';
import { card, choose, d, forces, marks, press, scene, shake, step, why } from '../s04/room';
import { label, noSelection, pick, read, start } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));
const call = 'Call it! Call the monster';

test('AC-S5-08: chooser names, decorative icons, pressed state, initial focus and silent selection', async ({ page }) => {
  await scene(page, build.url());
  const button = d(page, 'disaster'), dialog = d(page, 'disasters');
  await expect(button).toHaveAccessibleName('Disaster: Earthquake');
  await button.click();
  await expect(dialog).toHaveRole('dialog');
  await expect(dialog).toHaveAccessibleName('Choose a disaster');
  for (const [id, name] of [['quake', 'Earthquake'], ['monster', 'Monster']]) {
    const item = d(page, 'pick-' + id);
    await expect(item).toHaveRole('button');
    await expect(item).toHaveAccessibleName(name);
    await expect(item).toHaveAttribute('aria-pressed', String(id === 'quake'));
    await expect(item.locator('[aria-hidden=true]').first()).toBeVisible();
  }
  await expect(d(page, 'pick-quake')).toBeFocused();
  await press(page, 'pick-monster');
  await expect(dialog).toBeHidden();
  await expect(button).toHaveAccessibleName('Disaster: Monster');
  await expect(button.locator('[aria-hidden=true]').first()).toBeVisible();
  expect(await read(page)).toMatchObject({ phase: 'ready', frame: 0, look: null, disaster: 'monster' });
  await label(page);
  await expect(d(page, 'shake')).toHaveCSS('background-color', 'rgb(90, 45, 130)');
  expect(await d(page, 'dock').getByRole('button').evaluateAll(bs => bs.filter(b => getComputedStyle(b).backgroundColor === 'rgb(90, 45, 130)').length)).toBe(1);
});
test('AC-S5-08: Cancel, Escape and Back each close only the chooser', async ({ page }) => {
  await start(page, build.url());
  for (const how of ['Cancel', 'Escape', 'Back']) {
    await press(page, 'disaster');
    await expect(d(page, 'pick-monster')).toBeFocused();
    await expect(d(page, 'pick-monster')).toHaveAttribute('aria-pressed', 'true');
    if (how === 'Escape') await page.keyboard.press('Escape');
    else if (how === 'Back') await press(page, 'back');
    else await d(page, 'disasters').getByRole('button', { name: 'Cancel' }).click();
    await expect(d(page, 'disasters')).toBeHidden();
    await expect(d(page, 'disaster')).toBeFocused();
    expect(await read(page)).toMatchObject({ disaster: 'monster', frame: 0 });
  }
});
test('AC-S5-08: ready, traffic warning, thumping, next strength and first break use monster words', async ({ page }) => {
  await start(page, build.url());
  const strip = d(page, 'status');
  await expect(strip).toContainText('Ready · Severe monster');
  await press(page, 'traffic');
  await expect(strip).toContainText('Traffic off.');
  await expect(strip).not.toContainText(/quake/i);
  await press(page, 'traffic');
  await shake(page); await step(page, 1);
  await label(page, true);
  await expect(strip).toContainText('Severe monster · Thumping');
  await press(page, 'extreme');
  await expect(strip).toContainText('Now: Severe · Next: Extreme');
  await step(page, 110);
  const b = (await read(page)).firstBreak!;
  await expect(strip).toContainText('First break: ' + b.name);
  expect(await marks(page)).toMatchObject([{ id: b.piece, colour: '#b34f00', edge: '#ffffff' }]);
});
test('AC-S5-08: while settling the strip waits for traffic and the chooser still opens', async ({ page }) => {
  await start(page, build.url());
// Revised 2026-12-26 (the monster goes at frame 330 and the car finishes at 331, which ends the run held; the user agreed)
  await shake(page, 'strong'); await step(page, 330);
  await expect(d(page, 'status')).toContainText('Monster gone · Waiting for the car to cross');
  await pick(page, 'quake');
  await expect(d(page, 'shake')).toHaveText('Shake again');
});
test('AC-S5-05: disabled call remains focusable at 40%, changing choice cannot interrupt Rumble', async ({ page }) => {
  await start(page, build.url());
  await shake(page, 'strong'); await step(page, 65);
  const button = d(page, 'shake');
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(button).toHaveCSS('opacity', '0.4');
  await button.focus(); await expect(button).toBeFocused();
  await press(page, 'extreme');
  await button.dispatchEvent('click');
  await pick(page, 'quake'); await button.dispatchEvent('click');
  await step(page, 160);
  expect(await read(page)).toMatchObject({ strength: 'strong', monster: { look: 'rumble', lift: 0, x: 7 } });
  await step(page, 105);
  await expect(button).toBeEnabled();
});
test('AC-S5-09: Aim exposes a native range with half-metre keys and real road ends', async ({ page }) => {
  await start(page, build.url());
  expect((await read(page)).spot.shown).toBe(false);
  await press(page, 'aim');
  await expect(d(page, 'aim')).toHaveAttribute('aria-pressed', 'true');
  const slider = d(page, 'aim-slider');
  await expect(slider).toHaveAccessibleName('Where the monster thumps');
  for (const [attr, value] of Object.entries({ type: 'range', min: '0', max: '12', step: '0.5', 'aria-valuetext': '7 of 12 metres along the road' }))
    await expect(slider).toHaveAttribute(attr, value);
  for (const [key, at] of [['ArrowRight', 7.5], ['ArrowLeft', 7], ['Home', 0], ['End', 12]] as const) {
    await slider.press(key);
    await expect(slider).toHaveValue(String(at));
    expect((await read(page)).spot).toMatchObject({ at, shown: true, aiming: true, seed: null });
  }
  // Revised 2026-12-27 (S11: pressing Aim again changes nothing; Random turns aiming off; the user agreed)
  await press(page, 'aim');
  await expect(slider).toBeVisible();
  await press(page, 'new-spot');
  await expect(slider).toBeHidden();
  expect((await read(page)).spot.shown).toBe(false);
});
// Revised 2026-12-27 (S11: New spot is Random pressed while chosen; the user agreed)
test('AC-S5-09: Random again advances a restored ring without firing and Earthquake hides it', async ({ page }) => {
  await start(page, build.url());
  await card(page); await page.clock.runFor(550); await press(page, 'restore');
  await press(page, 'new-spot');
  expect(await read(page)).toMatchObject({ frame: 0, spot: { at: 8, shown: true, moves: false } });
  await pick(page, 'quake');
  for (const id of ['aim', 'aim-slider', 'new-spot']) await expect(d(page, id)).toBeHidden();
  expect((await read(page)).spot.shown).toBe(false);
  await clickAt(page, { x: 3, y: 0 });
  await pick(page);
  expect((await read(page)).spot).toMatchObject({ at: 8, aiming: false, shown: true });
});
for (const touch of [true, false]) test.describe(touch ? 'touch' : 'mouse', () => {
  test.use({ hasTouch: touch });
  test('AC-S5-09: scene input rounds the next target, leaving this visit, replay and card alone', async ({ page }) => {
    await start(page, build.url());
    const aim = async (x: number) => {
      const pt = await toScreen(page, { x, y: 0 });
      if (touch) await page.touchscreen.tap(pt.x, pt.y);
      else await page.mouse.click(pt.x, pt.y);
    };
    await aim(6.87);
    expect((await read(page)).spot).toMatchObject({ at: 7, aiming: true, shown: true });
    await shake(page); await step(page, 70); await aim(3.4); await step(page, 35);
    expect(await read(page)).toMatchObject({ spot: { at: 3.5 }, monster: { x: 7 } });
    await step(page, 400);
    expect((await read(page)).replaying).toBe(true);
    await aim(5); expect((await read(page)).spot.at).toBe(3.5);
    await page.clock.runFor(900); await press(page, 'skip');
    await aim(5); expect((await read(page)).spot.at).toBe(3.5);
  });
});
for (const strength of ['strong', 'severe', 'extreme'] as const) test(`AC-S5-10: ${strength} rises, contacts three times and disappears`, async ({ page }) => {
  await start(page, build.url(), 'heavy');
  await shake(page, strength);
  const look = strength === 'extreme' ? 'rift' : 'rumble';
  await step(page, 33);
  const s = await read(page);
  expect(s.look).toBe(look);
  expect(s.monster!.up).toBeGreaterThan(0);
  expect(s.monster!.up).toBeLessThan(1);
  await noSelection(page);
  for (const n of [72, 60, 60]) {
    await step(page, n);
    expect((await read(page)).monster).toMatchObject({ look, x: 11.5, up: 1, lift: 0 });
  }
  await step(page, 105);
  expect((await read(page)).monster).toBeNull();
});
for (const reduced of [false, true]) test(`AC-S5-10: repeat the same break replay poses, reduced motion ${reduced}`, async ({ page }) => {
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page, build.url());
  await shake(page);
  const live = [];
  for (const n of [90, 12, 120]) { await step(page, n); live.push((await read(page)).monster); }
  await step(page, 200);
  for (let i = 0; i < 2; i++) {
    await expect(d(page, 'dock')).toBeHidden();
    await noSelection(page);
    if (reduced) {
      for (let j = 0; j < 3; j++) {
        if (j) await press(page, 'next-still');
        expect((await read(page)).monster).toEqual(live[j]);
      }
    } else {
      await page.clock.runFor(3220);
      expect((await read(page)).monster).toEqual(live[1]);
      expect(await marks(page)).toMatchObject([{ id: 'M2' }]);
    }
    if (reduced) await page.clock.runFor(850);
    await press(page, 'skip');
    await noSelection(page);
    if (!i) { await page.clock.runFor(550); await press(page, 'watch'); }
  }
});
test('AC-S5-11: held starter tries Severe at the same spot and a repeat after collapse keeps it', async ({ page }) => {
  await start(page, build.url());
  await card(page, 'strong');
  await expect(d(page, 'card')).toContainText('Strong monster · Road open');
  await expect(d(page, 'card-face')).toHaveAttribute('aria-hidden', 'true');
  await page.clock.runFor(550); await press(page, 'stronger'); await step(page, 105);
  expect(await read(page)).toMatchObject({ strength: 'severe', monster: { x: 7, look: 'rumble' } });
  await step(page, 500); await page.clock.runFor(900); await press(page, 'skip');
  expect((await read(page)).spot).toMatchObject({ shown: true, moves: false, at: 7 });
  await press(page, 'back'); await press(page, 'shake'); await step(page, 105);
  expect((await read(page)).monster?.x).toBe(7);
});
test('AC-S5-11: Try Extreme keeps the Severe spot, Rift stays out of the chooser', async ({ page }) => {
  await start(page, build.url(), 'heavy');
  const icon = async () => {
    await press(page, 'disaster');
    const value = await d(page, 'pick-monster').locator('[aria-hidden=true]').first().evaluate(e =>
      e instanceof HTMLCanvasElement ? e.toDataURL() : e.outerHTML);
    await page.keyboard.press('Escape');
    return value;
  };
  const before = await icon();
  await card(page, 'severe');
  await expect(d(page, 'card')).toContainText('Severe monster · Road open');
  const face = () => d(page, 'card-face').evaluate(e => e instanceof HTMLCanvasElement ? e.toDataURL() : e.outerHTML);
  const rumble = await face();
  await page.clock.runFor(550); await press(page, 'stronger'); await step(page, 105);
  expect((await read(page)).monster).toMatchObject({ x: 11.5, look: 'rift' });
  await step(page, 2200);
  await expect(d(page, 'card-face')).toHaveAttribute('aria-hidden', 'true');
  expect(await face()).not.toBe(rumble);
  await press(page, 'back');
  expect(await icon()).toEqual(before);
});
for (const [traffic, reduced] of [[true, false], [false, false], [false, true]]) {
  test(`AC-S5-11: Extreme paper plays once unless reduced, traffic ${traffic}, reduced ${reduced}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await start(page, build.url(), 'heavy');
    await card(page, 'extreme', traffic);
    const rain = page.getByTestId('celebration');
    expect((await read(page)).ending).toBe('held-extreme');
    await expect(rain).toHaveCount(reduced ? 0 : 1);
    await page.clock.runFor(2800);
    await expect(rain).toHaveCount(0);
    await press(page, 'watch'); await page.clock.runFor(900); await press(page, 'skip');
    await expect(rain).toHaveCount(0);
  });
}
test('AC-S5-11: Why names the monster and See it shows the disaster moment without a fist', async ({ page }) => {
  await start(page, build.url()); await why(page);
  // Revised 2026-12-30 (S19, the user agreed): the figures name the disasters.
  await expect(d(page, 'why-figures')).toContainText('Severe monster.');
  await expect(d(page, 'why-card')).toContainText('The monster thumped the road');
  await press(page, 'see-it');
  expect((await forces(page))?.source).toBe('disaster');
  await expect(page.getByTestId('forces-source')).toHaveText('Disaster moment');
  expect((await read(page)).monster).toBeNull();
});
test('AC-S5-11: Edit calls at the retained aim, and shelf changes keep Monster but reset the spot', async ({ page }) => {
  await start(page, build.url(), 'crossing');
  await clickAt(page, { x: 3, y: 0 }); await press(page, 'extreme'); await press(page, 'edit');
  await expect(d(page, 'dock')).toBeHidden();
  expect((await read(page)).monster).toBeNull();
  const button = page.getByTestId('test-start');
  await expect(button).toHaveText(/Call it!/);
  await expect(button).toHaveAccessibleName(call);
  await button.click(); await step(page, 105);
  expect(await read(page)).toMatchObject({ disaster: 'monster', strength: 'extreme', monster: { x: 3, look: 'rift' } });
  await press(page, 'restore');
  await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
  expect(await read(page)).toMatchObject({ disaster: 'monster', spot: { shown: false, at: 7, seed: 1 } });
});

// Revised 2026-12-26 (the user agreed: in Edit, Call it! always works)
test('AC-S5-05: Call it in Edit starts a full new visit, even when Edit was opened during one', async ({ page }) => {
  await start(page, build.url());
  await shake(page, 'strong'); await step(page, 90);
  await press(page, 'edit');
  expect((await read(page)).monster).toBeNull();
  const action = page.getByTestId('test-start');
  await expect(action).toHaveAccessibleName(call);
  await expect(action).toBeEnabled();
  await action.click();
  expect(await read(page)).toMatchObject({ phase: 'shaking', frame: 0, disaster: 'monster' });
  await step(page, 329);
  expect((await read(page)).monster).toMatchObject({ look: 'rumble' });
  await step(page, 1);
  expect((await read(page)).monster).toBeNull();
});
test('AC-S5-04: closing a held card advances the next call, Edit preserves the last spot and edits', async ({ page }) => {
  await start(page, build.url());
  await card(page, 'strong'); await press(page, 'back'); await press(page, 'shake'); await step(page, 105);
  expect((await read(page)).monster?.x).toBe(8);
  await step(page, 2200); await page.clock.runFor(550); await press(page, 'edit');
  await page.getByTestId('material-steel').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: -1 });
  await press(page, 'done-edit');
  expect(await read(page)).toMatchObject({ frame: 0, disaster: 'monster', strength: 'strong',
    tally: { pieces: 25, broken: 0 }, spot: { at: 8, moves: false, shown: true } });
  // Revised 2026-12-27 (S11: Reset is greyed after Edit, so call first; the edits still come back with it; the user agreed)
  await expect(d(page, 'restore')).toHaveAttribute('aria-disabled', 'true');
  await press(page, 'shake'); await step(page, 30);
  await press(page, 'restore');
  expect((await read(page)).tally.pieces).toBe(25);
});
test('AC-S5-11: leaving Destroy it resets the choice and the quake card has no face', async ({ page }) => {
  await start(page, build.url());
  await press(page, 'back');
  await page.getByTestId('sandbox-starter').click(); // Revised 2026-12-29 (M27 slice B)
  await expect(d(page, 'disaster')).toHaveAccessibleName('Disaster: Earthquake');
  await card(page, 'strong');
  await expect(d(page, 'card-face')).toHaveCount(0);
});
