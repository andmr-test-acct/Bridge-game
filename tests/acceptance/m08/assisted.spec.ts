// M8 acceptance: passing with the solution (AC-M8-08), and the result panel and level select with M7's Replay
// (AC-M8-16).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions):
//   The result panel gains two lines of text (not buttons): "result-assisted" after a pass with a design whose
//   origin is 'solution' ("Assisted: you passed with the loaded solution. Pass with your own design at {stars} or
//   better to clear the badge.", {stars} being the stars earned as ★ characters), and "result-hints" when hints were
//   used on the level ("Hints used: N of M"; hidden when none were used, and in the sandbox, decision 8).
//   The panel's buttons stay those of M6 and M7 ("result-back", "result-retry", "result-next", "result-levels",
//   "result-replay").
//   Level select: each "level-tile" gains data-assisted="true|false"; its "level-tile-assisted" slot reads "Assisted"
//   for an assisted level and is empty (so hidden) otherwise.
// Hook: getResult().assisted / .hintsUsed, getProgress()[i].assisted / .hintsUsed, getDesign().origin.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { designM8, progressM8, resultM8 } from '../../support/hook-m08';
import { assistedLine, loadSolution, revealHints, starter } from '../../support/help';
import { openApp, passWithReference, runTest, startLevel, useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';

const build = useTestBuild();
const tile = (page: Page, i: number) => byTestId(page, 'level-tile').nth(i);
const badge = (page: Page, i: number) => tile(page, i).locator('[data-testid="level-tile-assisted"]');
const panelButtons = (page: Page) => page.locator('[data-testid="result-panel"] button').evaluateAll((bs) => bs.filter((b) => (b as HTMLElement).offsetParent !== null).map((b) => b.getAttribute('data-testid')));
const starsFor = (cost: number, s: { two: number; three: number }) => (cost <= s.three ? 3 : cost <= s.two ? 2 : 1);

async function expectBadge(page: Page, i: number, on: boolean) {
  await expect(tile(page, i)).toHaveAttribute('data-assisted', String(on));
  await expect(badge(page, i)).toHaveCount(1);
  if (on) {
    await expect(badge(page, i)).toBeVisible();
    await expect(badge(page, i)).toHaveText('Assisted');
  } else {
    await expect(badge(page, i)).toHaveText('');
    await expect(badge(page, i)).toBeHidden();
  }
}

// ---- AC-M8-08 ----

// Assumes decisions 1 and 2: only a loaded solution makes a pass assisted, and an own pass at ≥ the stars clears it.
test('AC-M8-08: a pass with the loaded solution earns its stars, unlocks the next level and is Assisted; an own pass at as many stars clears the badge', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  expect((await designM8(page)).origin).toBe('solution');
  const r = await runTest(page);
  expect(r.passed, 'fixture check: the reference passes').toBe(true);
  const first = starter(1);
  const assisted = (await resultM8(page))!;
  expect(assisted).toMatchObject({ passed: true, assisted: true, stars: starsFor(r.cost, first.stars!) });
  await expect(byTestId(page, 'result-assisted')).toBeVisible();
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine(assisted.stars));
  await expect(byTestId(page, 'result-next'), 'the next level unlocks').toBeVisible();
  let p = await progressM8(page);
  expect(p[0]).toMatchObject({ stars: assisted.stars, assisted: true });
  expect(p[1].unlocked).toBe(true);

  await byTestId(page, 'result-levels').click();
  await expectBadge(page, 0, true);
  await expectBadge(page, 1, false);

  // Back on level 1, the same members as your own design: same stars, and the badge clears.
  await startLevel(page, 1);
  expect((await designM8(page)).origin, 'the loaded design was kept as the last design').toBe('solution');
  await useDesign(page, first.reference);
  expect((await designM8(page)).origin).toBe('player');
  const own = await runTest(page);
  expect(own).toMatchObject({ passed: true, stars: assisted.stars });
  expect((await resultM8(page))!.assisted).toBe(false);
  await expect(byTestId(page, 'result-assisted'), 'an own pass never shows the line').toBeHidden();
  p = await progressM8(page);
  expect(p[0]).toMatchObject({ stars: assisted.stars, assisted: false });
  await byTestId(page, 'result-levels').click();
  await expectBadge(page, 0, false);
});

test('AC-M8-08: a failed run never sets or clears the badge', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  await runTest(page);
  expect((await progressM8(page))[0].assisted, 'fixture check: level 1 is assisted').toBe(true);

  // An own design that fails doesn't clear it.
  await byTestId(page, 'result-back').click();
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  const fail = await runTest(page);
  expect(fail.passed).toBe(false);
  await expect(byTestId(page, 'result-assisted')).toBeHidden();
  expect((await progressM8(page))[0].assisted).toBe(true);

  // A loaded solution with its deck removed fails on level 2, and doesn't set it.
  await byTestId(page, 'result-levels').click();
  await startLevel(page, 2);
  const ref = starter(2).reference;
  await useDesign(page, { ...ref, members: ref.members.filter((m) => m.material !== 'road'), origin: 'solution' });
  expect((await designM8(page)).origin, 'fixture check: still the loaded solution').toBe('solution');
  expect((await runTest(page)).passed).toBe(false);
  const p = await progressM8(page);
  expect(p[1]).toMatchObject({ stars: 0, assisted: false });
  expect(p[0].assisted).toBe(true);
  await byTestId(page, 'result-levels').click();
  await expectBadge(page, 0, true);
  await expectBadge(page, 1, false);
});

// ---- AC-M8-16 ----

// Assumes decision 8: "Hints used: N of M" shows only when at least one hint was used, and never in the sandbox.
test('AC-M8-16: "Hints used: N of M" shows when hints were used on the level, and is hidden when none were, and in the sandbox', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await passWithReference(page, 1);
  await expect(byTestId(page, 'result-hints'), 'no hints used').toBeHidden();
  expect((await resultM8(page))!.hintsUsed).toBe(0);

  await byTestId(page, 'result-back').click();
  await revealHints(page, 2);
  await runTest(page);
  await expect(byTestId(page, 'result-hints')).toBeVisible();
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 2 of 3');
  expect((await resultM8(page))!.hintsUsed).toBe(2);
  expect((await progressM8(page))[0].hintsUsed).toBe(2);
  await expect(byTestId(page, 'result-assisted'), 'hints alone never make a pass assisted').toBeHidden();

  // The sandbox has no hints, so never the line.
  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();
  await byTestId(page, 'menu-sandbox').click();
  const warren = loadFixture<{ members: { material: string }[] }>('designs/balance-warren.json');
  for (const m of warren.members) if (m.material === 'wood') m.material = 'steel';
  await useDesign(page, warren);
  await runTest(page);
  await expect(byTestId(page, 'result-hints')).toBeHidden();
  await expect(byTestId(page, 'result-assisted')).toBeHidden();
  expect((await resultM8(page))!.hintsUsed).toBe(0);
});

test('AC-M8-16: the M8 lines are text, the panel keeps its buttons, and Replay from an assisted result comes back to the same panel', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await passWithReference(page, 1);
  const ownButtons = await panelButtons(page);
  expect(ownButtons).toEqual(expect.arrayContaining(['result-back', 'result-retry', 'result-next', 'result-levels', 'result-replay']));

  await byTestId(page, 'result-back').click();
  await revealHints(page, 1);
  await loadSolution(page);
  await runTest(page);
  for (const id of ['result-assisted', 'result-hints']) {
    const line = byTestId(page, id);
    await expect(line).toBeVisible();
    const kind = await line.evaluate((el) => ({ clickable: el.matches('button, a, input, [role="button"]'), inner: el.querySelector('button, a, input, [role="button"]') !== null }));
    expect(kind, `${id} is text, not a control`).toEqual({ clickable: false, inner: false });
  }
  expect(await panelButtons(page), 'the same buttons as after an own pass').toEqual(ownButtons);

  const text = await byTestId(page, 'result-panel').innerText();
  const before = await resultM8(page);
  await openReplay(page);
  await expect(byTestId(page, 'result-assisted')).toBeHidden();
  await byTestId(page, 'replay-close').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  expect(await byTestId(page, 'result-panel').innerText()).toBe(text);
  expect(await resultM8(page)).toEqual(before);
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine(before!.stars));
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 1 of 3');
});

test('AC-M8-16: level select keeps its M6 tile layout; the badge sits in its slot without pushing out the name or the stars', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  await runTest(page);
  await byTestId(page, 'result-levels').click();
  await expectBadge(page, 0, true);

  const box = async (i: number) => (await tile(page, i).boundingBox())!;
  const [assisted, plain] = [await box(0), await box(1)];
  expect(Math.abs(assisted.width - plain.width), 'same width as a tile without the badge').toBeLessThanOrEqual(0.5);
  expect(Math.abs(assisted.height - plain.height), 'same height as a tile without the badge').toBeLessThanOrEqual(0.5);
  const inside = (b: { x: number; y: number; width: number; height: number }) =>
    b.x >= assisted.x - 0.5 && b.y >= assisted.y - 0.5 && b.x + b.width <= assisted.x + assisted.width + 0.5 && b.y + b.height <= assisted.y + assisted.height + 0.5;
  const parts: Record<string, { x: number; y: number; width: number; height: number }> = {};
  for (const [name, sel] of [
    ['name', '.level-name'],
    ['stars', '.level-stars'],
    ['badge', '[data-testid="level-tile-assisted"]'],
  ] as const) {
    const part = tile(page, 0).locator(sel);
    await expect(part, name).toBeVisible();
    parts[name] = (await part.boundingBox())!;
    expect(inside(parts[name]), `${name} is inside the tile`).toBe(true);
  }
  const overlap = (a: (typeof parts)[string], b: (typeof parts)[string]) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  expect(overlap(parts.badge, parts.name), 'the badge doesn’t cover the name').toBe(false);
  expect(overlap(parts.badge, parts.stars), 'the badge doesn’t cover the stars').toBe(false);
});
