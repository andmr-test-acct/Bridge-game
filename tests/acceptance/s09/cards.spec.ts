// S9 PR B: the end cards, the face, confetti, Why, and "Drop it!" in Edit's toolbar. Contract: browser.ts; the card face keeps
// "destroy-card-face", and the Edit button keeps "test-start".
import { expect, test, type Page } from '@playwright/test';
import { clickAt, editor, useTestBuild } from '../../support/game';
import { controlBoxes, cutOff, expectSame } from '../m20/support/toolbar';
import { boot, list, menu, openRow, seed } from '../s01/ui';
import { card, choices, choose, d, enter, forces, press, step, why } from '../s04/room';
import { pickRock, pixels, read, startRock, stillBox, strengthName } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));
const DROP = 'Drop it! Drop the rocks';

const face = async (page: Page) => {
  const f = d(page, 'card-face');
  await expect(f).toBeVisible();
  await expect(f).toHaveAttribute('aria-hidden', 'true');
  return {
    html: await f.evaluate((e) => (e instanceof HTMLCanvasElement ? e.toDataURL() : e.outerHTML)),
    brown: await pixels(page, '#5e4222', await stillBox(page, f), 40),
  };
};

test('AC-S9-11: a held Strong card names the rock fall, shows rocks, and Try Severe drops them on the same spot', async ({ page }) => {
  await startRock(page, build.url());
  await card(page, 'strong');
  await expect(d(page, 'card')).toContainText('Strong rock fall · Road open');
  await expect(d(page, 'card')).toHaveAccessibleName('Rock fall result');
  await expect(d(page, 'card')).not.toContainText(/meteor/i);
  expect((await face(page)).brown).toBeGreaterThan(30);
  await page.clock.runFor(550);
  await expect(d(page, 'stronger')).toHaveText('Try Severe');
  await press(page, 'stronger');
  await step(page, 2);
  expect(await read(page)).toMatchObject({ disaster: 'rock', strength: 'severe', look: 'rocks', spot: { at: 7 }, rocks: { meteor: false, ring: { x: 7 } } });
});

test('AC-S9-11: Severe held, Try Extreme, then "Extreme meteor" with the meteor\'s face', async ({ page }) => {
  await startRock(page, build.url(), 'rail');
  await card(page, 'severe');
  await expect(d(page, 'card')).toContainText('Severe rock fall · Road open');
  const rocks = await face(page);
  expect(rocks.brown).toBeGreaterThan(30);
  const at = (await read(page)).spot.at;
  await page.clock.runFor(550);
  await expect(d(page, 'stronger')).toHaveText('Try Extreme');
  await press(page, 'stronger');
  await step(page, 2);
  expect(await read(page)).toMatchObject({ look: 'meteor', rocks: { meteor: true, ring: { x: at } } });
  await step(page, 2200);
  await expect(d(page, 'card')).toContainText('Extreme meteor · Road open');
  await expect(d(page, 'card')).toHaveAccessibleName('Meteor result');
  expect((await face(page)).html).not.toBe(rocks.html);
});

for (const [traffic, reduced] of [[true, false], [false, false], [false, true]] as const) {
  test(`AC-S9-11: held at Extreme, paper plays once unless reduced: traffic ${traffic}, reduced ${reduced}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await startRock(page, build.url(), 'rail');
    await card(page, 'extreme', traffic);
    expect((await read(page)).ending).toBe('held-extreme');
    await expect(d(page, 'card')).toContainText('Extreme meteor · Road open');
    const rain = page.getByTestId('celebration');
    await expect(rain).toHaveCount(reduced ? 0 : 1);
    await page.clock.runFor(2800);
    await expect(rain).toHaveCount(0);
    await press(page, 'watch');
    await page.clock.runFor(900);
    await press(page, 'skip');
    await expect(rain).toHaveCount(0);
  });
}

for (const [strength, during, why_] of [
  // Revised 2026-12-30 (S19, the user agreed): the figures name the disaster.
  ['severe', 'Severe rock fall.', 'Falling rocks hit the bridge while it was carrying the car.'],
  ['extreme', 'Extreme meteor.', 'A meteor hit the bridge while it was carrying the car.'],
] as const) {
  test(`AC-S9-11: ${strengthName(strength)}: Why says what hit it, and See it opens the disaster moment`, async ({ page }) => {
    await startRock(page, build.url());
    await why(page, strength);
    await expect(d(page, 'why-card')).toContainText(during);
    await expect(d(page, 'why-card')).toContainText(why_);
    await press(page, 'see-it');
    expect((await forces(page))?.source).toBe('disaster');
  });
}

test('AC-S9-11: Edit\'s "Drop it!" drops rocks at your aim and the chosen strength', async ({ page }) => {
  await startRock(page, build.url(), 'crossing');
  await clickAt(page, { x: 3, y: 0 });
  await press(page, 'extreme');
  await press(page, 'edit');
  expect((await read(page)).rocks).toBeNull();
  const button = page.getByTestId('test-start');
  await expect(button).toHaveText('Drop it!');
  await expect(button).toHaveAccessibleName(DROP);
  await button.click();
  await step(page, 2);
  expect(await read(page)).toMatchObject({ disaster: 'rock', strength: 'extreme', look: 'meteor', rocks: { meteor: true, ring: { x: 3 } } });
  await press(page, 'restore');
  await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
  expect(await read(page)).toMatchObject({ disaster: 'rock', spot: { shown: false, at: 7, seed: 1 } });
});

test('AC-S9-11: leaving Destroy it goes back to Earthquake', async ({ page }) => {
  await startRock(page, build.url());
  await press(page, 'back');
  await page.getByTestId('sandbox-starter').click(); // Revised 2026-12-29 (M27 slice B)
  await expect(d(page, 'disaster')).toHaveAccessibleName('Disaster: Earthquake');
});

async function widest(page: Page) {
  const picker = page.getByTestId('vehicle-picker');
  const longest = await picker.evaluate((e) => [...(e as HTMLSelectElement).options].sort((a, b) => b.text.length - a.text.length)[0].value);
  await picker.selectOption(longest);
  if (!(await editor(page)).mirror) await page.getByTestId('mirror-toggle').click();
  await page.getByTestId('material-steel').click();
  await clickAt(page, { x: 0, y: 0 });
  await expect(page.getByTestId('cancel-placement')).toBeVisible();
  await expect(page.locator('.toolbar [data-testid^=material-]:visible')).toHaveCount(5);
  return controlBoxes(page);
}
for (const [width, height, touch] of [[1366, 768, false], [1280, 720, false], [1024, 768, true]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch });
    test(`AC-S9-11: ${width}×${height}: "Drop it!" fits the widest Edit toolbar in Test's place and size`, async ({ page }) => {
      await boot(page, build.url(), seed([choices.arch]));
      await list(page);
      await openRow(page, 's1');
      const base = await widest(page);
      await page.getByTestId('cancel-placement').click();
      await menu(page);
      await list(page);
      await enter(page).click();
      await choose(page, 'Arch');
      await pickRock(page);
      await press(page, 'edit');
      expectSame(await widest(page), base, 'Edit');
      expect(await cutOff(page)).toEqual([]);
      await expect(page.getByTestId('test-start')).toHaveAccessibleName(DROP);
    });
  });
}
