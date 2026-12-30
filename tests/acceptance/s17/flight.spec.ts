// S17 PR B (AC-S17-09, the browser part): the carried vehicle in the game. Contract: tests/support/hook-s17.ts and browser.ts.
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnVehicles } from '../../support/hook-m14b';
import { d, forces, press, step, why } from '../s04/room';
import { onShow, read, startTornado, watch } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

test('AC-S17-09: on the starter at Severe the car flies from the frame it is picked up, for 3 s, and the card waits', async ({ page }) => {
  await startTornado(page, build.url());
  await press(page, 'shake');
  const seen = await watch(page, 180);
  expect(seen.every((s) => s.tornado!.flying.length === 0), 'nothing flies yet').toBe(true);
  const next = await watch(page, 30);
  const first = next.find((s) => s.tornado!.flying.length > 0)!;
  expect(Math.abs(first.frame - 191), 'picked up at 3.18 s').toBeLessThanOrEqual(2);
  expect(first.tornado!.flying).toHaveLength(1);
  expect(await drawnVehicles(page), 'drawn once').toHaveLength(1);
  const rest = await watch(page, first.frame + 120 - next.at(-1)!.frame);
  const high = rest.at(-1)!.tornado!.flying[0];
  expect(high.y - first.tornado!.flying[0].y, 'carried up').toBeGreaterThan(2);
  expect(await drawnVehicles(page)).toHaveLength(1);
  await expect(d(page, 'card')).toBeHidden();
  await step(page, 62);
  expect((await read(page)).tornado?.flying ?? []).toEqual([]);
  expect(await drawnVehicles(page), 'gone from the scene').toHaveLength(0);
});

test('AC-S17-09: the card shows only after the flight, and the replay flies it again', async ({ page }) => {
  await startTornado(page, build.url());
  await press(page, 'shake');
  await step(page, 2200);
  const s = await read(page);
  expect(s.replaying, 'fixture check: it fell').toBe(true);
  expect(s.frame).toBeGreaterThanOrEqual(191 + 180 - 2);
  let flew = 0;
  for (let i = 0; i < 40 && !flew; i++) {
    await page.clock.runFor(500);
    flew = (await onShow(page)).tornado?.flying.length ?? 0;
  }
  expect(flew).toBe(1);
});

test('AC-S17-09: nothing flies at Strong', async ({ page }) => {
  await startTornado(page, build.url());
  await press(page, 'strong');
  await press(page, 'shake');
  const seen = await watch(page, 300);
  expect(seen.every((s) => s.tornado !== null && s.tornado.flying.length === 0)).toBe(true);
});

test('AC-S17-09: with Reduce Motion there is no flight: the car fades out where it was', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startTornado(page, build.url());
  await press(page, 'shake');
  await step(page, 180);
  expect(await drawnVehicles(page)).toHaveLength(1);
  const seen = await watch(page, 60);
  expect(seen.every((s) => s.tornado!.flying.length === 0)).toBe(true);
  expect(await drawnVehicles(page), 'faded out').toHaveLength(0);
});

test('AC-S17-09: See it shows no car that was picked up before the first break', async ({ page }) => {
  await startTornado(page, build.url());
  await why(page, 'severe');
  await press(page, 'see-it');
  expect((await forces(page))?.source).toBe('disaster');
  await page.clock.runFor(50);
  expect(await drawnVehicles(page)).toHaveLength(0);
});
