import { openFreeBuild } from '../../support/free-build';
// Revised 2026-12-08 for AC-M14-36: stars are SVGs with no text (AC-M8-08 said the text of a star is ★ or ☆), so each star holds one svg and no text.
// M8 acceptance: passing with help and semi-solid stars (AC-M8-08), the result panel and level select with M7's
// Revised 2026-11-30 for AC-M13-15: a tile never passed shows "Not played yet" in place of three empty stars (decision 7).
// Replay (AC-M8-16), and the assist note in the hint panel (AC-M8-23, in the browser).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions; decision 10):
//   A pass is assisted when the visit is assisted or the design tested has origin 'solution' (AC-M8-23).
//   Result panel: "result-stars" keeps data-stars (this run's stars) and gains data-assisted ("true" | "false"); it
//   holds three "result-star" elements with data-state solid | assisted | empty. After an assisted pass they follow
//   starStates(ownStars, runStars) (a star is solid if you already own it, otherwise semi-solid); after your own pass
//   every earned star is solid. A semi-solid star's accessible name is "star earned with help"; a star has no text (AC-M14-36: it holds one svg;
//   it was ★ (solid or semi-solid) or ☆ (empty)). "result-assisted" (text, not a button): "Assisted: you saw the solution on
//   this visit." or "Assisted: your design came from the solution." (the first that applies), plus " Stars earned with
//   help stay outlined until you earn them with your own design." when a star is semi-solid. "result-hints": "Hints
//   used: N of 4" once a hint has been revealed on the level; hidden otherwise and in the sandbox (decision 8).
//   Level select: "level-tile" data-stars is your own stars and data-assisted-stars the stars with help; three
//   "level-star" elements follow starStates(ownStars, stars); the stars' accessible label reads "N of 3 stars", plus
//   ", K more earned with help". The M6 "level-tile-assisted" slot stays on every tile, empty and hidden.
//   "assist-note" in the hint panel: "You've seen the solution on this visit, so passes count as assisted. Leave the
//   level and come back to build on your own." or "Your design came from the solution, so passes count as assisted
//   until it has no members left.", the first that applies; hidden when neither does.
// Hook: getResult().assisted / .hintsUsed / .starStates, getProgress()[i].ownStars / .assistedStars / .hintsUsed.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { designM8, hints, progressM8, resultM8 } from '../../support/hook-m08';
import { ASSIST_NOTE_ORIGIN, ASSIST_NOTE_VISIT, assistedLine, expectedStars, loadSolution, revealTo, starter, starsLabel, type DesignJson } from '../../support/help';
import { openApp, passWithReference, runTest, startLevel, useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';

const build = useTestBuild();
const tile = (page: Page, i: number) => byTestId(page, 'level-tile').nth(i);
const panelButtons = (page: Page) => page.locator('[data-testid="result-panel"] button').evaluateAll((bs) => bs.filter((b) => (b as HTMLElement).offsetParent !== null).map((b) => b.getAttribute('data-testid')));

/** First crossing's reference (★★★ at $1,821) with two wood braces under the deck: about $1,963, so ★★. */
function twoStarDesign(): DesignJson {
  const ref = structuredClone(starter(1).reference);
  ref.joints.push({ id: 'K1', x: 1, y: -1 });
  ref.members.push({ id: 'B1', a: 'A3', b: 'K1', material: 'wood' }, { id: 'B2', a: 'K1', b: 'J1', material: 'wood' });
  return ref;
}

/** The result panel's stars: data-stars, data-assisted, and each star's state and text, against the expected states. */
async function expectResultStars(page: Page, runStars: number, assisted: boolean, states: string[], what: string) {
  const box = byTestId(page, 'result-stars');
  await expect(box, what).toHaveAttribute('data-stars', String(runStars));
  await expect(box, what).toHaveAttribute('data-assisted', String(assisted));
  const stars = box.locator('[data-testid="result-star"]');
  await expect(stars, what).toHaveCount(3);
  for (let k = 0; k < 3; k++) {
    await expect(stars.nth(k), `${what}: star ${k + 1}`).toHaveAttribute('data-state', states[k]);
    await expect(stars.nth(k), `${what}: star ${k + 1} has no text`).toHaveText(''); // AC-M14-36: was ★ / ☆
    await expect(stars.nth(k).locator('svg'), `${what}: star ${k + 1} is one svg`).toHaveCount(1);
    if (states[k] === 'assisted') await expect(stars.nth(k), `${what}: star ${k + 1}`).toHaveAccessibleName('star earned with help');
  }
  expect((await resultM8(page))!.starStates, what).toEqual(states);
}

/** A level-select tile's stars: data-stars (own), data-assisted-stars (with help), each star's state, the label. */
async function expectTile(page: Page, i: number, own: number, withHelp: number, what: string) {
  const t = tile(page, i);
  await expect(t, what).toHaveAttribute('data-stars', String(own));
  await expect(t, what).toHaveAttribute('data-assisted-stars', String(withHelp));
  const stars = t.locator('[data-testid="level-star"]');
  if (own === 0 && withHelp === 0) {
    // AC-M13-15: never passed: "Not played yet", no star row.
    await expect(t, what).toContainText('Not played yet');
    await expect(stars, what).toHaveCount(0);
    await expect(t.locator('[data-testid="level-tile-assisted"]'), `${what}: the M6 badge slot stays`).toHaveCount(1);
    return;
  }
  await expect(stars, what).toHaveCount(3);
  const states = expectedStars(own, withHelp);
  for (let k = 0; k < 3; k++) {
    await expect(stars.nth(k), `${what}: star ${k + 1}`).toHaveAttribute('data-state', states[k]);
    await expect(stars.nth(k), `${what}: star ${k + 1} has no text`).toHaveText(''); // AC-M14-36: was ★ / ☆
    await expect(stars.nth(k).locator('svg'), `${what}: star ${k + 1} is one svg`).toHaveCount(1);
  }
  await expect(t.locator('[aria-label*="of 3 stars"]').first(), `${what}: the stars' label`).toHaveAttribute('aria-label', starsLabel(own, withHelp));
  const slot = t.locator('[data-testid="level-tile-assisted"]');
  await expect(slot, `${what}: the M6 badge slot stays`).toHaveCount(1);
  await expect(slot).toHaveText('');
  await expect(slot).toBeHidden();
}

// ---- AC-M8-08 ----

// Decisions 1 and 10: seeing the guide makes the visit's passes assisted; stars earned only with help are semi-solid.
test('AC-M8-08: the example: hint 3 and a ★★★ pass show three semi-solid stars; a later own ★★ pass makes two of them solid', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 3);
  await byTestId(page, 'hint-guide-partial').click(); // close the guide: the visit stays assisted
  await useDesign(page, starter(1).reference); // your own bridge
  expect((await designM8(page)).origin).toBe('player');
  const r = await runTest(page);
  expect(r, 'fixture check: ★★★').toMatchObject({ passed: true, stars: 3 });
  expect((await resultM8(page))!.assisted).toBe(true);
  await expectResultStars(page, 3, true, ['assisted', 'assisted', 'assisted'], 'the assisted ★★★');
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('visit', true));
  await expect(byTestId(page, 'result-next'), 'the next level unlocks').toBeVisible();
  let p = await progressM8(page);
  expect(p[0]).toMatchObject({ stars: 3, ownStars: 0, assistedStars: 3, bestCost: null });
  expect(p[1].unlocked).toBe(true);
  await byTestId(page, 'result-levels').click();
  await expectTile(page, 0, 0, 3, 'after the assisted ★★★');
  await expectTile(page, 1, 0, 0, 'level 2');

  await startLevel(page, 1); // a new visit
  expect((await hints(page)).visitAssisted).toBe(false);
  await useDesign(page, twoStarDesign());
  const own = await runTest(page);
  expect(own, 'fixture check: your own ★★').toMatchObject({ passed: true, stars: 2 });
  expect((await resultM8(page))!.assisted).toBe(false);
  await expectResultStars(page, 2, false, ['solid', 'solid', 'empty'], 'your own ★★');
  await expect(byTestId(page, 'result-assisted'), 'an own pass never shows the line').toBeHidden();
  p = await progressM8(page);
  expect(p[0]).toMatchObject({ stars: 3, ownStars: 2, assistedStars: 3, bestCost: own.cost });
  await byTestId(page, 'result-levels').click();
  await expectTile(page, 0, 2, 3, 'two solid and one semi-solid');
});

test('AC-M8-08: after an assisted pass, a star is solid if you already have it yourself, and semi-solid otherwise', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, twoStarDesign());
  expect((await runTest(page)).stars, 'fixture check: your own ★★').toBe(2);
  await byTestId(page, 'result-back').click();
  await revealTo(page, 3);
  await useDesign(page, starter(1).reference);
  await runTest(page);
  await expectResultStars(page, 3, true, ['solid', 'solid', 'assisted'], 'own ★★, then an assisted ★★★');
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('visit', true));
  await byTestId(page, 'result-levels').click();
  await expectTile(page, 0, 2, 3, 'own ★★ and ★★★ with help');
});

test('AC-M8-08: help on a level you already have ★★★ on yourself changes no star you can see', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  expect((await passWithReference(page, 1)).stars, 'fixture check: your own ★★★').toBe(3);
  await byTestId(page, 'result-back').click();
  await revealTo(page, 3);
  await runTest(page);
  expect((await resultM8(page))!.assisted).toBe(true);
  await expectResultStars(page, 3, true, ['solid', 'solid', 'solid'], 'an assisted ★★★ after your own');
  await expect(byTestId(page, 'result-assisted'), 'no star is semi-solid, so no outline sentence').toHaveText(assistedLine('visit', false));
  await byTestId(page, 'result-levels').click();
  await expectTile(page, 0, 3, 3, 'still three solid stars');
});

test('AC-M8-08: with the loaded solution, the line gives the visit as the reason first, and on a later visit the design', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  await runTest(page);
  expect((await resultM8(page))!.assisted).toBe(true);
  await expect(byTestId(page, 'result-assisted'), 'the visit applies first').toHaveText(assistedLine('visit', true));

  await byTestId(page, 'result-levels').click();
  await startLevel(page, 1);
  expect((await designM8(page)).origin, 'the loaded design is kept').toBe('solution');
  const r = await runTest(page);
  expect((await resultM8(page))!.assisted).toBe(true);
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('origin', true));
  await expectResultStars(page, r.stars, true, expectedStars(0, r.stars), 'the loaded solution on a later visit');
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
// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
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

  await byTestId(page, 'result-levels').click();
  await startLevel(page, 1);
  await runTest(page);
  await expect(byTestId(page, 'result-hints'), 'a later visit: the count is the level’s').toHaveText('Hints used: 2 of 4');

  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();
  await openFreeBuild(page);
  const warren = loadFixture<{ members: { material: string }[] }>('designs/balance-warren.json');
  for (const m of warren.members) if (m.material === 'wood') m.material = 'steel';
  await useDesign(page, warren);
  await runTest(page);
  await expect(byTestId(page, 'result-hints')).toBeHidden();
  await expect(byTestId(page, 'result-assisted')).toBeHidden();
  expect((await resultM8(page))!.hintsUsed).toBe(0);
});

test('AC-M8-16: the M8 lines are text, the panel keeps its buttons, and Replay from an assisted result comes back with the same stars and lines', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await passWithReference(page, 1);
  const ownButtons = await panelButtons(page);
  expect(ownButtons).toEqual(expect.arrayContaining(['result-back', 'result-next', 'result-levels', 'result-replay']));
  expect(ownButtons, 'no Retry (decision 16)').not.toContain('result-retry');
  await expect(byTestId(page, 'result-retry')).toHaveCount(0);

  await byTestId(page, 'result-levels').click();
  await startLevel(page, 2);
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
  const before = (await resultM8(page))!;
  const states = await byTestId(page, 'result-stars').locator('[data-testid="result-star"]').evaluateAll((s) => s.map((e) => e.getAttribute('data-state')));
  expect(states, 'fixture check: semi-solid stars').toContain('assisted');
  await openReplay(page);
  await expect(byTestId(page, 'result-assisted')).toBeHidden();
  await byTestId(page, 'replay-close').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  expect(await byTestId(page, 'result-panel').innerText()).toBe(text);
  expect(await resultM8(page)).toEqual(before);
  await expectResultStars(page, before.stars, true, states as string[], 'after the replay');
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('visit', true));
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
});

test('AC-M8-16: level-select tiles keep their M6 layout: semi-solid stars take the same space, and the name and stars stay inside the tile', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await loadSolution(page);
  await runTest(page);
  await byTestId(page, 'result-levels').click();
  await expectTile(page, 0, 0, 3, 'semi-solid stars');
  await expectTile(page, 1, 0, 0, 'not played yet');

  type Box = { x: number; y: number; width: number; height: number };
  const [helped, plain] = [(await tile(page, 0).boundingBox())!, (await tile(page, 1).boundingBox())!];
  expect(Math.abs(helped.width - plain.width), 'same width as a tile without semi-solid stars').toBeLessThanOrEqual(0.5);
  expect(Math.abs(helped.height - plain.height), 'same height').toBeLessThanOrEqual(0.5);
  const inside = (b: Box, t: Box) => b.x >= t.x - 0.5 && b.y >= t.y - 0.5 && b.x + b.width <= t.x + t.width + 0.5 && b.y + b.height <= t.y + t.height + 0.5;
  await expect(tile(page, 0).locator('.level-name')).toBeVisible();
  expect(inside((await tile(page, 0).locator('.level-name').boundingBox())!, helped), 'the name is inside the tile').toBe(true);
  for (let k = 0; k < 3; k++) {
    const a = (await tile(page, 0).locator('[data-testid="level-star"]').nth(k).boundingBox())!;
    const b = (await tile(page, 0).locator('[data-testid="level-star"]').nth(0).boundingBox())!; // AC-M13-15: tile 2 has no stars now
    expect(inside(a, helped), `semi-solid star ${k + 1} is inside the tile`).toBe(true);
    expect(Math.abs(a.width - b.width), `star ${k + 1}: the same width as the first star`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(a.height - b.height), `star ${k + 1}: the same height`).toBeLessThanOrEqual(0.5);
  }
});
