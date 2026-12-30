// S10 PR B (AC-S10-07's screen part and AC-S10-08): the chooser, the dock and the words. Contract: tests/support/hook-s10.ts and
// browser.ts. New words: "Let it snow!" / "More snow"; the strip's "Severe snowstorm · Snowing" and "Snow settled · …".
import { expect, test, type Page } from '@playwright/test';
import { toScreen, useTestBuild } from '../../support/game';
import { card, d, press, scene, step } from '../s04/room';
import { stillBox } from '../s09/browser';
import { boxOf, expectOrder, linesBetween, QUAKE_LINES, QUAKE_ROW } from '../s11/support';
import { pickSnow, read, startSnow } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

/** No words on screen or in a label mention it. */
const mentions = (page: Page) => page.evaluate(() => {
  const labels = [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
  return /avalanche/i.test(`${document.body.innerText} ${labels}`);
});

test('AC-S10-07: there is no spot: a tap on the scene does nothing, and the big button shows it is not ready for 8 s', async ({ page }) => {
  await startSnow(page, build.url(), 'heavy');
  const tap = async () => {
    const at = await toScreen(page, { x: 3, y: 0 });
    await page.mouse.click(at.x, at.y);
  };
  await tap();
  expect((await read(page)).spot).toMatchObject({ aiming: false, shown: false });
  await press(page, 'traffic');
  await press(page, 'strong');
  await press(page, 'shake');
  await step(page, 90);
  await tap();
  expect((await read(page)).spot).toMatchObject({ aiming: false, shown: false });
  const button = d(page, 'shake');
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await press(page, 'extreme');
  await button.dispatchEvent('click');
  await step(page, 1);
  expect(await read(page)).toMatchObject({ frame: 91, strength: 'strong' });
  // Edit ends the visit's run, so its button always works.
  await press(page, 'edit');
  await page.getByTestId('test-start').click();
  await step(page, 1);
  expect(await read(page)).toMatchObject({ frame: 1, disaster: 'snow', strength: 'extreme' });
});

// S17 revision (2026-12-30: the chooser lists five, with Tornado last; the user agreed)
test('AC-S10-08: the chooser lists five, choosing fires nothing, and the icon is the same snowflake after Extreme', async ({ page }) => {
  await scene(page, build.url());
  await press(page, 'disaster');
  const picks = d(page, 'disasters').locator('[data-testid^=destroy-pick-]');
  expect(await picks.evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')))).toEqual(
    ['destroy-pick-quake', 'destroy-pick-monster', 'destroy-pick-rock', 'destroy-pick-snow', 'destroy-pick-tornado']);
  const item = d(page, 'pick-snow');
  await expect(item).toHaveRole('button');
  await expect(item).toHaveAccessibleName('Snowstorm');
  await expect(item).toHaveAttribute('aria-pressed', 'false');
  const icon = () => d(page, 'pick-snow').locator('[aria-hidden=true]').first();
  const picture = async () => {
    await expect(icon()).toBeVisible();
    const box = await stillBox(page, icon());
    expect(Math.min(box.width, box.height)).toBeGreaterThan(8);
    return icon().evaluate((e) => (e instanceof HTMLCanvasElement ? e.toDataURL() : e.outerHTML));
  };
  const before = await picture();
  await press(page, 'pick-snow');
  await expect(d(page, 'disasters')).toBeHidden();
  await expect(d(page, 'disaster')).toHaveAccessibleName('Disaster: Snowstorm');
  await expect(d(page, 'disaster')).toContainText('Snowstorm');
  expect(await read(page)).toMatchObject({ disaster: 'snow', phase: 'ready', frame: 0, look: null, snow: null });
  await card(page, 'extreme');
  await page.clock.runFor(550);
  await press(page, 'restore');
  await press(page, 'disaster');
  await expect(d(page, 'pick-snow')).toHaveAttribute('aria-pressed', 'true');
  expect(await picture(), 'the same icon at every strength').toBe(before);
});

test('AC-S10-08: the dock is the earthquake\'s; "Let it snow!", then "More snow" until the bridge is whole', async ({ page }) => {
  await startSnow(page, build.url(), 'heavy');
  await press(page, 'traffic');
  await expectOrder(page, QUAKE_ROW);
  expect(await linesBetween(page, QUAKE_ROW)).toEqual(QUAKE_LINES);
  for (const id of ['aim', 'new-spot', 'aim-slider']) await expect(d(page, id)).toBeHidden();
  const button = d(page, 'shake');
  await expect(button).toHaveText('Let it snow!');
  await press(page, 'strong');
  await press(page, 'shake');
  await step(page, 2);
  await expect(button).toHaveText('More snow');
  await step(page, 500); // still live: with traffic off it ends at 9 s
  await expect(button).toHaveText('More snow');
  await press(page, 'restore');
  await expect(button).toHaveText('Let it snow!');
});

test('AC-S10-08: the strip says ready, snowing, waiting and traffic off, and nothing mentions an avalanche before the card', async ({ page }) => {
  await startSnow(page, build.url());
  const strip = d(page, 'status');
  await expect(strip).toContainText('Ready · Severe snowstorm');
  await press(page, 'traffic');
  await expect(strip).toHaveText('Traffic off.');
  await press(page, 'traffic');
  await press(page, 'extreme');
  await expect(strip).toContainText('Ready · Extreme snowstorm');
  expect(await mentions(page)).toBe(false);
  await press(page, 'shake');
  await step(page, 1);
  await expect(strip).toContainText('Extreme snowstorm · Snowing');
  expect(await mentions(page)).toBe(false);
  await step(page, 130); // the first break is at 1.60 s
  await expect(strip).toContainText('First break: ' + (await read(page)).firstBreak!.name);
  expect(await mentions(page)).toBe(false);
});

test('AC-S10-08: once the snow has stopped on a road that holds, the strip waits for the car', async ({ page }) => {
  await startSnow(page, build.url());
  await press(page, 'strong');
  await press(page, 'shake');
  await step(page, 481);
  await expect(d(page, 'status')).toContainText('Snow settled · Waiting for the car to cross');
});

for (const [width, height, touch, dpr] of [[1024, 768, true, 2], [1180, 820, true, 2], [1280, 720, false, 1], [1280, 800, false, 1], [1366, 768, false, 1]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    test(`AC-S10-08: ${width}×${height}: one row at today's height with either button word, and the chooser fits without scrolling`, async ({ page }) => {
      await scene(page, build.url());
      await press(page, 'disaster');
      const chooser = d(page, 'disasters');
      // S17 revision (2026-12-30: the chooser lists five, with Tornado last; the user agreed)
      await expect(chooser.locator('[data-testid^=destroy-pick-]')).toHaveCount(5);
      await expect(chooser).toBeInViewport({ ratio: 0.99 });
      expect(await chooser.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)).toBe(true);
      await page.keyboard.press('Escape');
      await pickSnow(page);
      const fit = async (words: string) => {
        await expect(d(page, 'shake')).toHaveText(words);
        await expectOrder(page, QUAKE_ROW);
        expect(Math.abs((await boxOf(page, 'dock')).height - 60), "today's height").toBeLessThan(0.5);
        expect(await d(page, 'dock').evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
        for (const id of QUAKE_ROW) {
          const box = await boxOf(page, id);
          expect(Math.min(box.width, box.height), id).toBeGreaterThanOrEqual(44);
          expect(box.x + box.width, id).toBeLessThanOrEqual(width + 0.5);
          expect(await d(page, id).evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1), `${id} clipped`).toBe(true);
        }
      };
      await fit('Let it snow!');
      await press(page, 'shake');
      await step(page, 5);
      await fit('More snow');
    });
  });
}
