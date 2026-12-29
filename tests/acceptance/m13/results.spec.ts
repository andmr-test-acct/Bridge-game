// Revised 2026-12-25 (M23, Help me fix it; the user agreed): after a loss Help me fix it is the main button, in Explain's place; the
// result's one-row form is gone, as the strip takes the panel's place.
import { openFreeBuild } from '../../support/free-build';
// Revised 2026-12-08 for AC-M14-33: the level-select key line's "◐" is a star-half icon (an svg), so the text reads "Earned with help: pass on your own to fill it in.".
// M13 acceptance: the level's number and name (AC-M13-04), the result panel points you forward (AC-M13-14), and stars
// read at a glance (AC-M13-15).
//
// Contract (docs/acceptance/M13-usability.md, UI test IDs; decisions 6 and 7):
//   "level-title" in the top bar: "Level {n} · {name}" (n is the position in the pack), "Sandbox", or a custom level's
//   name. "result-title" holds "result-level" (the same text) and "result-status": "Passed!", "Not passed", or
//   "Not passed — over budget by $X". After a pass with a next level, "result-next" is first, has the class `primary`
//   and keyboard focus (Enter goes to the next level), and "result-back" comes second, not primary; after a loss
//   "result-fix" is primary, and the order is Back to build, Help me fix it, Replay, Level select; otherwise "result-back" is.
//   With the strip open the panel is hidden. A semi-solid star is half-filled within its own box, accessible name "star earned with help";
//   "level-select-key" reads "◐ Earned with help: pass on your own to fill it in." when a tile has one; a tile never
//   passed shows "Not played yet" (data-stars "0"); after a loss there's no star row.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { openFix } from '../../support/explain';
import { loadSolution } from '../../support/help';
import { bundledLevelJson, startLevelById } from '../../support/level-by-id';
import { openApp, result, runTest, screen, useDesign } from '../../support/loop';
import { contains, overlaps } from '../../support/hook-m13';

const build = useTestBuild();
const EMPTY = { schemaVersion: 1, joints: [], members: [] };
const rowOrder = (page: Page) =>
  page.locator('[data-testid="result-panel"] button').evaluateAll((bs) => bs.filter((b) => (b as HTMLElement).offsetParent !== null).map((b) => b.getAttribute('data-testid')));
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

// ---- AC-M13-04 ----

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M13-04: the top bar reads "Level {n} · {name}" on the main levels, "Sandbox" in the sandbox, and a custom level’s name', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await expect(byTestId(page, 'level-title')).toHaveText('Level 1 · First crossing');
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'soft-ground');
  await expect(byTestId(page, 'level-title')).toHaveText('Level 4 · Soft ground');
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'last-crossing');
  await expect(byTestId(page, 'level-title')).toHaveText('Level 10 · Last crossing');
  await byTestId(page, 'levels-button').click();
  await byTestId(page, 'level-select-back').click();
  await openFreeBuild(page);
  // Revised 2026-12-29 (the user renamed the first site "Ravine").
  await expect(byTestId(page, 'level-title')).toHaveText('Ravine');
  const custom = loadFixture<{ name: string }>('levels/m6-valid.json');
  await openLevel(page, build.url(), custom);
  await expect(byTestId(page, 'level-title')).toHaveText(custom.name);
});

test('AC-M13-04: the result title holds the level and the status: "Passed!", "Not passed", "Not passed — over budget by $X"', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  expect((await runTest(page)).passed).toBe(true);
  const title = byTestId(page, 'result-title');
  await expect(title.locator('[data-testid="result-level"]')).toHaveText('Level 1 · First crossing');
  await expect(title.locator('[data-testid="result-status"]')).toHaveText('Passed!');
  await byTestId(page, 'result-back').click();
  await useDesign(page, EMPTY);
  await runTest(page);
  await expect(title.locator('[data-testid="result-status"]')).toHaveText('Not passed');

  const tight = loadFixture<{ name: string; budget: number }>('levels/m6-tight.json');
  await openLevel(page, build.url(), tight);
  await useDesign(page, loadFixture('designs/m4-king-post.json'));
  const r = await runTest(page);
  expect(r, 'fixture check: crossed, over budget').toMatchObject({ outcome: 'win', passed: false });
  await expect(title.locator('[data-testid="result-level"]')).toHaveText(tight.name);
  await expect(title.locator('[data-testid="result-status"]')).toHaveText(`Not passed — over budget by ${money(r.cost - tight.budget)}`);
});

// ---- AC-M13-14 ----

test('AC-M13-14: after a pass with a next level, Next level is first, primary and focused (Enter goes on); Back to build is second, not primary', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  await runTest(page);
  const order = await rowOrder(page);
  expect(order.slice(0, 2)).toEqual(['result-next', 'result-back']);
  await expect(byTestId(page, 'result-next')).toHaveClass(/\bprimary\b/);
  await expect(byTestId(page, 'result-back')).not.toHaveClass(/\bprimary\b/);
  await expect(byTestId(page, 'result-next')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('wider-gap');
});

test('AC-M13-14: after a loss the row is Back to build, Help me fix it, Replay, Level select, with Help me fix it the main button, the size of the others', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, EMPTY);
  await runTest(page);
  expect(await rowOrder(page)).toEqual(['result-back', 'result-fix', 'result-replay', 'result-levels']);
  await expect(byTestId(page, 'result-fix')).toHaveClass(/\bprimary\b/);
  await expect(byTestId(page, 'result-back')).not.toHaveClass(/\bprimary\b/);
  const fix = (await byTestId(page, 'result-fix').boundingBox())!;
  const back = (await byTestId(page, 'result-back').boundingBox())!;
  const panel = (await byTestId(page, 'result-panel').boundingBox())!;
  expect(Math.abs(fix.height - back.height), 'the size of the others').toBeLessThanOrEqual(1);
  expect(Math.abs(fix.y - back.y), 'in the same row').toBeLessThanOrEqual(1);
  expect(fix.width, 'not a full-width box').toBeLessThan(panel.width / 2);
  await page.keyboard.press('Escape');
  expect(await result(page), 'Esc is still Back to build').toBeNull();
});

// M23 revision: was "while the explanation is open the panel is one compact row".
test('AC-M13-14: while Help me fix it is open the result panel is hidden; it comes back whole when it closes', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, EMPTY);
  await runTest(page);
  const panel = byTestId(page, 'result-panel');
  const whole = await panel.innerText();
  await openFix(page);
  await expect(panel).toBeHidden();
  await byTestId(page, 'fix-close').click();
  await expect(panel).toBeVisible();
  expect(await panel.innerText()).toBe(whole);
  await expect(byTestId(page, 'failure-banner')).toBeVisible();
});

// ---- AC-M13-15 ----

test('AC-M13-15: a semi-solid star sits inside its own box, keeps its name, and runs into nothing; the key line shows only with one', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-select-key'), 'no semi-solid star yet').toBeHidden();
  await startLevelById(page, 'first-crossing');
  await loadSolution(page);
  await runTest(page);
  await byTestId(page, 'result-levels').click();
  const key = byTestId(page, 'level-select-key');
  await expect(key).toBeVisible();
  await expect(key).toHaveText('Earned with help: pass on your own to fill it in.'); // Revised 2026-12-08 (AC-M14-33): the ◐ is an icon now
  await expect(key.locator('svg[data-icon="star-half"]')).toHaveCount(1);
  const stars = page.locator('[data-testid="level-tile"]').first().locator('[data-testid="level-star"]');
  const n = await stars.count();
  for (let k = 0; k < n; k++) {
    const s = stars.nth(k);
    if ((await s.getAttribute('data-state')) !== 'assisted') continue;
    await expect(s).toHaveAccessibleName('star earned with help');
    const box = (await s.boundingBox())!;
    const extents = await s.evaluate((el) => {
      const out: { x: number; y: number; width: number; height: number }[] = [];
      for (const c of el.querySelectorAll('*')) out.push(c.getBoundingClientRect().toJSON());
      const cs = getComputedStyle(el);
      return { kids: out, outline: cs.outlineStyle, shadow: cs.boxShadow, before: getComputedStyle(el, '::before').content, after: getComputedStyle(el, '::after').content };
    });
    for (const c of extents.kids) expect(contains(box, c, 0.5), 'nothing outside the star’s box').toBe(true);
    expect([extents.outline, extents.shadow], 'no separate ring').toEqual(['none', 'none']);
    if (k + 1 < n) expect(overlaps(box, (await stars.nth(k + 1).boundingBox())!), 'it doesn’t run into the next star').toBe(false);
  }
});

test('AC-M13-15: a tile never passed says "Not played yet" (data-stars still "0"); the result panel after a loss has no star row', async ({ page }) => {
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  const tile = page.locator('[data-testid="level-tile"][data-level-id="first-crossing"]');
  await expect(tile).toHaveAttribute('data-stars', '0');
  await expect(tile).toContainText('Not played yet');
  await expect(tile.locator('[data-testid="level-star"]')).toHaveCount(0);
  await startLevelById(page, 'first-crossing');
  await useDesign(page, EMPTY);
  await runTest(page);
  await expect(byTestId(page, 'result-stars')).toBeHidden();
});
