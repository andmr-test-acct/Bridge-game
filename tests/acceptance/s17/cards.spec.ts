// S17 PR B (AC-S17-10): the end cards, confetti, the heavier vehicle, Why, the replays, and "Twist it!" in Edit's toolbar.
// "One truck" of a convoy has no probed fixture (both are taken on Heavy river), so only "the trucks" is checked here.
import { expect, test, type Page } from '@playwright/test';
import { clickAt, editor, useTestBuild } from '../../support/game';
import { controlBoxes, cutOff, expectSame } from '../m20/support/toolbar';
import { boot, list, menu, openRow, seed } from '../s01/ui';
import { card, choices, choose, d, enter, press, step, why } from '../s04/room';
import { drive, pickTornado, read, startTornado } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

const heading = (p: Page) => d(p, 'card').getByRole('heading');
const buttons = (p: Page) => d(p, 'card').getByRole('button');
/** How many lines the heading's words take (the face beside them doesn't count). */
const lines = (p: Page) => heading(p).evaluate((h) => {
  const tops = new Set<number>();
  for (const node of h.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) tops.add(Math.round(r.top));
  }
  return tops.size;
});

test('AC-S17-10: held with nothing taken: today\'s heading and buttons, the tornado\'s line, face and name', async ({ page }) => {
  await startTornado(page, build.url());
  await card(page, 'strong');
  await expect(heading(page)).toHaveText('Your bridge held!');
  await expect(d(page, 'card')).toContainText('Strong tornado · Road open.');
  await expect(d(page, 'card')).toHaveAccessibleName('Tornado result');
  await expect(d(page, 'card-face')).toBeVisible();
  await expect(d(page, 'card-face')).toHaveAttribute('aria-hidden', 'true');
  await expect(buttons(page)).toHaveText(['Try Severe', 'Try a truck', 'Watch the closest call', 'Edit']);
  await page.clock.runFor(550);
  await press(page, 'stronger');
  await step(page, 2);
  expect(await read(page)).toMatchObject({ disaster: 'tornado', strength: 'severe', look: 'tornado' });
});

test('AC-S17-10: held but the car taken: its heading, "Watch it fly", then "Try Extreme"', async ({ page }) => {
  await startTornado(page, build.url(), 'heavy');
  await drive(page, 'car'); // Revised 2026-12-30 (the user agreed): the saved Heavy river starts with the heavy truck.
  await card(page, 'severe');
  await expect(heading(page)).toHaveText("Your bridge held, but the car didn't!");
  await expect(d(page, 'card')).toContainText('Severe tornado · Road open.');
  await expect(buttons(page)).toHaveText(['Try Extreme', 'Try a truck', 'Watch it fly', 'Edit']);
  await page.clock.runFor(550);
  await press(page, 'watch');
  expect((await read(page)).replaying).toBe(true);
  await page.clock.runFor(900);
  await press(page, 'skip');
  await page.clock.runFor(550);
  await press(page, 'stronger');
  await step(page, 2);
  // Revised 2026-12-30 (S19, the user agreed): nothing broke, so it starts fresh.
  expect(await read(page)).toMatchObject({ disaster: 'tornado', strength: 'extreme', frame: 2 });
});

test('AC-S17-10: "Try a truck" calls the same tornado on a whole bridge with Traffic on', async ({ page }) => {
  await startTornado(page, build.url(), 'heavy');
  await card(page, 'severe', false);
  await page.clock.runFor(550);
  await press(page, 'heavier');
  await step(page, 2);
  expect(await read(page)).toMatchObject({ disaster: 'tornado', strength: 'severe', traffic: true, frame: 2 });
});

test('AC-S17-10: the heading names what was taken, and the longest is on one line at 1024', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await startTornado(page, build.url(), 'heavy');
  for (const [vehicle, name] of [['truck', 'the truck'], ['heavy-truck', 'the heavy truck'], ['monster-truck', 'the monster truck'], ['truck-convoy', 'the trucks']]) {
    await drive(page, vehicle);
    await card(page, 'extreme');
    await expect(heading(page)).toHaveText(`It held at Extreme, but ${name} didn't!`);
    expect(await lines(page), name).toBe(1);
    await expect(buttons(page).filter({ hasText: 'Watch it fly' })).toHaveCount(1);
    // Revised 2026-12-30 (S18: the next vehicle change makes the bridge whole; the card's Edit needs its guard; the user agreed)
    await page.clock.runFor(550);
  }
});

test('AC-S17-10: a fallen bridge keeps S4\'s card and "Watch again", whether or not the car was taken', async ({ page }) => {
  await startTornado(page, build.url());
  await card(page, 'severe');
  expect((await read(page)).ending).toMatch(/^(fell|cut)$/);
  await expect(heading(page)).toHaveText(/^(Down it came!|The road is cut)$/);
  await expect(d(page, 'card')).toContainText(/\d+ of \d+ pieces broke\./);
  await expect(buttons(page)).toHaveText(['Reset', 'Watch again', 'Edit', 'Why did it break?']);
  await page.clock.runFor(550);
  await press(page, 'watch');
  expect((await read(page)).replaying).toBe(true);
});

/** A held-extreme tornado on the saved Heavy river. */
async function heldExtreme(page: Page, traffic: boolean) {
  await startTornado(page, build.url(), 'heavy');
  await drive(page, 'car'); // Revised 2026-12-30 (the user agreed): the saved Heavy river starts with the heavy truck.
  await card(page, 'extreme', traffic);
  expect(await read(page)).toMatchObject({ disaster: 'tornado', strength: 'extreme', ending: 'held-extreme', traffic });
}

for (const [traffic, reduced] of [[true, false], [false, false], [true, true]] as const) {
  test(`AC-S17-10: held at Extreme, paper plays once unless reduced: traffic ${traffic}, reduced ${reduced}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await heldExtreme(page, traffic);
    await expect(heading(page)).toHaveText(traffic ? "It held at Extreme, but the car didn't!" : 'It held at Extreme!');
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

test('AC-S17-10: Why did it break? says it was the tornado, in S13\'s order', async ({ page }) => {
  await startTornado(page, build.url());
  await why(page, 'severe');
  const words = d(page, 'why-card').locator('p');
  await expect(words.nth(0)).toHaveText((await read(page)).firstBreak!.name);
  await expect(words.nth(1)).toContainText('The tornado lifted the road');
  await expect(words.nth(1)).toContainText('A bridge that is fine for ordinary traffic can still break when the wind lifts it this hard.');
  // Revised 2026-12-30 (S19, the user agreed): the figures name the disasters.
  await expect(d(page, 'why-figures')).toContainText('Severe tornado.');
});

test('AC-S17-10: Edit\'s "Twist it!" takes you back and calls a tornado at the chosen strength', async ({ page }) => {
  await startTornado(page, build.url());
  await press(page, 'extreme');
  await press(page, 'edit');
  expect((await read(page)).tornado).toBeNull();
  await expect(page.getByTestId('test-start')).toHaveText('Twist it!');
  await page.getByTestId('test-start').click();
  await step(page, 2);
  await expect(d(page, 'room')).toBeVisible();
  expect(await read(page)).toMatchObject({ disaster: 'tornado', strength: 'extreme', frame: 2 });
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
    test(`AC-S17-10: ${width}×${height}: "Twist it!" fits the widest Edit toolbar in Test's place and size`, async ({ page }) => {
      await boot(page, build.url(), seed([choices.arch]));
      await list(page);
      await openRow(page, 's1');
      const base = await widest(page);
      await page.getByTestId('cancel-placement').click();
      await menu(page);
      await list(page);
      await enter(page).click();
      await choose(page, 'Arch');
      await pickTornado(page);
      await press(page, 'edit');
      expectSame(await widest(page), base, 'Edit');
      expect(await cutOff(page)).toEqual([]);
      await expect(page.getByTestId('test-start')).toHaveText('Twist it!');
    });
  });
}
