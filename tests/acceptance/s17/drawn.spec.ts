// S17 PR B (AC-S17-08, the browser part): the tornado in the game: the hook's values, the pixels, the order and the replay.
// Contract: tests/support/hook-s17.ts and draw.test.ts. The funnel's shape, the rubbish, the dust and the cow are for the
// play-test.
import { expect, test, type Page } from '@playwright/test';
import { toScreen, useTestBuild } from '../../support/game';
import { d, forces, press, step, why } from '../s04/room';
import { drive, onShow, order, pixels, read, startTornado, watch, type Seen } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

/** A box of the scene between two points in metres. */
async function worldBox(p: Page, left: number, bottom: number, right: number, top: number) {
  const a = await toScreen(p, { x: left, y: top });
  const b = await toScreen(p, { x: right, y: bottom });
  return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
}

test('AC-S17-08: the hook follows the recorded tornado: in from the right, over the road, out to the left', async ({ page }) => {
  await startTornado(page, build.url(), 'heavy');
  await press(page, 'traffic');
  expect((await read(page)).tornado).toBeNull();
  await press(page, 'strong');
  await press(page, 'shake');
  const seen = await watch(page, 482);
  const at = (frame: number) => seen.find((s) => s.frame === frame)!;
  for (const frame of [1, 60, 240, 440, 470]) {
    const s = at(frame);
    expect(s.event, `fixture check: frame ${frame} records it`).not.toBeNull();
    expect(Math.abs(s.tornado!.x - s.event!.x), `frame ${frame}`).toBeLessThanOrEqual(0.1);
  }
  // Heavy river's road runs from 0 to 20 m.
  expect(at(60).tornado!.x, 'before 1.5 s').toBeGreaterThan(22.9);
  expect(at(440).tornado!.x, 'after 7 s').toBeLessThan(-2.9);
  expect(at(1).tornado!.shown).toBeLessThan(at(240).tornado!.shown);
  expect(at(475).tornado!.shown).toBeLessThan(at(240).tornado!.shown);
  expect(Number(at(240).tornado!.arrows)).toBeGreaterThan(0);
  for (const frame of [60, 450]) expect(Number(at(frame).tornado!.arrows), `frame ${frame}`).toBe(0);
  expect(at(482).tornado, 'gone after 8 s').toBeNull();
});

test('AC-S17-08: the sky turns darker behind the bridge, and the stress colors still show', async ({ page }) => {
  await startTornado(page, build.url(), 'heavy');
  await press(page, 'traffic');
  // A patch of sky high over the near end of the road: the mean red, so a band passing barely matters.
  const bright = async () => {
    await page.clock.runFor(50);
    const clip = await worldBox(page, 1, 6, 3, 7);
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
  await step(page, 180); // the funnel is still to the right of the sample
  const extreme = (await read(page)).tornado!.sky;
  expect(before - (await bright()), 'the red channel drops').toBeGreaterThan(10);
  await step(page, 75); // the funnel is over the middle of the road
  await page.clock.runFor(50);
  expect(await pixels(page, '#43a047', await worldBox(page, 5, -0.5, 15, 5), 40), 'stress color through the funnel').toBeGreaterThan(50);
  await press(page, 'restore');
  expect((await read(page)).tornado).toBeNull();
  await press(page, 'strong');
  await press(page, 'shake');
  await step(page, 180);
  expect((await read(page)).tornado!.sky).toBeLessThan(extreme);
});

test('AC-S17-08: the body is drawn behind the bridge, the front in front, and the first-break outline over everything', async ({ page }) => {
  // The heavy truck isn't taken at Severe, and breaks the starter at about 1.8 s: a break, a vehicle and the funnel at once.
  await startTornado(page, build.url());
  await drive(page, 'heavy-truck');
  await press(page, 'shake');
  await step(page, 240);
  await page.clock.runFor(50);
  expect((await read(page)).firstBreak, 'fixture check: something broke').not.toBeNull();
  const drawn = await order(page);
  const at = (name: string) => {
    expect(drawn, `${name} is drawn`).toContain(name);
    return drawn.indexOf(name);
  };
  for (const over of ['road-members', 'vehicles', 'web-members']) {
    expect(at('tornado-body'), `body under ${over}`).toBeLessThan(at(over));
    expect(at('tornado'), `front over ${over}`).toBeGreaterThan(at(over));
  }
  expect(at('fix-marks')).toBeGreaterThan(at('tornado'));
});

for (const reduced of [false, true]) {
  test(`AC-S17-08: a replay shows the same tornado as the live frame, reduced motion ${reduced}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await startTornado(page, build.url());
    await press(page, 'shake');
    const live: Seen[] = await watch(page, 560);
    expect((await read(page)).replaying, 'fixture check: the bridge fell and its replay began').toBe(true);
    const shows: Awaited<ReturnType<typeof onShow>>[] = [];
    for (let i = 0; i < 3; i++) {
      if (i) {
        if (reduced) await press(page, 'next-still');
        else await page.clock.runFor(2000);
      }
      shows.push(await onShow(page));
    }
    let checked = 0;
    for (const now of shows) {
      if (!now.event) continue;
      const then = live.find((s) => s.event?.since === now.event!.since)!;
      expect(then, 'the live run had this frame').toBeTruthy();
      expect({ ...now.tornado!, flying: [] }).toEqual({ ...then.tornado!, flying: [] });
      expect(now.tornado!.flying).toEqual(then.tornado!.flying);
      if (reduced) expect(Number(now.tornado!.rubbish)).toBe(0);
      checked++;
    }
    expect(checked, 'moments with the tornado were compared').toBeGreaterThan(1);
    if (reduced) expect(new Set(live.flatMap((s) => (s.tornado ? [s.tornado.turn] : []))).size, 'the bands never turn').toBe(1);
  });
}

test('AC-S17-08: no tornado is drawn in Edit, in Force Analysis or in See it', async ({ page }) => {
  await startTornado(page, build.url());
  await why(page, 'severe');
  await press(page, 'see-it');
  expect((await forces(page))?.source).toBe('disaster');
  expect((await read(page)).tornado).toBeNull();
  await page.clock.runFor(50);
  expect(await order(page)).not.toContain('tornado');
  await press(page, 'done-edit');
  await expect(d(page, 'room')).toBeVisible();
  // Revised 2026-12-30 (S18: close the end card that came back; the user agreed)
  await press(page, 'back');
  await press(page, 'shake');
  await step(page, 120);
  expect((await read(page)).tornado, 'fixture check: it is back').not.toBeNull();
  await press(page, 'edit');
  expect((await read(page)).tornado).toBeNull();
});
