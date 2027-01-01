// S18 browser tests: the end card comes back, and what ends it (docs/acceptance/S18-keep-disaster.md, AC-S18-01 and 02).
// No new test IDs and no new hook methods. AC-S18-01's [Logic] part is checked here through getDestroyState(): the room
// that keeps the run has no DOM-free interface.
import { expect, test } from '@playwright/test';
import { design, useTestBuild } from '../../support/game';
import { list } from '../s01/ui';
import { card, choose, d, enter, press, scene, state, step, why } from '../s04/room';
import { pickSnow, read as snow } from '../s10/browser';
import { drive, startTornado } from '../s17/browser';
import { addPiece, done, estimate, fell, onCard, rain, seen, snapshot, toggle, whole } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

for (const back of ['done-edit', 'Escape', 'back']) {
  test(`AC-S18-01: after the card's Edit, ${back} brings back the same card and the same broken bridge`, async ({ page }) => {
    await scene(page, build.url());
    await fell(page);
    const before = await snapshot(page);
    await onCard(page, 'edit');
    expect((await design(page)).members, 'Edit shows the bridge whole').toHaveLength(24);
    await expect(d(page, 'card')).toBeHidden();
    if (back === 'Escape') await page.keyboard.press('Escape');
    else await press(page, back);
    expect(await snapshot(page)).toEqual(before);
  });
}

test('AC-S18-01: See it, then Back to Destroy it, brings back the card, and Why did it break? works again', async ({ page }) => {
  await scene(page, build.url());
  await fell(page);
  const before = await snapshot(page);
  await onCard(page, 'why');
  await press(page, 'see-it');
  await done(page);
  expect(await snapshot(page)).toEqual(before);
  await onCard(page, 'why');
  await expect(d(page, 'why-card')).toContainText(/car/i);
  await press(page, 'back');
  await onCard(page, 'watch');
  expect((await state(page))!.replaying).toBe(true);
  await page.clock.runFor(900);
  await press(page, 'skip');
  await onCard(page, 'restore');
  await whole(page);
});

test('AC-S18-01: the card closed with Back, then the dock\'s Edit: coming back shows it again', async ({ page }) => {
  await scene(page, build.url());
  await fell(page);
  const before = await snapshot(page);
  await press(page, 'back');
  await expect(d(page, 'card')).toBeHidden();
  await press(page, 'edit');
  await done(page);
  expect(await snapshot(page)).toEqual(before);
});

test('AC-S18-01: lying snow is still there when you come back', async ({ page }) => {
  await scene(page, build.url());
  await pickSnow(page);
  await card(page, 'strong');
  const before = await snapshot(page);
  const depth = (await snow(page)).snow!.depth;
  expect(depth, 'fixture check: snow lies').toBeGreaterThan(0);
  await onCard(page, 'edit');
  await done(page);
  expect(await snapshot(page)).toEqual(before);
  expect((await snow(page)).snow!.depth).toBe(depth);
});

test('AC-S18-01: a taken car stays taken, and the next try still works', async ({ page }) => {
  await startTornado(page, build.url(), 'heavy');
  await drive(page, 'car');
  await card(page, 'severe');
  await expect(d(page, 'card').getByRole('heading')).toHaveText("Your bridge held, but the car didn't!");
  const before = await snapshot(page);
  await onCard(page, 'edit');
  await done(page);
  expect(await snapshot(page)).toEqual(before);
  await onCard(page, 'stronger');
  await step(page, 2);
  // Revised 2026-12-30 (S19, the user agreed): nothing broke, so the stronger try starts fresh.
  expect(await state(page)).toMatchObject({ strength: 'extreme', frame: 2 });
});

test('AC-S18-01: no confetti plays again', async ({ page }) => {
  await scene(page, build.url(), 'crossing');
  await card(page, 'extreme');
  await expect(rain(page)).toBeVisible();
  await page.clock.runFor(3000);
  await onCard(page, 'edit');
  await done(page);
  await expect(d(page, 'card')).toBeVisible();
  await expect(rain(page)).toHaveCount(0);
});

test('AC-S18-01: Edit before the disaster has finished comes back to a whole bridge', async ({ page }) => {
  await scene(page, build.url());
  await press(page, 'shake');
  await step(page, 60);
  await press(page, 'edit');
  await done(page);
  await whole(page);
});

for (const change of ['a piece added', 'a piece added and undone', 'the vehicle changed and changed back']) {
  test(`AC-S18-02: ${change}: a whole bridge and a waiting car`, async ({ page }) => {
    await scene(page, build.url(), 'crossing');
    await card(page, 'extreme');
    await onCard(page, 'edit');
    if (change.startsWith('the vehicle')) {
      const picker = page.getByTestId('vehicle-picker');
      const was = await picker.inputValue();
      await picker.selectOption('truck');
      await picker.selectOption(was);
    } else {
      const count = (await design(page)).members.length;
      await addPiece(page);
      expect((await design(page)).members).toHaveLength(count + 1);
      if (change.endsWith('undone')) {
        await page.keyboard.press('Control+z');
        expect((await design(page)).members).toHaveLength(count);
      }
    }
    await done(page);
    await whole(page);
  });
}

for (const name of ['Shake it!', 'another bridge', 'a reload']) {
  test(`AC-S18-02: ${name} ends the kept run`, async ({ page }) => {
    await scene(page, build.url());
    await fell(page);
    await onCard(page, 'edit');
    if (name === 'Shake it!') {
      await page.getByTestId('test-start').click();
      await step(page, 2);
      expect(await state(page)).toMatchObject({ phase: 'shaking', ending: null, firstBreak: null });
      return;
    }
    await done(page);
    await expect(d(page, 'card'), 'first, the card is back').toBeVisible();
    await press(page, 'back');
    if (name === 'another bridge') {
      await choose(page, 'Two towers', true); // Revised 2027-01-01 (the user agreed)
      await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
    } else {
      await page.reload();
      await list(page);
      await enter(page).click();
    }
    await whole(page);
  });
}

test('AC-S18-02: Reset ends the card and the disaster moment', async ({ page }) => {
  await scene(page, build.url());
  await seen(page);
  await done(page);
  await onCard(page, 'restore');
  await press(page, 'edit');
  await toggle(page);
  await estimate(page);
  await done(page);
  await whole(page);
});

test('AC-S18-02: another disaster on the same run ends the earlier card and moment', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await why(page, 'extreme', false);
  await press(page, 'see-it');
  await expect(page.getByTestId('forces-source')).toHaveText('Disaster moment');
  await done(page);
  await expect(d(page, 'card'), 'the first card is back').toBeVisible();
  expect((await state(page))!.ending, 'fixture check: damaged, so the next one adds to it').toBe('damaged');
  await press(page, 'back');
  await press(page, 'shake');
  await step(page, 2200);
  if ((await state(page))!.replaying) {
    await page.clock.runFor(850);
    await press(page, 'skip');
  }
  await expect(d(page, 'card')).toBeVisible();
  const second = await snapshot(page);
  await press(page, 'back');
  await press(page, 'edit');
  await toggle(page);
  await estimate(page);
  await done(page);
  expect(await snapshot(page), 'the new card is the one kept').toEqual(second);
  await onCard(page, 'why');
  await press(page, 'see-it');
  await expect(page.getByTestId('forces-source')).toHaveText('Disaster moment');
});

test('AC-S18-02: after a change the disaster moment is gone, and stays gone', async ({ page }) => {
  await scene(page, build.url());
  await seen(page);
  await addPiece(page);
  await estimate(page);
  await done(page);
  await whole(page);
  await press(page, 'edit');
  await toggle(page);
  await estimate(page);
});
