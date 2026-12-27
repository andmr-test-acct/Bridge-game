// S9 PR B: the rocks and the meteor in the game: the hook's bodies, the pixels, and the replay. Contract: tests/support/hook-s09.ts.
import { expect, test, type Page } from '@playwright/test';
import { toScreen, useTestBuild } from '../../support/game';
import { d, forces, press, step, why } from '../s04/room';
import { pixels, read, startRock, watch, type Seen } from './browser';
import { launch } from '../../../src/physics/events/rock';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

const COLOUR = { rock: '#5e4222', meteor: '#8a76a0' };
/** The pixels of a colour in a square of `side` metres round a point. */
async function around(page: Page, at: { x: number; y: number }, side: number, colour: string) {
  const a = await toScreen(page, { x: at.x - side / 2, y: at.y + side / 2 });
  const b = await toScreen(page, { x: at.x + side / 2, y: at.y - side / 2 });
  return pixels(page, colour, { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y });
}

for (const [strength, size] of [['strong', 0.4], ['severe', 0.6], ['extreme', 0.7]] as const) {
  test(`AC-S9-10: ${strength}: the bodies are drawn ${size} m across on the physics' bottom, land, and are gone by 5.5 s`, async ({ page }) => {
    // The meteor's bridge keeps its road, so the run doesn't break off early.
    await startRock(page, build.url(), strength === 'severe' ? 'starter' : 'rail');
    await press(page, strength);
    await press(page, 'shake');
    const seen = await watch(page, 329);
    const bodies = launch(strength, (await read(page)).spot.at, 1);
    expect(seen[0].rocks!.bodies).toHaveLength(bodies.length);
    let checked = 0;
    for (const s of seen) {
      if (s.replaying) break;
      expect(s.rocks, `frame ${s.frame}`).not.toBeNull();
      expect(s.rocks!.meteor).toBe(strength === 'extreme');
      for (const [k, b] of s.rocks!.bodies.entries()) {
        expect(b.size).toBe(size);
        const physics = s.event!.bodies[k];
        expect(b.hit).toBe(physics.hit);
        if (!b.shown || physics.hit !== null) continue;
        expect(b.x).toBeCloseTo(physics.x, 2);
        expect(b.y - size / 2, 'drawn bottom on the body\'s bottom').toBeCloseTo(physics.y - bodies[k].r, 2);
        checked++;
      }
    }
    expect(checked, 'bodies were seen in flight').toBeGreaterThan(20);
    const landed = seen.filter((s) => !s.replaying && s.rocks!.bodies[0].hit !== null);
    expect(landed.length, 'the first one lands').toBeGreaterThan(0);
    expect(Math.abs(landed[0].frame / 60 - (strength === 'extreme' ? 1.59 : 1.3))).toBeLessThanOrEqual(0.05);
    if (strength !== 'severe') {
      // The road held: the visit is over on the next frame.
      await step(page, 2);
      expect((await read(page)).rocks).toBeNull();
    }
  });
}

test('AC-S9-10: the meteor stays drawn for at least 15 frames after it first strikes', async ({ page }) => {
  await startRock(page, build.url(), 'rail');
  await press(page, 'extreme');
  await press(page, 'shake');
  const seen = await watch(page, 140);
  const first = seen.findIndex((s) => s.rocks?.bodies[0].hit != null);
  expect(first).toBeGreaterThan(80);
  for (let i = first; i <= first + 15; i++) expect(seen[i].rocks!.bodies[0].shown, `${i - first} frames after contact`).toBe(true);
});

for (const [strength, colour] of [['severe', COLOUR.rock], ['extreme', COLOUR.meteor]] as const) {
  test(`AC-S9-10: ${strength}: the falling ${strength === 'extreme' ? 'meteor' : 'rock'} is on the canvas in its colour, and gone when the bridge is reset`, async ({ page }) => {
    await startRock(page, build.url());
    await press(page, strength);
    await press(page, 'shake');
    await step(page, strength === 'extreme' ? 88 : 55);
    await page.clock.runFor(20);
    const body = (await read(page)).rocks!.bodies[0];
    expect(body.shown).toBe(true);
    expect(body.hit).toBeNull();
    const with_ = await around(page, body, body.size * 0.8, colour);
    await press(page, 'restore');
    await page.clock.runFor(50);
    expect((await read(page)).rocks).toBeNull();
    expect(with_ - (await around(page, body, body.size * 0.8, colour))).toBeGreaterThan(20);
  });
}

for (const reduced of [false, true]) {
  test(`AC-S9-10: the first break's replay shows the same rocks each time, reduced motion ${reduced}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await startRock(page, build.url());
    await press(page, 'shake');
    const live: Seen[] = await watch(page, 215);
    const moment = (await read(page)).firstBreak!.frame;
    const at = (frame: number) => live.find((s) => s.frame === frame)!.rocks;
    for (const frame of [moment - 12, moment, moment + 120]) expect(at(frame), `live frame ${frame}`).not.toBeNull();
    await step(page, 400);
    for (let i = 0; i < 2; i++) {
      expect((await read(page)).replaying).toBe(true);
      if (reduced) {
        for (const [j, frame] of [moment - 12, moment, moment + 120].entries()) {
          if (j) await press(page, 'next-still');
          expect((await read(page)).rocks, `still ${j + 1}`).toEqual(at(frame));
        }
        await page.clock.runFor(850);
      } else {
        await page.clock.runFor(3220);
        expect((await read(page)).rocks).toEqual(at(moment));
      }
      await press(page, 'skip');
      if (!i) {
        await page.clock.runFor(550);
        await press(page, 'watch');
      }
    }
  });
}

test('AC-S9-10: See it shows the disaster moment with no rocks, in Force Analysis and in Edit', async ({ page }) => {
  await startRock(page, build.url());
  await why(page);
  await press(page, 'see-it');
  expect((await forces(page))?.source).toBe('disaster');
  await expect(page.getByTestId('forces-source')).toHaveText('Disaster moment');
  await expect(d(page, 'dock')).toBeHidden();
  expect((await read(page)).rocks).toBeNull();
});
