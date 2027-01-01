// S10 PR B (AC-S10-09, the browser part): the snow in the game: the hook's values, the pixels and the replay.
// Contract: tests/support/hook-s10.ts and draw.test.ts. Caps thinning with slope, and following a bending piece, are
// for the play-test: the hook gives no per-piece shape.
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { d, forces, press, step, why } from '../s04/room';
import { pixels, read, share, startSnow, watch, worldBox, type Seen } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

const EDGE = '#8fa6c8';
const WHITE = '#ffffff';
const order = (page: Page) => page.evaluate(() => (window.__bridgeTest as unknown as { getDrawOrder(): string[] }).getDrawOrder());

test('AC-S10-09: the hook follows the recorded snow, and after it stops the caps stay with no flakes or grey sky', async ({ page }) => {
  await startSnow(page, build.url(), 'heavy');
  await press(page, 'traffic');
  expect((await read(page)).snow).toBeNull();
  await press(page, 'strong');
  await press(page, 'shake');
  const seen = await watch(page, 481);
  const at = (frame: number) => seen.find((s) => s.frame === frame)!;
  expect(at(240).event, 'fixture check: it is snowing').toMatchObject({ since: 4 });
  expect(at(240).snow!.flakes).toBeGreaterThan(0);
  expect(at(240).snow!.flakes).toBeLessThanOrEqual(300);
  expect(at(240).snow!.sky).toBeGreaterThan(at(12).snow!.sky);
  expect(at(360).snow!.depth).toBeGreaterThan(at(60).snow!.depth);
  expect(at(481).snow).toMatchObject({ sky: 0, flakes: 0, heap: 0, front: null });
  expect(at(481).snow!.depth).toBeGreaterThan(0.1);
});

// Revised 2026-12-29 (the user, play-test): on a bare bridge the flakes fall before any cap shows.
test('AC-S10-09: a storm on a bare bridge shows no caps for 0.6 s, then grows them; snow already there never shrinks', async ({ page }) => {
  await startSnow(page, build.url(), 'heavy');
  await press(page, 'traffic');
  await press(page, 'strong');
  await press(page, 'shake');
  const first = await watch(page, 481);
  const at = (seen: Seen[], frame: number) => seen.find((s) => s.frame === frame)!.snow!;
  for (const frame of [1, 12, 36]) expect(at(first, frame).depth, `frame ${frame}`).toBe(0);
  expect(at(first, 24).flakes, 'it is already snowing').toBeGreaterThan(0);
  expect(at(first, 72).depth).toBeGreaterThan(0);
  expect(at(first, 120).depth, 'caught up: the pile alone sets it').toBeCloseTo(0.335 * (0.2 / 3) ** 0.3, 3);
  const lying = at(first, 481).depth;
  await press(page, 'shake');
  const second = await watch(page, 120);
  for (const s of second) expect(s.snow!.depth, `second storm, frame ${s.frame}`).toBeGreaterThanOrEqual(lying);
});

test('AC-S10-09: the sky turns greyer while it snows', async ({ page }) => {
  await startSnow(page, build.url(), 'heavy');
  await press(page, 'traffic');
  // A patch of sky high over the road; the mean brightness, so flakes barely matter.
  const bright = async () => {
    await page.clock.runFor(50);
    // Revised 2027-01-01 (M36, the car's view; the user agreed): lower, as 6 to 7 m is now behind the top bar and strip.
    const clip = await worldBox(page, 1, 3.5, 3, 4.5);
    const shot = await page.screenshot({ clip });
    return page.evaluate(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(image, 0, 0);
      const { data } = ctx.getImageData(0, 0, image.width, image.height);
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += data[i];
      return sum / (data.length / 4);
    }, `data:image/png;base64,${shot.toString('base64')}`);
  };
  const before = await bright();
  await press(page, 'extreme');
  await press(page, 'shake');
  await step(page, 240);
  expect((await read(page)).snow!.sky).toBeGreaterThan(0.5);
  expect(before - (await bright()), 'the red channel drops').toBeGreaterThan(15);
});

test('AC-S10-09: caps lie on the pieces, the stress colour still shows, and they go with Reset', async ({ page }) => {
  await startSnow(page, build.url(), 'heavy');
  await press(page, 'traffic');
  const bridge = async () => {
    await page.clock.runFor(50);
    const clip = await worldBox(page, 0, -0.5, 20, 6);
    return { snow: await pixels(page, EDGE, clip, 20), green: await pixels(page, '#43a047', clip, 24) };
  };
  const before = await bridge();
  await press(page, 'severe');
  await press(page, 'shake');
  await step(page, 500);
  const after = await bridge();
  expect(after.snow - before.snow, "the caps' edge").toBeGreaterThan(150);
  expect(after.green, 'stress colour below the caps').toBeGreaterThan(100);
  await press(page, 'restore');
  expect((await read(page)).snow).toBeNull();
  expect((await bridge()).snow - before.snow).toBeLessThan(30);
});

test('AC-S10-09: the snow is drawn over the bridge and vehicle, under the first-break outline', async ({ page }) => {
  await startSnow(page, build.url());
  await press(page, 'shake');
  await step(page, 200);
  await page.clock.runFor(50);
  expect((await read(page)).firstBreak, 'fixture check: something broke').not.toBeNull();
  const drawn = await order(page);
  const snow = drawn.indexOf('snow');
  expect(snow).toBeGreaterThan(-1);
  for (const under of ['road-members', 'vehicles', 'web-members']) {
    expect(drawn.indexOf(under), `${under} is drawn`).toBeGreaterThan(-1);
    expect(snow, `snow over ${under}`).toBeGreaterThan(drawn.indexOf(under));
  }
  expect(drawn.indexOf('fix-marks'), 'the outline over the snow').toBeGreaterThan(snow);
});

for (const reduced of [false, true]) {
  test(`AC-S10-09: the first break's replay shows the same snow each time, reduced motion ${reduced}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await startSnow(page, build.url());
    await press(page, 'shake');
    const live: Seen[] = await watch(page, 340);
    const moment = (await read(page)).firstBreak!.frame;
    const at = (frame: number) => live.find((s) => s.frame === frame)!.snow;
    for (const frame of [moment - 12, moment, moment + 120]) expect(at(frame), `live frame ${frame}`).not.toBeNull();
    expect(at(moment)!.flakes === 0).toBe(reduced);
    expect(at(moment)!.depth).toBeGreaterThan(0);
    await step(page, 400);
    expect((await read(page)).replaying).toBe(true);
    if (reduced) {
      for (const [j, frame] of [moment - 12, moment, moment + 120].entries()) {
        if (j) await press(page, 'next-still');
        expect((await read(page)).snow, `still ${j + 1}`).toEqual(at(frame));
      }
    } else {
      await page.clock.runFor(3220);
      expect((await read(page)).snow).toEqual(at(moment));
    }
  });
}

test('AC-S10-09: snow still shows during a later disaster on the same bridge', async ({ page }) => {
  await startSnow(page, build.url(), 'heavy');
  await press(page, 'traffic');
  await press(page, 'strong');
  await press(page, 'shake');
  await step(page, 500); // still live: with traffic off it ends at 9 s
  const depth = (await read(page)).snow!.depth;
  await press(page, 'restore');
  expect((await read(page)).snow, 'whole again').toBeNull();
  await press(page, 'shake');
  await step(page, 481);
  await press(page, 'disaster');
  await press(page, 'pick-quake');
  await press(page, 'shake');
  await step(page, 30);
  expect(await read(page)).toMatchObject({ look: null, snow: { depth, flakes: 0, sky: 0 } });
  expect(await share(page, WHITE, [0, -0.2, 20, 5]), 'and it is on the canvas').toBeGreaterThan(0.01);
});

test('AC-S10-09: no snow is drawn in Edit, in Force Analysis or in See it', async ({ page }) => {
  await startSnow(page, build.url());
  await why(page, 'severe');
  expect((await read(page)).snow, 'fixture check: the run had snow').not.toBeNull();
  await press(page, 'see-it');
  expect((await forces(page))?.source).toBe('disaster');
  expect((await read(page)).snow).toBeNull();
  await page.clock.runFor(50);
  expect(await order(page)).not.toContain('snow');
  await press(page, 'done-edit');
  await expect(d(page, 'room')).toBeVisible();
  // Revised 2026-12-30 (S18: the end card is back, past its guard; the user agreed)
  await page.clock.runFor(550);
  await press(page, 'edit');
  expect((await read(page)).snow).toBeNull();
});
