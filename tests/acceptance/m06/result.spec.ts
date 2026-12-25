import { openFreeBuild } from '../../support/free-build';
// M6 acceptance: over budget (AC-M6-12), the result panel and the automatic return to Build (AC-M6-13), and the
// Revised 2026-11-30 for AC-M13-04: the result title holds the level ("result-level") and the status ("result-status").
// failure banner (AC-M6-14).
//
// Contract (data-testid): result panel "result-panel" with "result-title", "result-stars" (data-stars; hidden in the
// sandbox), "result-cost", "result-thresholds", "failure-banner", and buttons "result-back", "result-next" (only after
// a pass) and "result-levels". (Retry was removed by M8 decision 16; testing again is Back to build, then Test.) hook.getResult() mirrors the panel. A level loaded through
// hook.loadLevel opens straight in Build, outside progress.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { runAt } from '../../support/test-speed'; // M20b revision
import { analysis, byTestId, design, editor, loadFixture, openLevel, useTestBuild } from '../../support/game';
import type { SimInfo } from '../../support/hook';
import { openApp, passWithReference, result, runTest, startLevel, starterLevel, useDesign } from '../../support/loop';
import { REPO_ROOT } from '../../support/repo';

const build = useTestBuild();
const sim = (page: Page): Promise<SimInfo | null> => page.evaluate(() => window.__bridgeTest!.getSim());
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const fixtureDesign = (name: string) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs', name), 'utf8'));
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

test('AC-M6-12: an over-budget design can be tested, and the result is "Not passed — over budget by $X"', async ({ page }) => {
  await openLevel(page, build.url(), loadFixture('levels/m6-tight.json')); // budget $500
  await useDesign(page, fixtureDesign('m4-king-post.json'));
  const cost = await page.evaluate(() => window.__bridgeTest!.getCost());
  expect(cost).toBeGreaterThan(500);
  const r = await runTest(page);
  expect(r).toMatchObject({ outcome: 'win', passed: false, stars: 0, overBudgetBy: cost - 500 });
  await expect(byTestId(page, 'result-title').locator('[data-testid="result-status"]')).toHaveText(`Not passed — over budget by ${money(cost - 500)}`);
  await expect(byTestId(page, 'result-next')).toBeHidden();
});

test('AC-M6-13: after a win the panel shows stars and the cost against the thresholds, over the frozen scene', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const level = starterLevel(1) as unknown as { stars: { two: number; three: number } };
  const r = await passWithReference(page, 1);
  expect((await sim(page))!.ended, 'the panel appears once the run has stopped').toBe(true);
  expect(r.stars).toBeGreaterThanOrEqual(1);
  await expect(byTestId(page, 'result-stars')).toHaveAttribute('data-stars', String(r.stars));
  await expect(byTestId(page, 'result-cost')).toContainText(money(r.cost));
  // M17a revision (AC-M17-37): with three stars, the line about the engineer's cost takes the place of the two-star target.
  expect(r.stars, 'fixture check').toBe(3);
  await expect(byTestId(page, 'result-engineer')).toBeVisible();
  await expect(byTestId(page, 'result-thresholds')).not.toContainText(money(level.stars.two));
  await expect(byTestId(page, 'result-thresholds')).toContainText(money(level.stars.three));
  for (const b of ['result-back', 'result-next', 'result-levels']) await expect(byTestId(page, b)).toBeVisible();
  await expect(byTestId(page, 'scene-canvas')).toBeVisible();
});

test('AC-M6-13: every way out of the panel returns to Build exactly as it was before the test; Test then tests again', async ({ page }) => {
  test.setTimeout(120_000); // five full runs of the level
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starterLevel(1).reference);
  // Set up some state before testing: Select tool, Force Analysis open on "vehicle", a moved camera.
  await byTestId(page, 'tool-select').click();
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 3, y: 1 }, zoom: 55 }));
  const before = { design: await design(page), camera: await camera(page), tool: (await editor(page)).tool };

  const expectRestored = async () => {
    await expect(byTestId(page, 'result-panel')).toBeHidden();
    expect(await sim(page)).toBeNull();
    expect(await result(page)).toBeNull();
    expect(await design(page)).toEqual(before.design);
    expect(await camera(page)).toEqual(before.camera);
    expect((await editor(page)).tool).toBe(before.tool);
    expect(await analysis(page)).toMatchObject({ open: true, loadCase: 'vehicle' });
  };

  for (const leave of ['back', 'esc', 'outside'] as const) {
    await runTest(page);
    if (leave === 'back') await byTestId(page, 'result-back').click();
    if (leave === 'esc') await page.keyboard.press('Escape');
    if (leave === 'outside') await page.mouse.click(5, (page.viewportSize()!.height ?? 700) - 5);
    await expectRestored();
  }

  await runTest(page);
  await byTestId(page, 'result-back').click();
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expect.poll(async () => (await sim(page))?.running ?? false).toBe(true);
  expect((await sim(page))!.time).toBeLessThan(2);
  expect(await design(page)).toEqual(before.design);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M6-13: the starting speed and vehicle choice are kept; the sandbox panel has no stars', async ({ page }) => {
  await openApp(page, build.url());
  await openFreeBuild(page);
  const warren = fixtureDesign('balance-warren.json');
  for (const m of warren.members) if (m.material === 'wood') m.material = 'steel';
  await useDesign(page, warren);
  await byTestId(page, 'vehicle-picker').selectOption('truck');
  await byTestId(page, 'test-speed').click(); // Slow-mo start
  await byTestId(page, 'test-start').click();
  expect((await sim(page))!.speed).toBe(0.25);
  await runAt(page, 1); // finish at normal speed (M20b revision)
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expect(byTestId(page, 'result-stars')).toBeHidden();
  await byTestId(page, 'result-back').click();
  await expect(byTestId(page, 'vehicle-picker')).toHaveValue('truck');
  await expect(byTestId(page, 'test-speed')).toHaveAttribute('aria-pressed', 'true');
});

// Revised 2026-12-24 (the remix play-test; the user agreed): the player's sentence is in plain words, without the member's number.
test('AC-M6-14: a member failure gives the plain sentence for the piece that broke', async ({ page }) => {
  await openLevel(page, build.url(), { ...loadFixture<Record<string, unknown>>('levels/balance-12m.json'), vehicles: ['truck'] });
  await useDesign(page, fixtureDesign('balance-warren.json')); // wood: the truck breaks it
  const r = await runTest(page);
  expect(r.passed).toBe(false);
  const f = r.failure!;
  expect([f.material, f.mode], 'fixture check').toEqual(['wood', 'buckling']);
  // Revised 2026-12-25 (the user's play-test: AC-M23-30): which part of the bridge it was, and no figures.
  const expected = /^(The top of your bridge|One of the slanted pieces) was squeezed too hard and gave way\.$/;
  expect(r.banner).toMatch(expected);
  await expect(byTestId(page, 'failure-banner')).toHaveText(r.banner!);
});

test('AC-M6-14: with nothing broken, the banner says the vehicle fell into the gap or was left hanging off the edge', async ({ page }) => {
  // Half a deck: the car drives off its end into the gap.
  await openLevel(page, build.url(), loadFixture('levels/m6-valid.json'));
  const half = fixtureDesign('balance-warren.json');
  for (const m of half.members) if (m.material === 'wood') m.material = 'steel';
  half.members = half.members.filter((m: { id: string }) => !['R5', 'R6'].includes(m.id));
  await useDesign(page, half);
  let r = await runTest(page);
  expect(r.banner).toBe('The car fell into the gap.');
  await byTestId(page, 'result-back').click();

  // No deck at all: the car's front wheels go over the edge while it is still on the bank.
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  r = await runTest(page);
  expect(r.banner).toBe('The car was left hanging off the edge.');
});
