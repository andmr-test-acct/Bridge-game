// AC-S19-01 and 02: a stronger try of the same disaster starts on a whole bridge when nothing has broken.
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { back, car, cars, choose, d, finish, fresh, go, line, next, press, run, saved, scene, spot, stacked, state, step } from './support';

const build = useTestBuild();

test('AC-S19-01: Strong, then Severe, starts fresh', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'quake', 'strong');
  expect((await state(page))!.tally.broken, 'fixture check: nothing broke').toBe(0);
  fresh(await next(page, 'quake', 'severe'));
  expect(await state(page)).toMatchObject({ strength: 'severe' });
});

test('AC-S19-01: only a press stronger than every earlier one starts fresh', async ({ page }) => {
  await saved(page, build.url(), 'l02');
  await car(page);
  await run(page, 'quake', 'severe');
  stacked(await next(page, 'quake', 'strong'));
  await finish(page);
  stacked(await next(page, 'quake', 'severe'));
  await finish(page);
  expect((await state(page))!.tally, 'fixture check: nothing broke').toMatchObject({ broken: 0, loose: 0 });
  fresh(await next(page, 'quake', 'extreme'));
});

test('AC-S19-01: after another disaster, a stronger one adds to the bridge', async ({ page }) => {
  await saved(page, build.url(), 'l02');
  await car(page);
  await run(page, 'quake', 'strong');
  stacked(await next(page, 'monster', 'severe'));
  await finish(page);
  expect((await state(page))!.tally, 'fixture check: nothing broke').toMatchObject({ broken: 0, loose: 0 });
  stacked(await next(page, 'monster', 'extreme'));
});

test('AC-S19-01: once a piece has broken, a stronger one adds to the damage', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await run(page, 'quake', 'strong');
  expect(await state(page)).toMatchObject({ ending: 'damaged', tally: { broken: 1 } });
  stacked(await next(page, 'quake', 'severe'));
});

test('AC-S19-01: a loose support counts as broken', async ({ page }) => {
  await saved(page, build.url(), 'last-crossing');
  await car(page);
  await run(page, 'rock', 'severe');
  expect(await state(page)).toMatchObject({ ending: 'damaged', tally: { broken: 0, loose: 1 } });
  stacked(await next(page, 'rock', 'extreme'));
});

test('AC-S19-01: snow always adds up', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'snow', 'strong');
  expect((await state(page))!.tally.broken, 'fixture check: nothing broke').toBe(0);
  stacked(await next(page, 'snow', 'severe'));
});

test('AC-S19-01: an earthquake pressed again while the ground shakes starts fresh only if stronger', async ({ page }) => {
  await scene(page, build.url());
  await go(page, 'quake', 'strong');
  await step(page, 90);
  await press(page, 'shake');
  await step(page, 2);
  expect((await state(page))!.frame, 'the same strength goes on').toBe(94);
  await step(page, 90);
  await go(page, 'quake', 'severe');
  expect(await state(page)).toMatchObject({ strength: 'severe', frame: 2 });
});

test('AC-S19-01: while it shakes, a broken bridge is not put back', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await go(page, 'quake', 'strong');
  await step(page, 200);
  const before = (await state(page))!;
  expect(before, 'fixture check: broken, still shaking').toMatchObject({ phase: 'shaking', tally: { broken: 1 } });
  await go(page, 'quake', 'severe');
  expect((await state(page))!.frame).toBe(before.frame + 2);
});

for (const { kind, file, first, then } of [
  { kind: 'quake', file: 'wider-gap', first: 'severe', then: 'extreme' },
  { kind: 'monster', file: 'l02', first: 'severe', then: 'extreme' },
  { kind: 'rock', file: 'l02', first: 'strong', then: 'severe' },
  { kind: 'tornado', file: 'l02', first: 'severe', then: 'extreme' },
] as const) {
  test(`AC-S19-01: ${kind}: a fresh ${then} ends exactly as ${then} on its own`, async ({ page }) => {
    await saved(page, build.url(), file);
    await car(page);
    await run(page, kind, first);
    expect((await state(page))!.tally, 'fixture check: nothing broke').toMatchObject({ broken: 0, loose: 0 });
    await next(page, kind, then);
    await finish(page);
    const result = async () => {
      const s = (await state(page))!;
      return { frame: s.frame, ending: s.ending, tally: s.tally, strength: s.strength, line: await line(page).textContent() };
    };
    const after = await result();
    // Another bridge and back gives a whole one, with its first spot again.
    await back(page);
    await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
    await choose(page, 'Saved bridge');
    await run(page, kind, then);
    expect(after).toEqual(await result());
  });
}

test('AC-S19-02: only the car jumps back, and the strip says no more than usual', async ({ page }) => {
  await scene(page, build.url());
  await go(page, 'quake', 'severe');
  const start = await cars(page); // 2 frames after a first press
  const usual = await d(page, 'status').textContent();
  await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
  await run(page, 'quake', 'strong');
  expect(await cars(page), 'fixture check: the car has crossed').not.toEqual(start);
  await next(page, 'quake', 'severe');
  expect(await cars(page)).toEqual(start);
  await expect(d(page, 'status')).toHaveText(usual!);
});

for (const kind of ['monster', 'rock'] as const) {
  test(`AC-S19-02: ${kind}: the main button hits the same spot again`, async ({ page }) => {
    await scene(page, build.url());
    await run(page, kind, 'strong');
    const first = await spot(page);
    expect(first.moves, 'fixture check: a surprise would move it').toBe(true);
    fresh(await next(page, kind, 'severe'));
    expect((await spot(page)).at).toBe(first.at);
  });
}

test('AC-S19-02: a spot you moved with Aim is the one it hits', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'monster', 'strong');
  const first = (await spot(page)).at;
  await back(page);
  await press(page, 'aim');
  await d(page, 'aim-slider').fill(String(first + 2));
  await press(page, 'severe');
  await press(page, 'shake');
  await step(page, 2);
  expect(await state(page)).toMatchObject({ strength: 'severe', frame: 2 });
  expect((await spot(page)).at).toBe(first + 2);
});

test('AC-S19-02: a car the tornado took is back', async ({ page }) => {
  await saved(page, build.url(), 'l02');
  await car(page);
  await go(page, 'tornado', 'severe');
  const start = await cars(page); // 2 frames after a first press
  await finish(page);
  await expect(d(page, 'card')).toContainText("but the car didn't!");
  expect(await cars(page), 'fixture check: the car is gone').not.toEqual(start);
  fresh(await next(page, 'tornado', 'extreme'));
  expect(await cars(page)).toEqual(start);
});
