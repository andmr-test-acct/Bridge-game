// S10 PR B (AC-S10-11): the end cards, confetti, the heavier vehicle, Why, and "Let it snow!" in Edit's toolbar. The avalanche's
// card words and face are in avalanche.spec.ts, as they are cut with it (AC-S10-13). Contract: browser.ts.
import { expect, test, type Page } from '@playwright/test';
import { clickAt, editor, useTestBuild } from '../../support/game';
import { controlBoxes, cutOff, expectSame } from '../m20/support/toolbar';
import { boot, list, menu, openRow, seed } from '../s01/ui';
import { card, choices, choose, d, enter, press, step, why } from '../s04/room';
import { pickSnow, read, recordedSnow, startSnow } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

test('AC-S10-11: a held Strong card names the snowstorm, shows a snowflake, and Try Severe calls on the snowy bridge', async ({ page }) => {
  await startSnow(page, build.url());
  await card(page, 'strong');
  await expect(d(page, 'card')).toContainText('Strong snowstorm · Road open.');
  await expect(d(page, 'card')).toHaveAccessibleName('Snowstorm result');
  await expect(d(page, 'card-face')).toBeVisible();
  await expect(d(page, 'card-face')).toHaveAttribute('aria-hidden', 'true');
  await expect(d(page, 'card')).not.toContainText(/avalanche/i);
  await page.clock.runFor(550);
  await expect(d(page, 'stronger')).toHaveText('Try Severe');
  await press(page, 'stronger');
  await step(page, 2);
  expect(await read(page)).toMatchObject({ disaster: 'snow', strength: 'severe', look: 'snow' });
  const snow = (await recordedSnow(page))!;
  expect(snow.pile, 'the earlier snow is still there').toBeGreaterThanOrEqual(0.2);
  expect(snow.since).toBeCloseTo(2 / 60, 6);
});

test('AC-S10-11: "Try a truck" calls the same storm on a whole, snow-free bridge with Traffic on', async ({ page }) => {
  await startSnow(page, build.url());
  await card(page, 'strong');
  await page.clock.runFor(550);
  await expect(d(page, 'heavier')).toHaveText('Try a truck');
  await press(page, 'heavier');
  await step(page, 2);
  expect(await read(page)).toMatchObject({ disaster: 'snow', strength: 'strong', traffic: true, frame: 2 });
  expect((await recordedSnow(page))!.pile, 'no earlier snow').toBeLessThan(0.01);
});

/** A held-extreme storm on the saved Heavy river. With traffic, it crosses with the car, set in Edit. */
async function heldExtreme(page: Page, traffic: boolean) {
  await startSnow(page, build.url(), 'heavy');
  if (traffic) {
    await press(page, 'edit');
    await page.getByTestId('vehicle-picker').selectOption('car');
    await press(page, 'done-edit');
  }
  await card(page, 'extreme', traffic);
  expect(await read(page)).toMatchObject({ disaster: 'snow', strength: 'extreme', ending: 'held-extreme', traffic });
}

for (const [traffic, reduced] of [[true, false], [false, false], [false, true]] as const) {
  test(`AC-S10-11: held at Extreme, paper plays once unless reduced: traffic ${traffic}, reduced ${reduced}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await heldExtreme(page, traffic);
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

test('AC-S10-11: Why did it break? says it was the snow, in S13\'s order, and See it opens the disaster moment', async ({ page }) => {
  await startSnow(page, build.url());
  await why(page, 'severe');
  const words = d(page, 'why-card').locator('p');
  await expect(words.nth(0)).toHaveText('The road was stretched too far and snapped.');
  await expect(words.nth(1)).toHaveText("Snow piled up on every piece while the bridge was carrying the car. A bridge that is fine for ordinary traffic can still break when there's this much extra weight.");
  // Revised 2026-12-30 (S19, the user agreed): the figures name the disasters.
  await expect(d(page, 'why-figures')).toContainText('Severe snowstorm.');
  await press(page, 'see-it');
  expect(await page.evaluate(() => (window.__bridgeTest as unknown as { getForces(): { source: string } | null }).getForces()?.source)).toBe('disaster');
});

/** The accessible name the button must have with the words it shows. */
async function editButton(page: Page) {
  const button = page.getByTestId('test-start');
  if ((await button.innerText()).trim() === 'Snow!') await expect(button).toHaveAccessibleName('Snow! Let it snow');
  else await expect(button).toHaveText('Let it snow!');
  return button;
}

test('AC-S10-11: Edit\'s "Let it snow!" takes you back and starts a storm at the chosen strength', async ({ page }) => {
  await startSnow(page, build.url());
  await press(page, 'extreme');
  await press(page, 'edit');
  expect((await read(page)).snow).toBeNull();
  await (await editButton(page)).click();
  await step(page, 2);
  await expect(d(page, 'room')).toBeVisible();
  expect(await read(page)).toMatchObject({ disaster: 'snow', strength: 'extreme', frame: 2 });
  expect((await recordedSnow(page))!.since).toBeCloseTo(2 / 60, 6);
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
    test(`AC-S10-11: ${width}×${height}: "Let it snow!" fits the widest Edit toolbar in Test's place and size`, async ({ page }) => {
      await boot(page, build.url(), seed([choices.arch]));
      await list(page);
      await openRow(page, 's1');
      const base = await widest(page);
      await page.getByTestId('cancel-placement').click();
      await menu(page);
      await list(page);
      await enter(page).click();
      await choose(page, 'Arch');
      await pickSnow(page);
      await press(page, 'edit');
      expectSame(await widest(page), base, 'Edit');
      expect(await cutOff(page)).toEqual([]);
      await editButton(page);
    });
  });
}
