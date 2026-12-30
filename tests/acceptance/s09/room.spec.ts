// S9 PR B: the chooser, the dock, the words, the warning, the ring and Aim. Contract: tests/support/hook-s09.ts and browser.ts.
// New words: the status strip "Severe rock fall" / "Look out above" / "Rock fall over"; the slider "Where the rocks fall"; the canvas
// "Bridge and the rock fall".
import { expect, test, type Page } from '@playwright/test';
import { toScreen, useTestBuild } from '../../support/game';
import { card, d, press, scene, shake, step } from '../s04/room';
import { boxes, expectOrder, hasArrow, linesBetween, MONSTER_LINES, MONSTER_ROW, QUAKE_ROW } from '../s11/support';
import { dropLabel, pickRock, pixels, read, startRock, stillBox, watch } from './browser';
import { launch } from '../../../src/physics/events/rock';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

const ROCK = '#5e4222';
const TRAIL = '#ff74c8';
const tap = async (page: Page, x: number) => {
  const at = await toScreen(page, { x, y: 0 });
  await page.mouse.click(at.x, at.y);
};

test('AC-S9-07: during a visit the big button shows it isn\'t ready and takes no call; Edit\'s Drop it! starts afresh', async ({ page }) => {
  await startRock(page, build.url());
  await shake(page, 'strong');
  await step(page, 90);
  const button = d(page, 'shake');
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(button).toHaveCSS('opacity', '0.4');
  await press(page, 'extreme');
  await button.dispatchEvent('click');
  await step(page, 1);
  expect(await read(page)).toMatchObject({ frame: 91, strength: 'strong', look: 'rocks', rocks: { meteor: false } });
  // As "Call it!" (revised 2026-12-26): Edit ends the visit's run, so its button always works.
  await press(page, 'edit');
  await page.getByTestId('test-start').click();
  await step(page, 1);
  expect(await read(page)).toMatchObject({ frame: 1, disaster: 'rock', strength: 'extreme', look: 'meteor' });
});

// S10 revision (2026-12-29: the chooser lists four, with Snowstorm last; the user agreed)
// S17 revision (2026-12-30: the chooser lists five, with Tornado last; the user agreed)
test('AC-S9-08: the chooser lists Earthquake, Monster, Rock fall, Snowstorm and Tornado; choosing fires nothing; the icon is rocks, never the meteor', async ({ page }) => {
  await scene(page, build.url(), 'starter');
  await press(page, 'disaster');
  const picks = d(page, 'disasters').locator('[data-testid^=destroy-pick-]');
  await expect(picks).toHaveCount(5);
  expect(await picks.evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')))).toEqual(['destroy-pick-quake', 'destroy-pick-monster', 'destroy-pick-rock', 'destroy-pick-snow', 'destroy-pick-tornado']);
  const item = d(page, 'pick-rock');
  await expect(item).toHaveRole('button');
  await expect(item).toHaveAccessibleName('Rock fall');
  await expect(item).toHaveAttribute('aria-pressed', 'false');
  const icon = () => d(page, 'pick-rock').locator('[aria-hidden=true]').first();
  await expect(icon()).toBeVisible();
  const picture = async () => {
    const box = await stillBox(page, icon());
    expect(await pixels(page, ROCK, box, 40), 'brown rocks').toBeGreaterThan(20);
    expect(await pixels(page, TRAIL, box, 40), 'no pink meteor').toBe(0);
    return icon().evaluate((e) => (e instanceof HTMLCanvasElement ? e.toDataURL() : e.outerHTML));
  };
  const before = await picture();
  await press(page, 'pick-rock');
  await expect(d(page, 'disasters')).toBeHidden();
  await expect(d(page, 'disaster')).toHaveAccessibleName('Disaster: Rock fall');
  await expect(d(page, 'disaster')).toContainText('Rock fall');
  expect(await read(page)).toMatchObject({ disaster: 'rock', phase: 'ready', frame: 0, look: null, rocks: null });
  await card(page, 'extreme');
  await page.clock.runFor(550);
  await press(page, 'restore');
  await press(page, 'disaster');
  await expect(d(page, 'pick-rock')).toHaveAttribute('aria-pressed', 'true');
  expect(await picture(), 'the same icon after a meteor').toBe(before);
});

test('AC-S9-08: S11\'s dock, with "Drop the rocks!" then "More rocks" until Reset, never "meteor"', async ({ page }) => {
  await startRock(page, build.url());
  await expectOrder(page, MONSTER_ROW);
  expect(await linesBetween(page, MONSTER_ROW)).toEqual(MONSTER_LINES);
  expect(await hasArrow(page, 'disaster')).toBe(true);
  await expect(d(page, 'aim')).toHaveText('Aim');
  await expect(d(page, 'new-spot')).toHaveText('Random');
  await expect(d(page, 'restore')).toHaveText('Reset');
  for (const strength of ['strong', 'severe', 'extreme']) {
    await press(page, strength);
    await dropLabel(page);
    await expect(d(page, 'dock')).not.toContainText(/meteor/i);
    await press(page, 'shake');
    await step(page, 2);
    await dropLabel(page, true);
    await expect(d(page, 'dock')).not.toContainText(/meteor/i);
    await press(page, 'restore');
    await dropLabel(page);
  }
});

test('AC-S9-08: the strip says ready, look out above, the next strength, the first break and traffic off, never "meteor"', async ({ page }) => {
  await startRock(page, build.url());
  const strip = d(page, 'status');
  await expect(strip).toContainText('Ready · Severe rock fall');
  await press(page, 'traffic');
  await expect(strip).toHaveText('Traffic off.');
  await press(page, 'traffic');
  await press(page, 'shake');
  await step(page, 1);
  await expect(strip).toContainText('Severe rock fall · Look out above');
  await press(page, 'extreme');
  await expect(strip).toContainText('Now: Severe · Next: Extreme');
  await step(page, 100);
  const broken = (await read(page)).firstBreak!;
  await expect(strip).toContainText('First break: ' + broken.name);
  await press(page, 'restore');
  await press(page, 'shake');
  await step(page, 2);
  await expect(strip).toContainText('Extreme rock fall · Look out above');
  await expect(strip).not.toContainText(/meteor/i);
});

test('AC-S9-08: once the rocks are over the strip waits for the car', async ({ page }) => {
  await startRock(page, build.url());
  await shake(page, 'strong');
  await step(page, 330);
  await expect(d(page, 'status')).toContainText('Rock fall over · Waiting for the car to cross');
});

for (const [width, height, touch, dpr] of [[1024, 768, true, 2], [1280, 720, false, 1]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    test(`AC-S9-08: ${width}×${height}: one row, 44 px targets, Aim off and on, both big button words`, async ({ page }) => {
      await startRock(page, build.url());
      const fit = async (again: boolean) => {
        await expectOrder(page, MONSTER_ROW);
        for (const box of await boxes(page, MONSTER_ROW)) {
          expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width + 0.5);
        }
        expect(await d(page, 'dock').evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
        for (const button of await d(page, 'dock').getByRole('button').all())
          expect(await button.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1), 'words clipped').toBe(true);
        await dropLabel(page, again);
      };
      await fit(false);
      await press(page, 'aim');
      await fit(false);
      await press(page, 'shake');
      await step(page, 5);
      await fit(true);
      await press(page, 'new-spot');
      await fit(true);
    });
  });
}

for (const [strength, lands] of [['severe', 3.1], ['extreme', 1.6]] as const) {
  test(`AC-S9-09: ${strength}: the ring and the warning show at once, and the warning goes at ${lands} s`, async ({ page }) => {
    await startRock(page, build.url());
    expect((await read(page)).rocks).toBeNull();
    await press(page, strength);
    await press(page, 'shake');
    await step(page, 1);
    const at = (await read(page)).spot.at;
    expect(await read(page)).toMatchObject({ spot: { shown: true }, rocks: { meteor: strength === 'extreme', warning: true, ring: { x: at } } });
    const frame = Math.round(lands * 60);
    await step(page, frame - 6 - 1);
    expect((await read(page)).rocks!.warning, 'just before the last landing').toBe(true);
    await step(page, 12);
    expect((await read(page)).rocks!.warning, 'just after it').toBe(false);
  });
}

test('AC-S9-09: the meteor\'s path is pink, and with Reduce Motion there is none', async ({ page }) => {
  // The sky over the road, where the meteor comes in.
  const sky = async () => {
    const [a, b] = [await toScreen(page, { x: 0, y: 5 }), await toScreen(page, { x: 12, y: 0.5 })];
    return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
  };
  const pink = async () => {
    await press(page, 'traffic');
    const clip = await sky();
    const before = await pixels(page, TRAIL, clip, 40);
    await press(page, 'extreme');
    await press(page, 'shake');
    await step(page, 45);
    await page.clock.runFor(50);
    return (await pixels(page, TRAIL, clip, 40)) - before;
  };
  await startRock(page, build.url());
  expect(await pink(), 'a pink dashed path and trail').toBeGreaterThan(30);
  await press(page, 'restore');
  await press(page, 'traffic');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await pink(), 'no path or trail').toBeLessThanOrEqual(5);
  expect((await read(page)).rocks, 'the meteor still comes').toMatchObject({ warning: true, bodies: [{ shown: true }] });
});

test('AC-S9-09: the ring stays at the road\'s built height after the road is cut', async ({ page }) => {
  await startRock(page, build.url());
  await press(page, 'shake');
  const seen = await watch(page, 240);
  const cut = (await read(page)).firstBreak!.frame;
  expect(cut, 'fixture check: the road is cut while the rocks fall').toBeLessThan(100);
  for (const s of seen) {
    expect(s.rocks, `frame ${s.frame}`).not.toBeNull();
    expect(s.rocks!.ring.x).toBe(7);
    expect(Math.abs(s.rocks!.ring.y), `ring height at frame ${s.frame}`).toBeLessThanOrEqual(0.01);
  }
});

test('AC-S9-09: Aim and Random work for rock fall, the slider is "Where the rocks fall", and Earthquake hides it all', async ({ page }) => {
  await startRock(page, build.url());
  await press(page, 'aim');
  const slider = d(page, 'aim-slider');
  await expect(slider).toHaveAccessibleName('Where the rocks fall');
  await expect(slider).toHaveAttribute('aria-valuetext', '7 of 12 metres along the road');
  await slider.press('ArrowRight');
  expect((await read(page)).spot).toMatchObject({ at: 7.5, shown: true, aiming: true });
  await press(page, 'new-spot');
  await expect(slider).toBeHidden();
  expect((await read(page)).spot).toMatchObject({ aiming: false, shown: false });
  await press(page, 'aim');
  await press(page, 'disaster');
  await press(page, 'pick-quake');
  await expectOrder(page, QUAKE_ROW);
  for (const id of ['aim', 'aim-slider', 'new-spot']) await expect(d(page, id)).toBeHidden();
  expect(await read(page)).toMatchObject({ rocks: null, spot: { shown: false } });
  await pickRock(page);
  await expect(slider).toBeVisible();
});

test('AC-S9-09: a tap during a visit moves the ring for the next press; the rocks already falling stay', async ({ page }) => {
  await startRock(page, build.url());
  await press(page, 'shake');
  await step(page, 40);
  await tap(page, 3.1);
  await step(page, 1);
  const s = await read(page);
  expect(s.spot).toMatchObject({ at: 3, aiming: true });
  expect(s.rocks).toMatchObject({ warning: true, ring: { x: 3 } });
  // The third rock hasn't set off yet, so it is still where the old spot put it.
  expect(s.rocks!.bodies[2].x, 'still aimed at 7 m').toBeCloseTo(launch('severe', 7, 1)[2].x, 6);
  const [seen] = await watch(page, 1);
  expect(seen.event).toMatchObject({ aim: 7 });
});
