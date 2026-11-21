// M8 acceptance: passing with help (AC-M8-08), the result panel and level select with M7's Replay (AC-M8-16), and the
// assist note in the hint panel (AC-M8-23, in the browser).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions):
//   A pass is assisted when the visit is assisted or the design tested has origin 'solution' (AC-M8-23). The result
//   panel then shows "result-assisted" (text, not a button): "Assisted: you saw the solution on this visit." or
//   "Assisted: your design came from the solution." (the first that applies), followed by " Pass with your own design
//   at ★★ or better to clear the badge." "result-hints" reads "Hints used: N of 4" when at least one hint has been
//   revealed on the level; hidden otherwise and always in the sandbox (decision 8). The panel's buttons stay those of
//   M6 and M7. Level select: "level-tile" gains data-assisted="true|false"; "level-tile-assisted" reads "Assisted",
//   else is empty (hidden). The badge clears with an own pass at ★★ or more (decision 2).
//   "assist-note" in the hint panel: "You've seen the solution on this visit, so passes count as assisted. Leave the
//   level and come back to build on your own." or "Your design came from the solution, so passes count as assisted
//   until it has no members left.", the first that applies; hidden when neither does.
// Hook: getResult().assisted / .hintsUsed, getProgress()[i].assisted / .hintsUsed, getDesign().origin, getHints().
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { designM8, hints, progressM8, resultM8 } from '../../support/hook-m08';
import { ASSIST_NOTE_ORIGIN, ASSIST_NOTE_VISIT, assistedLine, loadSolution, revealTo, starter } from '../../support/help';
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

// Decisions 1 and 2: seeing the guide on a visit makes its passes assisted; an own pass at ★★ or more clears the badge.
test('AC-M8-08: the example: hint 3, guide closed, your own bridge passes assisted; a later visit’s own ★★ pass clears the badge', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  const first = starter(1);
  await revealTo(page, 3);
  await byTestId(page, 'hint-guide-partial').click(); // close the guide
  expect((await hints(page)).guide).toBe('off');
  await useDesign(page, first.reference); // your own bridge
  expect((await designM8(page)).origin).toBe('player');
  const r = await runTest(page);
  expect(r.passed, 'fixture check: it passes').toBe(true);
  const assisted = (await resultM8(page))!;
  expect(assisted).toMatchObject({ passed: true, assisted: true, stars: starsFor(r.cost, first.stars!) });
  expect(assisted.stars, 'fixture check: at least ★★, so an own pass like it clears the badge').toBeGreaterThanOrEqual(2);
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('visit'));
  await expect(byTestId(page, 'result-next'), 'the next level unlocks').toBeVisible();
  let p = await progressM8(page);
  expect(p[0]).toMatchObject({ stars: assisted.stars, assisted: true });
  expect(p[1].unlocked).toBe(true);

  await byTestId(page, 'result-levels').click();
  await expectBadge(page, 0, true);
  await expectBadge(page, 1, false);

  await startLevel(page, 1); // a new visit
  expect((await hints(page)).visitAssisted).toBe(false);
  const own = await runTest(page);
  expect(own).toMatchObject({ passed: true, stars: assisted.stars });
  expect((await resultM8(page))!.assisted).toBe(false);
  await expect(byTestId(page, 'result-assisted'), 'an own pass never shows the line').toBeHidden();
  p = await progressM8(page);
  expect(p[0]).toMatchObject({ stars: assisted.stars, assisted: false });
  await byTestId(page, 'result-levels').click();
  await expectBadge(page, 0, false);
});

test('AC-M8-08: with the loaded solution, the line gives the visit as the reason first, and on a later visit the design', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  await runTest(page);
  expect((await resultM8(page))!.assisted).toBe(true);
  await expect(byTestId(page, 'result-assisted'), 'the visit applies first').toHaveText(assistedLine('visit'));

  await byTestId(page, 'result-levels').click();
  await startLevel(page, 1);
  expect((await designM8(page)).origin, 'the loaded design is kept').toBe('solution');
  await runTest(page);
  expect((await resultM8(page))!.assisted).toBe(true);
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('origin'));
  await byTestId(page, 'result-levels').click();
  await expectBadge(page, 0, true);
});

test('AC-M8-08: a failed run never sets or clears the badge', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  await runTest(page);
  expect((await progressM8(page))[0].assisted, 'fixture check: level 1 is assisted').toBe(true);

  // A new visit, an own design that fails: the badge stays.
  await byTestId(page, 'result-levels').click();
  await startLevel(page, 1);
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  expect((await runTest(page)).passed).toBe(false);
  await expect(byTestId(page, 'result-assisted')).toBeHidden();
  expect((await progressM8(page))[0].assisted).toBe(true);

  // On level 2, an assisted visit whose run fails: no badge.
  await byTestId(page, 'result-levels').click();
  await startLevel(page, 2);
  await revealTo(page, 3);
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  expect((await runTest(page)).passed).toBe(false);
  const p = await progressM8(page);
  expect(p[1]).toMatchObject({ stars: 0, assisted: false });
  expect(p[0].assisted).toBe(true);
  await byTestId(page, 'result-levels').click();
  await expectBadge(page, 0, true);
  await expectBadge(page, 1, false);
});

// ---- AC-M8-23 (in the browser) ----

test('AC-M8-23: the assist note says why passes count as assisted: the visit first, then the design’s origin; none when neither', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const note = byTestId(page, 'assist-note');
  await revealTo(page, 2);
  await expect(note, 'hints 1 and 2: no note').toBeHidden();
  await revealTo(page, 3);
  await expect(note).toHaveText(ASSIST_NOTE_VISIT);
  await loadSolution(page);
  await expect(note, 'the visit applies first').toHaveText(ASSIST_NOTE_VISIT);

  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  expect((await hints(page)).visitAssisted).toBe(false);
  await expect(note).toHaveText(ASSIST_NOTE_ORIGIN);
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  expect((await designM8(page)).origin).toBe('player');
  await expect(note, 'no members left: your own again').toBeHidden();
});

// ---- AC-M8-16 ----

// Decision 8: "Hints used: N of 4" shows only when at least one hint was revealed, and never in the sandbox.
test('AC-M8-16: "Hints used: N of 4" shows when hints have been revealed on the level, and is hidden when none have been, and in the sandbox', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await passWithReference(page, 1);
  await expect(byTestId(page, 'result-hints'), 'no hints used').toBeHidden();
  expect((await resultM8(page))!.hintsUsed).toBe(0);

  await byTestId(page, 'result-back').click();
  await revealTo(page, 2);
  await runTest(page);
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 2 of 4');
  expect((await resultM8(page))!.hintsUsed).toBe(2);
  expect((await progressM8(page))[0].hintsUsed).toBe(2);
  await expect(byTestId(page, 'result-assisted'), 'hints 1 and 2 never make a pass assisted').toBeHidden();

  // A later visit: the count is the level's, so the line still shows.
  await byTestId(page, 'result-levels').click();
  await startLevel(page, 1);
  await runTest(page);
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 2 of 4');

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
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('visit'));
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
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
  type Box = { x: number; y: number; width: number; height: number };
  const inside = (b: Box) => b.x >= assisted.x - 0.5 && b.y >= assisted.y - 0.5 && b.x + b.width <= assisted.x + assisted.width + 0.5 && b.y + b.height <= assisted.y + assisted.height + 0.5;
  const parts: Record<string, Box> = {};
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
  const overlap = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  expect(overlap(parts.badge, parts.name), 'the badge doesn’t cover the name').toBe(false);
  expect(overlap(parts.badge, parts.stars), 'the badge doesn’t cover the stars').toBe(false);
});
