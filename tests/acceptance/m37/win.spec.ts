// M37, the win screen: when the two buttons show and what they do (AC-M37-01 to 03). Contract: support.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { keepLocks } from '../../support/guide-flag';
import { openApp, result, runTest, useDesign } from '../../support/loop';
import { createSave } from '../m22/support/saves';
import { reload } from '../s01/ui';
import { STARTER } from '../../../src/sandbox/starter';
import { dearer, fromSolution, own, PROGRESS, rawLevel, reference } from './fixtures';
import { d, drawnVehicles, onScreen, openSeeded, panel, passLevel, press, screen, shape, storedSaves, toCreate, toSurvive } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

/** Levels 1 and 2 passed: Create and Survive are open. */
const OPEN = { 'first-crossing': own(reference('first-crossing')), 'wider-gap': own(reference('wider-gap')) };
const NOTHING = { schemaVersion: 1 as const, joints: [], members: [] };

async function offeredButtons(page: Page) {
  await expect(toCreate(page)).toHaveText('Save a copy to Create');
  await expect(toSurvive(page)).toHaveText('Try in Survive');
}
/** The result is there, passed or not, without the two buttons. */
async function noButtons(page: Page, why: string, passed = true) {
  await expect(panel(page), `${why}: the result is there`).toBeVisible();
  expect((await result(page))!.passed, `fixture check: ${why}`).toBe(passed);
  await expect(toCreate(page), why).toBeHidden();
  await expect(toSurvive(page), why).toBeHidden();
}

/** Pairs the absences: on a Build level, in the same page, they're there. */
async function openOnLevel(page: Page) {
  await reload(page);
  await byTestId(page, 'menu-play').click();
  await passLevel(page, 'wider-gap', reference('wider-gap'));
  await offeredButtons(page);
}

test('AC-M37-01: after a pass, both buttons follow Level select, and Next level stays the main button', async ({ page }) => {
  await openSeeded(page, build.url(), OPEN);
  await passLevel(page, 'wider-gap', reference('wider-gap'));
  await offeredButtons(page);
  const order = await panel(page).locator('button:visible').evaluateAll((all) => all.map((b) => b.getAttribute('data-testid')));
  expect(order.indexOf('result-to-create')).toBeGreaterThan(order.indexOf('result-levels'));
  expect(order.indexOf('result-try-survive')).toBeGreaterThan(order.indexOf('result-to-create'));
  expect(order[0]).toBe('result-next');
  await expect(byTestId(page, 'result-next')).toHaveClass(/\bprimary\b/);
  await expect(byTestId(page, 'result-next')).toBeFocused();
  for (const b of [toCreate(page), toSurvive(page)]) await expect(b).not.toHaveClass(/\bprimary\b/);
});

test('AC-M37-01: not before Create and Survive are open; a replay of level 1 afterwards has them', async ({ page }) => {
  keepLocks(page);
  await openApp(page, build.url());
  await passLevel(page, 'first-crossing', reference('first-crossing'));
  await noButtons(page, 'only level 1 has a star');
  await byTestId(page, 'result-next').click();
  await useDesign(page, reference('wider-gap'));
  expect((await runTest(page)).passed, 'fixture check').toBe(true);
  await byTestId(page, 'result-levels').click();
  await passLevel(page, 'first-crossing', reference('first-crossing'));
  await offeredButtons(page);
});

test('AC-M37-01: not after a failed test, or when the bridge came from the solution hint', async ({ page }) => {
  await openSeeded(page, build.url(), OPEN);
  await passLevel(page, 'wider-gap', reference('wider-gap'));
  await offeredButtons(page);
  await byTestId(page, 'result-back').click();
  await useDesign(page, NOTHING);
  await runTest(page);
  await noButtons(page, 'a failed test', false);
  await byTestId(page, 'result-back').click();
  await useDesign(page, fromSolution('wider-gap'));
  await runTest(page);
  await noButtons(page, 'a bridge from the solution hint');
});

test('AC-M37-01: not in the free build or in Create', async ({ page }) => {
  const data = new Map<string, string>();
  createSave({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k), get length() { return data.size; }, key: (i) => [...data.keys()][i] ?? null },
    { name: 'A remix', design: reference('first-crossing') });
  await openSeeded(page, build.url(), OPEN, Object.fromEntries(data));
  await byTestId(page, 'menu-sandbox').click();
  await byTestId(page, 'sandbox-site-sandbox').click();
  await useDesign(page, STARTER.design);
  await runTest(page);
  await noButtons(page, 'the free build');
  await byTestId(page, 'result-levels').click();
  await page.getByRole('group', { name: /\bs1\b/ }).getByRole('button', { name: /^open\b/i }).click();
  await runTest(page);
  await noButtons(page, 'a bridge saved in Create');
  await openOnLevel(page);
});

test('AC-M37-01: not in Discover', async ({ page }) => {
  await openSeeded(page, build.url(), OPEN);
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
  await byTestId(page, 'discover-card').filter({ hasText: 'Sydney Harbour Bridge' }).click();
  await runTest(page);
  await noButtons(page, 'Discover');
  await openOnLevel(page);
});

test('AC-M37-02: Save a copy to Create saves the bridge you just passed with, and stays on the result', async ({ page }) => {
  const LEVEL = 'soft-ground';
  const tested = dearer(LEVEL, 3);
  const cheaper = own(reference(LEVEL));
  cheaper.best!.cost = 1; // an older best that no pass can beat
  await openSeeded(page, build.url(), { ...OPEN, 'stronger-stuff': own(reference('stronger-stuff')), [LEVEL]: cheaper });
  expect((await passLevel(page, LEVEL, tested)).passed, 'fixture check').toBe(true);
  const shown = await panel(page).innerText();
  const name = `${rawLevel(LEVEL).name} copy 1`;

  await expect(toCreate(page)).toBeVisible();
  await toCreate(page).click();
  await expect(d(page, 'copy-form')).toBeVisible();
  await expect(d(page, 'copy-name')).toHaveValue(name);
  await d(page, 'copy-cancel').click();
  await expect(d(page, 'copy-form')).toBeHidden();
  expect(await storedSaves(page)).toEqual([]);
  await expect(panel(page)).toHaveText(shown, { useInnerText: true });

  await toCreate(page).click();
  await d(page, 'copy-save').click();
  await expect(d(page, 'copy-form')).toBeHidden();
  const [save, ...rest] = await storedSaves(page);
  expect(rest).toEqual([]);
  expect(save).toMatchObject({ name, source: { packId: 'main', levelId: LEVEL }, rules: { vehicle: 'truck' } });
  expect(shape(save.design)).toEqual(shape(tested));
  await expect(panel(page)).toHaveText(shown, { useInnerText: true });

  await toCreate(page).click();
  await expect(d(page, 'copy-name'), 'the next free number').toHaveValue(`${rawLevel(LEVEL).name} copy 2`);
  await d(page, 'copy-cancel').click();

  // It can't be saved: the form says why.
  await page.evaluate(() => localStorage.setItem('bridge-game.sandbox.index', '{"version":2}'));
  await toCreate(page).click();
  await expect(d(page, 'copy-form')).toContainText(/newer version/i);
});

test('AC-M37-03: Try in Survive opens a temporary copy; Back returns to the same result with nothing recorded again', async ({ page }) => {
  const LEVEL = 'river-crossing';
  const before = Object.fromEntries(['first-crossing', 'wider-gap', 'stronger-stuff', 'soft-ground'].map((id) => [id, own(reference(id))]));
  await openSeeded(page, build.url(), before);
  const tested = reference(LEVEL);
  expect(tested.piers?.length, 'fixture check: a bought pier').toBeGreaterThan(0);
  expect((await passLevel(page, LEVEL, tested)).passed, 'fixture check').toBe(true);
  const shown = await panel(page).innerText();
  const progress = () => page.evaluate((k) => localStorage.getItem(k), PROGRESS);
  const saved = await progress();
  const first = await result(page);

  await expect(toSurvive(page)).toBeVisible();
  await toSurvive(page).click();
  await expect.poll(() => screen(page)).toBe('destroy');
  await expect(d(page, 'bridge')).toContainText(rawLevel(LEVEL).name);
  await expect(d(page, 'save-copy')).toBeVisible();
  expect(await onScreen(page)).toEqual(shape(tested));
  expect((await drawnVehicles(page))[0].type).toBe('truck');
  expect(await storedSaves(page), 'temporary: nothing is saved by opening it').toEqual([]);

  await press(page, 'back');
  await expect.poll(() => screen(page)).toBe('build');
  await expect(panel(page)).toBeVisible();
  await expect(panel(page)).toHaveText(shown, { useInnerText: true });
  await expect(d(page, 'room')).toBeHidden();
  expect(await result(page)).toEqual(first);
  expect(await progress()).toBe(saved);
  await expect(byTestId(page, 'result-next')).toBeVisible();
});
