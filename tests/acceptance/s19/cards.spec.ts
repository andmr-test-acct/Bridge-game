// AC-S19-03 and 04: the end card and Why did it break? name the disasters since the bridge was whole.
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { car, d, finish, go, line, next, press, run, saved, scene, state, step, tally } from './support';

const build = useTestBuild();

/** The card's line: held is "… · Road open.", otherwise the tally follows. */
async function says(p: Page, story: string, off = '') {
  const held = (await state(p))!.ending!.startsWith('held');
  await expect(line(p)).toHaveText(`${story}${held ? ' · Road open.' : `. ${await tally(p)}`}${off}`);
}

async function again(p: Page, ...presses: Parameters<typeof next>[1][]) {
  for (const kind of presses) {
    await next(p, kind, 'strong');
    await finish(p);
  }
}

test('AC-S19-03: one disaster', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'monster', 'severe');
  await says(page, 'Severe monster');
});

test('AC-S19-03: an Extreme rock fall is a meteor', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'rock', 'extreme');
  await says(page, 'Extreme meteor');
});

test('AC-S19-03: several alike', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await run(page, 'quake', 'strong');
  await again(page, 'quake', 'quake');
  await says(page, 'Strong earthquake, 3 in a row');
});

test('AC-S19-03: after a different one, with Traffic off said last', async ({ page }) => {
  await scene(page, build.url());
  await press(page, 'traffic');
  await run(page, 'quake', 'strong');
  await next(page, 'monster', 'strong');
  await finish(page);
  await says(page, 'Strong monster, after a strong earthquake', ' Traffic was off.');
});

test('AC-S19-03: after an extreme one', async ({ page }) => {
  await saved(page, build.url(), 'heavy-river');
  await press(page, 'traffic'); // with traffic, the avalanche brings this bridge down
  await run(page, 'snow', 'extreme');
  await expect(line(page)).toContainText('Extreme avalanche');
  await next(page, 'monster', 'strong');
  await finish(page);
  await says(page, 'Strong monster, after an extreme avalanche', ' Traffic was off.');
});

test('AC-S19-03: after two or more that are not all alike', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'quake', 'strong');
  await again(page, 'monster', 'rock');
  await next(page, 'quake', 'severe');
  await finish(page);
  await says(page, 'Severe earthquake, after 3 other disasters');
});

test('AC-S19-03: a fresh start names only itself', async ({ page }) => {
  await saved(page, build.url(), 'l02');
  await car(page);
  await run(page, 'quake', 'severe');
  await next(page, 'quake', 'extreme');
  await finish(page);
  await says(page, 'Extreme earthquake');
});

test('AC-S19-03: the count starts again after a collapse, Reset and a heavier vehicle', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'quake', 'severe');
  expect((await state(page))!.ending, 'fixture check: it falls').toBe('fell');
  await next(page, 'quake', 'severe');
  await finish(page);
  await says(page, 'Severe earthquake');
  await press(page, 'restore');
  await run(page, 'quake', 'severe');
  await says(page, 'Severe earthquake');
  await press(page, 'restore');
  await run(page, 'quake', 'strong');
  await press(page, 'heavier');
  await finish(page);
  await says(page, 'Strong earthquake');
});

async function why(p: Page) {
  await press(p, 'why');
  await expect(d(p, 'why-card')).toBeVisible();
  return d(p, 'why-card').locator('p');
}

/** `earlier` is the line after the first sentence; `disasters` starts the figures line. */
async function explains(p: Page, disasters: string, earlier?: string) {
  const counted = await tally(p);
  const { firstBreak } = (await state(p))!;
  const lines = await why(p);
  await expect(lines.first()).toHaveText(firstBreak!.name);
  if (earlier) await expect(lines.nth(1)).toHaveText(earlier);
  else await expect(d(p, 'why-card')).not.toContainText('That was in');
  await expect(d(p, 'why-figures')).toHaveText(`${disasters}. ${counted}`);
}

test('AC-S19-04: one disaster: no extra line, and no piece number or percentage', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'quake', 'severe');
  await explains(page, 'Severe earthquake');
});

test('AC-S19-04: broken in the last disaster: no extra line', async ({ page }) => {
  await scene(page, build.url());
  await run(page, 'quake', 'strong');
  await next(page, 'monster', 'severe');
  await finish(page);
  await explains(page, 'Strong earthquake, then severe monster');
});

test('AC-S19-04: the first of 3 alike', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await run(page, 'quake', 'strong');
  await again(page, 'quake', 'quake');
  await explains(page, '3 strong earthquakes', 'That was in the first of 3 strong earthquakes.');
});

test('AC-S19-04: the second of 3 alike', async ({ page }) => {
  await scene(page, build.url());
  await go(page, 'quake', 'severe');
  await step(page, 68);
  await press(page, 'shake');
  await step(page, 150);
  expect((await state(page))!.tally.broken, 'fixture check: it broke in the second').toBeGreaterThan(0);
  await press(page, 'shake');
  await finish(page);
  await explains(page, '3 severe earthquakes', 'That was in the second of 3 severe earthquakes.');
});

test('AC-S19-04: a different one before the last', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await run(page, 'rock', 'strong');
  await next(page, 'quake', 'severe');
  await finish(page);
  await explains(page, 'Strong rock fall, then severe earthquake', 'That was in the strong rock fall, before the severe earthquake.');
});

test('AC-S19-04: "a", when that name came up twice', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await run(page, 'rock', 'strong');
  await again(page, 'rock');
  await next(page, 'quake', 'severe');
  await finish(page);
  await explains(page, 'Strong rock fall, then 2 more disasters', 'That was in a strong rock fall, before the severe earthquake.');
});

test('AC-S19-04: one that reads like the last', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await run(page, 'quake', 'strong');
  await again(page, 'monster', 'quake');
  await explains(page, 'Strong earthquake, then 2 more disasters', 'That was in an earlier strong earthquake.');
});

test('AC-S19-04: See it still shows the disaster moment', async ({ page }) => {
  await scene(page, build.url(), 'damaged');
  await run(page, 'quake', 'strong');
  await why(page);
  await press(page, 'see-it');
  await expect(page.getByTestId('forces-source')).toHaveText('Disaster moment');
});
