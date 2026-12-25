import { openFreeBuild } from '../../support/free-build';
// M9 acceptance: Explain, and the side panel on the right (AC-M9-13).
//
// Contract (data-testid, docs/acceptance/M09-explanations.md, Conventions; decision 8):
//   The result panel gains "result-explain" after "failure-banner", after every loss (sandbox and custom levels too);
//   the replay bar gains "replay-explain" inside the existing "replay-explain-slot". Both hidden after a pass
//   (decision 7), including a win that's over budget. Explain opens "explain-panel" (role="complementary", data-rule,
//   data-variant) on the right, below the HUD: "card-context", "card-title", "card-what", "card-why", "card-fix" (one
//   "card-fix-option" per fix), "card-see-it" and "card-close". While it's open both Explain buttons have
//   aria-pressed="true". It stays open across the replay and the result panel, after See it, and through every other
//   return to Build that stays on the level: Back to build, the replay's Back to build, Esc on the result panel and a
//   tap outside it (decision 15, amended 2026-11-29). It closes only with Close, a new test (there's no Retry: M8
//   decision 16), leaving the level (Level select, the Levels button, the browser's Back out of Build or the result
//   panel) and a reload. Esc and Back keep their M6/M7/M8 meanings and close it only when they leave the level.
//   Opening and closing it changes nothing else.
// Hook: getExplanation(), getFocus() (tests/support/hook-m09.ts); getReplay() (M7).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, design, editor, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { explanation, focus } from '../../support/hook-m09';
import { replay } from '../../support/hook-m07';
import { starter } from '../../support/help';
import { openApp, result, runTest, screen, startLevel, useDesign } from '../../support/loop';
import { openReplay, pauseReplay, seek } from '../../support/replay';
import { boxOf, expectPanelClear, failFixture, openExplain, panel, PANEL_NEIGHBOURS, storage } from '../../support/explain';
import { diagnosisFixture } from '../../support/diagnosis';

const build = useTestBuild();
const EMPTY = { schemaVersion: 1, joints: [], members: [] };

/** The panel is open with the same card as before. */
async function expectStillOpen(page: Page, card: unknown, where: string) {
  await expect(panel(page), where).toBeVisible();
  expect(await explanation(page), `${where}: the same card`).toEqual(card);
}
async function expectClosed(page: Page, where: string) {
  await expect(panel(page), where).toBeHidden();
  expect(await explanation(page), where).toBeNull();
}

// ---- Where Explain is ----

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M9-13: after a loss the result panel shows Explain after the failure banner, on a custom level, a starter level and in the sandbox', async ({ page }) => {
  test.setTimeout(90_000);
  await failFixture(page, build.url(), 'long-wood-strut');
  await expect(byTestId(page, 'result-explain')).toBeVisible();
  const order = await page.evaluate(() => {
    const banner = document.querySelector('[data-testid="failure-banner"]')!;
    const explain = document.querySelector('[data-testid="result-explain"]')!;
    return !!(banner.compareDocumentPosition(explain) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(order, 'Explain comes after the failure banner').toBe(true);

  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, EMPTY);
  expect((await runTest(page)).passed).toBe(false);
  await expect(byTestId(page, 'result-explain'), 'a starter level').toBeVisible();

  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();
  await openFreeBuild(page);
  await useDesign(page, EMPTY);
  expect((await runTest(page)).passed).toBe(false);
  await expect(byTestId(page, 'result-explain'), 'the sandbox').toBeVisible();
});

test('AC-M9-13: the replay bar shows Explain inside replay-explain-slot, which stays at least 44 px wide', async ({ page }) => {
  await failFixture(page, build.url(), 'long-wood-strut');
  await openReplay(page);
  const slot = page.locator('[data-testid="replay-bar"] [data-testid="replay-explain-slot"]');
  await expect(slot).toHaveCount(1);
  await expect(slot.locator('[data-testid="replay-explain"]')).toBeVisible();
  expect((await slot.boundingBox())!.width).toBeGreaterThanOrEqual(44);
});

// Decision 7: no card after a pass, even one that's over budget.
test('AC-M9-13: after a pass both Explain buttons are hidden, including a win that’s over budget', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  // Fixture check: after a loss on the same level both buttons are there, so their absence below means something.
  await useDesign(page, EMPTY);
  expect((await runTest(page)).passed).toBe(false);
  await expect(byTestId(page, 'result-explain'), 'fixture check: Explain after a loss').toBeVisible();
  await openReplay(page);
  await expect(byTestId(page, 'replay-explain'), 'fixture check: Explain in the replay after a loss').toBeVisible();
  await byTestId(page, 'replay-build').click();

  await useDesign(page, starter(1).reference);
  expect((await runTest(page)).passed, 'fixture check: a pass').toBe(true);
  await expect(byTestId(page, 'result-explain')).toBeHidden();
  await openReplay(page);
  await expect(byTestId(page, 'replay-explain')).toBeHidden();

  await openLevel(page, build.url(), loadFixture('levels/m6-tight.json'));
  await useDesign(page, loadFixture('designs/m4-king-post.json'));
  const r = await runTest(page);
  expect(r, 'fixture check: the vehicle crossed, over budget').toMatchObject({ outcome: 'win', passed: false });
  await expect(byTestId(page, 'result-explain')).toBeHidden();
  await openReplay(page);
  await expect(byTestId(page, 'replay-explain')).toBeHidden();
});

// ---- The panel ----

test('AC-M9-13: Explain opens the panel on the right, below the HUD, overlapping nothing; the result panel and replay bar take the width left of it', async ({ page }) => {
  await failFixture(page, build.url(), 'long-wood-strut');
  const card = await openExplain(page);
  const p = panel(page);
  await expect(p).toHaveAttribute('role', 'complementary');
  await expect(p).toHaveAttribute('data-rule', card.rule);
  if (card.variant) await expect(p).toHaveAttribute('data-variant', card.variant);
  await expect(byTestId(page, 'card-context')).toHaveText('About your last test');
  await expect(byTestId(page, 'card-title')).toHaveText(card.title);
  await expect(byTestId(page, 'card-what')).toHaveText(card.what);
  await expect(byTestId(page, 'card-why')).toHaveText(card.why);
  await expect(byTestId(page, 'card-fix').locator('[data-testid="card-fix-option"]')).toHaveCount(card.fixes.length);
  for (const id of ['card-see-it', 'card-close']) await expect(byTestId(page, id)).toBeVisible();

  const vp = page.viewportSize()!;
  const box = (await boxOf(p))!;
  expect(box.x + box.width, 'on the right edge').toBeGreaterThanOrEqual(vp.width - 24);
  expect(box.x, 'on the right half').toBeGreaterThan(vp.width / 2);
  const hud = await boxOf(page.locator('.hud'));
  if (hud) expect(box.y, 'below the HUD').toBeGreaterThanOrEqual(hud.y + hud.height - 0.5);
  await expectPanelClear(page, PANEL_NEIGHBOURS(page), 'the result panel');
  const resultBox = (await boxOf(byTestId(page, 'result-panel')))!;
  expect(resultBox.x + resultBox.width, 'the result panel is left of it').toBeLessThanOrEqual(box.x + 0.5);

  await openReplay(page);
  await expectPanelClear(page, PANEL_NEIGHBOURS(page), 'the replay');
  const bar = (await boxOf(byTestId(page, 'replay-bar')))!;
  expect(bar.x + bar.width, 'the replay bar is left of it').toBeLessThanOrEqual(box.x + 0.5);
});

test('AC-M9-13: while the panel is open both Explain buttons show as pressed; pressing one again does nothing more', async ({ page }) => {
  await failFixture(page, build.url(), 'long-wood-strut');
  const card = await openExplain(page);
  await expect(byTestId(page, 'result-explain')).toHaveAttribute('aria-pressed', 'true');
  await byTestId(page, 'result-explain').click();
  await expectStillOpen(page, card, 'pressed again');
  await openReplay(page);
  await expect(byTestId(page, 'replay-explain')).toHaveAttribute('aria-pressed', 'true');
  await byTestId(page, 'replay-explain').click();
  await expectStillOpen(page, card, 'pressed again in the replay');
  await byTestId(page, 'card-close').click();
  await expectClosed(page, 'closed');
  await expect(byTestId(page, 'replay-explain')).toHaveAttribute('aria-pressed', 'false');
});

// ---- It stays open ----

test('AC-M9-13: it stays open while the replay plays, is scrubbed and stepped, and while you switch between the result panel and the replay', async ({ page }) => {
  await failFixture(page, build.url(), 'long-wood-strut');
  const card = await openExplain(page, 'result');
  const opened = await openReplay(page);
  await expectStillOpen(page, card, 'result panel → replay');
  await byTestId(page, 'replay-play').click();
  await page.waitForTimeout(300);
  await expectStillOpen(page, card, 'playing');
  await pauseReplay(page);
  await seek(page, Math.floor(opened.frameCount / 3));
  await expectStillOpen(page, card, 'scrubbed');
  await byTestId(page, 'replay-step-forward').click();
  await byTestId(page, 'replay-step-back').click();
  await expectStillOpen(page, card, 'stepped');
  await byTestId(page, 'replay-close').click();
  await expectStillOpen(page, card, 'replay → result panel');

  // Opened from the replay bar, the same.
  await byTestId(page, 'card-close').click();
  await openReplay(page);
  const fromReplay = await openExplain(page, 'replay');
  expect(fromReplay).toEqual(card);
  await byTestId(page, 'replay-close').click();
  await expectStillOpen(page, card, 'opened in the replay, back on the result panel');
});

// Decision 15 (amended 2026-11-29, replacing decision 14): the panel stays open through every return to Build that
// stays on the level, not only See it.
test('AC-M9-13: Back to build, the replay’s Back to build, Esc on the result panel and a tap outside it keep the panel open in Build', async ({ page }) => {
  test.setTimeout(120_000);
  await failFixture(page, build.url(), 'long-wood-strut');
  let first: unknown = null;
  for (const route of ['back', 'replay-build', 'esc', 'outside'] as const) {
    if (route !== 'back') await runTest(page);
    await expectClosed(page, `fixture check: the new test closed it (${route})`);
    const card = await openExplain(page);
    first ??= card;
    expect(card, 'the same design, the same card').toEqual(first);
    if (route === 'back') await byTestId(page, 'result-back').click();
    if (route === 'replay-build') {
      await openReplay(page);
      await byTestId(page, 'replay-build').click();
    }
    if (route === 'esc') await page.keyboard.press('Escape');
    if (route === 'outside') await page.mouse.click(5, page.viewportSize()!.height - 5);
    await expect(byTestId(page, 'result-panel'), route).toBeHidden();
    await expect(byTestId(page, 'replay-bar'), route).toBeHidden();
    expect(await screen(page), route).toBe('build');
    await expectStillOpen(page, card, `back to Build by ${route}`);
    await expect(byTestId(page, 'card-context')).toHaveText('About your last test');
  }
});

test('AC-M9-13: after See it, and after Back to build, it stays open in Build while you edit; card-context then notes a changed design', async ({ page }) => {
  test.setTimeout(90_000);
  await failFixture(page, build.url(), 'long-wood-strut');
  for (const route of ['see-it', 'back'] as const) {
    if (route === 'back') await runTest(page);
    const card = await openExplain(page);
    await byTestId(page, route === 'see-it' ? 'card-see-it' : 'result-back').click();
    expect(await screen(page)).toBe('build');
    await expectStillOpen(page, card, `after ${route}`);
    await expect(byTestId(page, 'card-context')).toHaveText('About your last test');
    const d = await design(page);
    await useDesign(page, { schemaVersion: 1, joints: d.joints, members: d.members.slice(1).map(({ id, a, b, material }) => ({ id, a, b, material })) });
    await expect(byTestId(page, 'card-context'), `${route}: an edit`).toHaveText("About your last test (you've changed the design since)");
    expect((await explanation(page))!.context).toBe("About your last test (you've changed the design since)");
    await expect(panel(page), `${route}: still open while you edit`).toBeVisible();
    await useDesign(page, diagnosisFixture('long-wood-strut').designJson); // back to the tested design for the next run
  }
});

// ---- It closes ----

test('AC-M9-13: it closes with Close, and with a new test', async ({ page }) => {
  test.setTimeout(90_000);
  await failFixture(page, build.url(), 'long-wood-strut');
  await openExplain(page);
  await byTestId(page, 'card-close').click();
  await expectClosed(page, 'Close');

  // Decision 15: back in Build the panel is still open; a new test closes it.
  await openExplain(page);
  await byTestId(page, 'result-back').click();
  await expect(panel(page), 'fixture check: still open in Build').toBeVisible();
  await byTestId(page, 'test-start').click();
  await expectClosed(page, 'a new test');
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });

  // And with Close, from Build.
  await openExplain(page);
  await byTestId(page, 'result-back').click();
  await expect(panel(page)).toBeVisible();
  await byTestId(page, 'card-close').click();
  await expectClosed(page, 'Close in Build');
});

test('AC-M9-13: it closes when you leave the level: Level select, the Levels button, the browser’s Back out of Build or the result panel, and a reload', async ({ page }) => {
  test.setTimeout(120_000);
  const fail = async () => {
    await useDesign(page, EMPTY);
    expect((await runTest(page)).passed).toBe(false);
    return openExplain(page);
  };
  await openApp(page, build.url());
  await startLevel(page, 1);

  await fail();
  await byTestId(page, 'result-levels').click();
  await expectClosed(page, 'Level select');

  await startLevel(page, 1);
  await fail();
  await byTestId(page, 'result-back').click(); // decision 15: back in Build the panel is still open
  await expect(panel(page)).toBeVisible();
  await byTestId(page, 'levels-button').click();
  await expectClosed(page, 'the Levels button');

  await startLevel(page, 1);
  await fail();
  await byTestId(page, 'card-see-it').click();
  await expect(panel(page)).toBeVisible();
  await page.goBack();
  expect(await screen(page)).toBe('levels');
  await expectClosed(page, 'Back out of Build');

  await startLevel(page, 1);
  await fail();
  await page.goBack();
  expect(await screen(page), 'Back from the result panel leaves the level (M6)').not.toBe('build');
  await expectClosed(page, 'Back out of the result panel');

  await startLevel(page, 1);
  await fail();
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await expectClosed(page, 'a reload');
});

// ---- Esc and Back keep their meanings ----

test('AC-M9-13: Esc and Back keep their meanings; moving between the replay and the result panel, Esc on the result panel and Esc in Build don’t close the panel', async ({ page }) => {
  test.setTimeout(90_000);
  await failFixture(page, build.url(), 'long-wood-strut');
  const card = await openExplain(page);
  await openReplay(page);
  await page.keyboard.press('Escape');
  await expect(byTestId(page, 'replay-bar'), 'Esc on the replay: the result panel').toBeHidden();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  await expectStillOpen(page, card, 'Esc on the replay');

  await openReplay(page);
  await page.goBack();
  await expect(byTestId(page, 'result-panel'), 'Back from the replay: the result panel').toBeVisible();
  await expectStillOpen(page, card, 'Back from the replay');

  // Esc on the result panel goes back to Build, and the panel stays open there (decision 15; also tested above).
  await page.keyboard.press('Escape');
  expect(await screen(page), 'Esc on the result panel: Build').toBe('build');
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expectStillOpen(page, card, 'Esc on the result panel');

  // In Build: Esc cancels a placement, then clears the selection, then the focus.
  await byTestId(page, 'card-see-it').click();
  expect(await focus(page), 'fixture check: See it set a focus').not.toBeNull();
  await page.keyboard.press('Escape');
  expect((await editor(page)).selection, 'Esc clears the selection').toBeNull();
  expect(await focus(page), 'Esc in Build clears the focus').toBeNull();
  await byTestId(page, 'tool-build').click();
  await clickAt(page, { x: 0, y: 0 }); // anchor A1: a placement starts
  expect((await editor(page)).placing, 'fixture check: placing').not.toBeNull();
  await page.keyboard.press('Escape');
  expect((await editor(page)).placing, 'Esc cancels a placement').toBeNull();
  await expectStillOpen(page, card, 'Esc in Build');
});

// ---- What it changes ----

test('AC-M9-13: opening and closing the panel changes nothing else: the result, the replay’s frame and play state, the design and localStorage', async ({ page }) => {
  await failFixture(page, build.url(), 'long-wood-strut');
  const before = { result: await result(page), design: await design(page), storage: await storage(page) };
  await openExplain(page);
  await byTestId(page, 'card-close').click();
  expect(await result(page)).toEqual(before.result);
  expect(await design(page)).toEqual(before.design);
  expect(await storage(page)).toEqual(before.storage);

  const opened = await openReplay(page);
  await pauseReplay(page);
  await seek(page, Math.floor(opened.frameCount / 2));
  const shown = await replay(page);
  await byTestId(page, 'replay-explain').click();
  await expect(panel(page)).toBeVisible();
  expect(await replay(page), 'the replay’s frame and play state').toEqual(shown);
  await byTestId(page, 'card-close').click();
  expect(await replay(page)).toEqual(shown);
  expect(await design(page)).toEqual(before.design);
  expect(await storage(page)).toEqual(before.storage);
});
