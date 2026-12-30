// S17 PR B (AC-S17-07): the chooser, the dock and the words. Contract: tests/support/hook-s17.ts and browser.ts. New words:
// "Twist it!" / "Twist again"; the strip's "Severe tornado · Here it comes", "The tornado took …" and "Tornado gone · …".
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { card, d, press, scene, step } from '../s04/room';
import { boxOf, expectOrder, linesBetween, QUAKE_LINES, QUAKE_ROW } from '../s11/support';
import { drive, pickTornado, read, startTornado, stillBox } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

/** No words on screen or in a label mention the cow. */
const mentionsCow = (page: Page) => page.evaluate(() => {
  const labels = [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
  return /\bcow\b|surprise/i.test(`${document.body.innerText} ${labels}`);
});

test('AC-S17-07: the chooser lists five, choosing fires nothing, and the icon is the same funnel after Extreme', async ({ page }) => {
  await scene(page, build.url());
  await press(page, 'disaster');
  const picks = d(page, 'disasters').locator('[data-testid^=destroy-pick-]');
  expect(await picks.evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')))).toEqual(
    ['destroy-pick-quake', 'destroy-pick-monster', 'destroy-pick-rock', 'destroy-pick-snow', 'destroy-pick-tornado']);
  const item = d(page, 'pick-tornado');
  await expect(item).toHaveRole('button');
  await expect(item).toHaveAccessibleName('Tornado');
  await expect(item).toHaveAttribute('aria-pressed', 'false');
  const icon = () => d(page, 'pick-tornado').locator('[aria-hidden=true]').first();
  const picture = async () => {
    await expect(icon()).toBeVisible();
    const box = await stillBox(page, icon());
    expect(Math.min(box.width, box.height)).toBeGreaterThan(8);
    return icon().evaluate((e) => (e instanceof HTMLCanvasElement ? e.toDataURL() : e.outerHTML));
  };
  const before = await picture();
  await press(page, 'pick-tornado');
  await expect(d(page, 'disasters')).toBeHidden();
  await expect(d(page, 'disaster')).toHaveAccessibleName('Disaster: Tornado');
  await expect(d(page, 'disaster')).toContainText('Tornado');
  expect(await read(page)).toMatchObject({ disaster: 'tornado', phase: 'ready', frame: 0, look: null, tornado: null });
  await card(page, 'extreme');
  await page.clock.runFor(550);
  await press(page, 'restore');
  await press(page, 'disaster');
  await expect(d(page, 'pick-tornado')).toHaveAttribute('aria-pressed', 'true');
  expect(await picture(), 'the same icon at every strength').toBe(before);
});

test('AC-S17-07: the dock is the earthquake\'s; "Twist it!", then "Twist again" until the bridge is whole', async ({ page }) => {
  await startTornado(page, build.url(), 'heavy');
  await press(page, 'traffic');
  await expectOrder(page, QUAKE_ROW);
  expect(await linesBetween(page, QUAKE_ROW)).toEqual(QUAKE_LINES);
  for (const id of ['aim', 'new-spot', 'aim-slider']) await expect(d(page, id)).toBeHidden();
  const button = d(page, 'shake');
  await expect(button).toHaveText('Twist it!');
  await press(page, 'strong');
  await press(page, 'shake');
  await step(page, 2);
  await expect(button).toHaveText('Twist again');
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await step(page, 500); // still live: with traffic off it ends at 9 s
  await expect(button).toHaveText('Twist again');
  await press(page, 'restore');
  await expect(button).toHaveText('Twist it!');
});

test('AC-S17-07: the strip says ready, here it comes, waiting for the car and traffic off, and never gives the cow away', async ({ page }) => {
  await startTornado(page, build.url());
  const strip = d(page, 'status');
  await expect(strip).toContainText('Ready · Severe tornado');
  await press(page, 'traffic');
  await expect(strip).toHaveText('Traffic off.');
  await press(page, 'traffic');
  await press(page, 'extreme');
  await expect(strip).toContainText('Ready · Extreme tornado');
  expect(await mentionsCow(page)).toBe(false);
  await press(page, 'shake');
  await step(page, 1);
  await expect(strip).toContainText('Extreme tornado · Here it comes');
  expect(await mentionsCow(page)).toBe(false);
  await press(page, 'restore');
  await press(page, 'strong');
  await press(page, 'shake');
  await step(page, 481);
  await expect(strip).toContainText('Tornado gone · Waiting for the car to cross');
  expect((await read(page)).firstBreak, 'fixture check: nothing broke').toBeNull();
});

test('AC-S17-07: "The tornado took the car", from the pick-up to the end of the run', async ({ page }) => {
  await startTornado(page, build.url(), 'heavy');
  await drive(page, 'car'); // Revised 2026-12-30 (the user agreed): the saved Heavy river starts with the heavy truck.
  const strip = d(page, 'status');
  await press(page, 'shake');
  await step(page, 180);
  await expect(strip).not.toContainText('took');
  await step(page, 60); // picked up at 3.90 s
  await expect(strip).toContainText('The tornado took the car');
  await step(page, 260);
  await expect(strip).toContainText('The tornado took the car');
  await expect(strip).not.toContainText('Waiting');
});

test('AC-S17-07: a convoy: "took a truck" for one, "took the trucks" for both', async ({ page }) => {
  await startTornado(page, build.url(), 'heavy');
  await drive(page, 'truck-convoy');
  await press(page, 'shake');
  const said: string[] = [];
  for (let i = 0; i < 48 && !said.some((s) => s.includes('took the trucks')); i++) {
    await step(page, 10);
    said.push(await d(page, 'status').innerText());
  }
  const one = said.findIndex((s) => s.includes('The tornado took a truck'));
  const both = said.findIndex((s) => s.includes('The tornado took the trucks'));
  expect(one, 'one first').toBeGreaterThanOrEqual(0);
  expect(both, 'then both').toBeGreaterThan(one);
});

for (const [width, height, touch, dpr] of [[1024, 768, true, 2], [1180, 820, true, 2], [1280, 720, false, 1], [1280, 800, false, 1], [1366, 768, false, 1]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    test(`AC-S17-07: ${width}×${height}: all five in one row, nothing cut off or to scroll, and the dock keeps today's height`, async ({ page }) => {
      await scene(page, build.url());
      await press(page, 'disaster');
      const chooser = d(page, 'disasters');
      const picks = chooser.locator('[data-testid^=destroy-pick-]');
      await expect(picks).toHaveCount(5);
      await expect(chooser).toBeInViewport({ ratio: 0.99 });
      expect(await chooser.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)).toBe(true);
      expect((await stillBox(page, chooser)).width).toBeCloseTo(620, 0);
      const boxes = await Promise.all((await picks.all()).map((p) => stillBox(page, p)));
      for (const box of boxes) expect(Math.abs(box.y - boxes[0].y), 'one row').toBeLessThan(0.5);
      for (const pick of await picks.all()) expect(await pick.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1), await pick.innerText()).toBe(true);
      await page.keyboard.press('Escape');
      await pickTornado(page);
      const fit = async (words: string) => {
        await expect(d(page, 'shake')).toHaveText(words);
        await expectOrder(page, QUAKE_ROW);
        expect(Math.abs((await boxOf(page, 'dock')).height - 60), "today's height").toBeLessThan(0.5);
        expect(await d(page, 'dock').evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
        for (const id of QUAKE_ROW) {
          const box = await boxOf(page, id);
          expect(Math.min(box.width, box.height), id).toBeGreaterThanOrEqual(43.99);
          expect(box.x + box.width, id).toBeLessThanOrEqual(width + 0.5);
          expect(await d(page, id).evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1), `${id} clipped`).toBe(true);
        }
      };
      await fit('Twist it!');
      await press(page, 'shake');
      await step(page, 5);
      await fit('Twist again');
    });
  });
}
