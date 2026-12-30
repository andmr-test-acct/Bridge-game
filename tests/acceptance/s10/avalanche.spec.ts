// S10 PR B's last commit (AC-S10-10, and the avalanche's card of AC-S10-11): the avalanche at Extreme. It is the first thing to
// cut (AC-S10-13): if it goes, this file and avalanche-draw.test.ts go with it. Contract: tests/support/hook-s10.ts and browser.ts.
// Pixel checks use Reduce Motion, so no white flake is counted as lying snow. The lumps' look is for the play-test.
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { card, d, press, step } from '../s04/room';
import { read, share, startSnow, watch } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

const WHITE = '#ffffff';
/** Heavy river: the road runs from 0 to 20 m at height 0, and the goal flag stands at 21 m. */
const ROAD = { from: 0, to: 20 };
/** Just above the road, deeper than any cap reaches, and on the right bank past the flag. */
const BANK: [number, number, number, number] = [6, 0.6, 14, 0.85];
const RIGHT: [number, number, number, number] = [ROAD.to + 1.5, 0.6, ROAD.to + 2.5, 0.85];

async function extremeOnHeavy(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startSnow(page, build.url(), 'heavy');
  await press(page, 'traffic');
  await press(page, 'extreme');
  await press(page, 'shake');
}

test('AC-S10-10: the edge is where the weight is: it reaches the road at 1.5 s and the far end at 4.5 s', async ({ page }) => {
  await extremeOnHeavy(page);
  const seen = await watch(page, 420);
  for (const s of seen) {
    expect(s.event, `frame ${s.frame}`).not.toBeNull();
    if (s.event!.since! < 1.5) {
      expect(s.snow!.front === null || s.snow!.front <= ROAD.from + 0.1, `frame ${s.frame}: not yet on the road`).toBe(true);
    } else if (s.event!.since! > 1.55) {
      expect(s.snow!.front, `frame ${s.frame}`).not.toBeNull();
      expect(Math.abs(s.snow!.front! - (ROAD.from + s.event!.front * (ROAD.to - ROAD.from))), `frame ${s.frame}`).toBeLessThanOrEqual(0.1);
    }
  }
  const at = (since: number) => seen.find((s) => s.frame === Math.round(since * 60))!.snow!;
  expect(Math.abs(at(3).front! - 10), 'half way at 3 s, with Reduce Motion too').toBeLessThanOrEqual(0.2);
  expect(at(4.5).front).toBeCloseTo(ROAD.to, 1);
  expect(at(4.4).heap).toBe(0);
  expect(at(5.5).heap).toBe(1);
});

// Revised 2026-12-29 (the user, play-test): the snow carries on along the right bank; there's no heap by the flag.
test('AC-S10-10: deep snow lies on the road and the right bank, until the bridge is whole again', async ({ page }) => {
  await extremeOnHeavy(page);
  await step(page, 30);
  const before = { bank: await share(page, WHITE, BANK), right: await share(page, WHITE, RIGHT) };
  await step(page, 470); // 8.33 s: all of it has landed, and no card covers the scene yet
  expect((await share(page, WHITE, BANK)) - before.bank, 'the bank').toBeGreaterThan(0.5);
  expect((await share(page, WHITE, RIGHT)) - before.right, 'the right bank').toBeGreaterThan(0.5);
  await press(page, 'restore');
  expect((await read(page)).snow).toBeNull();
  expect(Math.abs((await share(page, WHITE, BANK)) - before.bank)).toBeLessThan(0.05);
});

// Revised 2026-12-29 (the user, play-test): what rolls in along the left bank stays there.
for (const [name, bridge, reduced] of [['holds', 'heavy', false], ['holds, Reduce Motion', 'heavy', true], ['is cut', 'starter', false]] as const) {
  test(`AC-S10-10: the snow on the left bank stays after the storm, until the bridge is whole again: the road ${name}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await startSnow(page, build.url(), bridge);
    await press(page, 'traffic');
    await press(page, 'extreme');
    const left = () => share(page, WHITE, [-2, 0.6, -0.5, 0.85]);
    const before = await left();
    await press(page, 'shake');
    // Held: past the 8 s. Cut: past the 4.5 s the avalanche takes, and before the replay.
    await step(page, bridge === 'heavy' ? 500 : 295);
    expect((await left()) - before).toBeGreaterThan(0.5);
    await press(page, 'restore');
    expect(Math.abs((await left()) - before)).toBeLessThan(0.05);
  });
}

// Revised 2026-12-29 (the user, play-test): one pile from bank to bank, with no line where the road starts or ends.
test('AC-S10-10: the banks and the road are one pile, with no line at either join', async ({ page }) => {
  await extremeOnHeavy(page);
  await step(page, 500);
  for (const x of [ROAD.from, ROAD.to]) expect(await share(page, WHITE, [x - 0.12, 0.25, x + 0.12, 0.85]), `at ${x} m`).toBeGreaterThan(0.98);
});

test('AC-S10-10: a Severe storm leaves no bank or heap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startSnow(page, build.url(), 'heavy');
  await press(page, 'traffic');
  const before = await share(page, WHITE, BANK);
  await press(page, 'shake');
  await step(page, 600);
  expect((await read(page)).snow).toMatchObject({ front: null, heap: 0 });
  expect((await share(page, WHITE, BANK)) - before).toBeLessThan(0.1);
});

// Probed 2026-12-29: the starter breaks at 1.60 s with the car, as the front arrives, and at 2.28 s with traffic off. Frames are
// counted to just short of each run's end (4.65 s and 5.02 s), so no card or replay covers the scene.
for (const [name, traffic, frames, broke] of [['car', true, 270, 1.6], ['off', false, 295, 2.28]] as const) {
  test(`AC-S10-10: traffic ${name}: with the road cut the front stops at the first gap, nothing hangs in the air and no heap grows`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await startSnow(page, build.url());
    if (!traffic) await press(page, 'traffic');
    await press(page, 'extreme');
    await press(page, 'shake');
    const seen = await watch(page, frames);
    expect(Math.abs((await read(page)).firstBreak!.frame / 60 - broke), 'fixture check').toBeLessThanOrEqual(0.03);
    const last = seen.at(-1)!;
    expect(last.replaying, 'fixture check: still live').toBe(false);
    expect(last.event!.front, 'fixture check: the recorded front is well along the road').toBeGreaterThan(0.9);
    expect(last.snow!.front, 'the drawn front is at the gap').not.toBeNull();
    expect(last.snow!.front!).toBeLessThan(9);
    const later = seen.filter((s) => s.frame >= 240).map((s) => s.snow!.front!);
    expect(Math.max(...later) - Math.min(...later), 'it stays there').toBeLessThan(0.5);
    for (const s of seen) expect(s.snow!.heap, `frame ${s.frame}`).toBe(0);
    // Revised 2026-12-29 (the user, play-test): nor does any snow reach the right bank (the starter's road ends at 12 m).
    expect(await share(page, WHITE, [13, 0.6, 14, 0.85])).toBeLessThan(0.1);
    // Where the bank would be past the gap: sky, not snow in the air.
    const gap = last.snow!.front!;
    expect(await share(page, WHITE, [gap + 1, 0.6, gap + 2, 0.85])).toBeLessThan(0.1);
  });
}

test('AC-S10-11: after Extreme the card says avalanche, with a heap for a face', async ({ page }) => {
  await startSnow(page, build.url(), 'heavy');
  const faceNow = async () => {
    const face = d(page, 'card-face');
    await expect(face).toBeVisible();
    await expect(face).toHaveAttribute('aria-hidden', 'true');
    return face.evaluate((e) => (e instanceof HTMLCanvasElement ? e.toDataURL() : e.outerHTML));
  };
  await card(page, 'severe', false);
  await expect(d(page, 'card')).toContainText('Severe snowstorm · Road open.');
  const flake = await faceNow();
  await page.clock.runFor(550);
  await expect(d(page, 'stronger')).toHaveText('Try Extreme');
  await press(page, 'stronger');
  await step(page, 2);
  expect(await read(page)).toMatchObject({ strength: 'extreme', look: 'avalanche' });
  await step(page, 700);
  // Revised 2026-12-30 (S19, the user agreed): the line names what came before.
  await expect(d(page, 'card')).toContainText('Extreme avalanche, after a severe snowstorm · Road open.');
  await expect(d(page, 'card')).toHaveAccessibleName('Avalanche result');
  expect(await faceNow()).not.toBe(flake);
});
