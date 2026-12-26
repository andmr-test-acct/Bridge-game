// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M8 acceptance: the Hint button reveals the four hints in order (AC-M8-01), and what's kept between visits
// (AC-M8-02).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions): the Build toolbar gains "hint-button"
// after Force Analysis: "Hint (N left)", then "No more hints" (disabled); its title names the next hint, e.g.
// "Next: Part of the solution". "hint-panel" (under "level-note") is hidden until the first hint; it holds
// "hint-toggle" ("Hide hints"; collapsed, the panel is one row reading "Show hints (N)"), "assist-note", and one
// "hint-item" per revealed hint (data-index 1 to 4, data-expanded), starting "Hint N: {title}":
//   hints 1 and 2: their text, exactly as in the level JSON;
//   hint 3: "{n} of the solution's {m} members, as a see-through guide." and "hint-guide-partial" (aria-pressed);
//   hint 4: "hint-guide-full" (aria-pressed) and, while the full guide is on, "solution-cost" and "solution-load".
// Revealing hint 3 turns the partial guide on; revealing hint 4 turns the full guide on in its place. One guide at a
// time; pressing the guide that's showing hides it. Hints 3 and 4 ask first ("hint-confirm"; confirm.spec.ts).
// On a new visit hints 1 and 2 show their text; 3 and 4 are collapsed (data-expanded="false": heading and Show guide);
// the guide is off and the visit isn't assisted.
// Hook: getHints(), getDrawnOverlay() (tests/support/hook-m08.ts).
import { expect, test, type Locator, type Page } from '@playwright/test';
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { drawnOverlay, hints } from '../../support/hook-m08';
import { HINT_TITLES, helpLevel, hintItem, money, nextFrame, partialIdsOf, partialLine, referenceCost, revealTo, starter, storage, unlockAll } from '../../support/help';
import { openApp, passWithReference, startLevel } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { RIVER_CROSSING } from '../../support/level-ids';
import { frozenRiverJson, useFrozenRivers } from '../../support/m16-frozen-browser';
import { hintLeft } from '../../support/hint-label'; // M23 revision (AC-M23-88)

const build = useTestBuild();
useFrozenRivers();
const items = (page: Page) => byTestId(page, 'hint-panel').locator('[data-testid="hint-item"]');

async function expectStartsWith(l: Locator, prefix: string, what: string) {
  await expect(l, what).toBeVisible();
  const text = (await l.innerText()).replace(/\s+/g, ' ').trim();
  expect(text.startsWith(prefix), `${what}: "${text.slice(0, 80)}" starts with "${prefix}"`).toBe(true);
}

/** Hint n's item is listed, with its heading, and (for hints 1 and 2) its text exactly. */
async function expectHint(page: Page, n: number, text?: string) {
  const item = hintItem(page, n);
  await expect(item).toHaveCount(1);
  await expectStartsWith(item, `Hint ${n}: ${HINT_TITLES[n - 1]}`, `hint ${n}`);
  if (text !== undefined) await expect(item).toContainText(text);
}

// ---- AC-M8-01 ----

test('AC-M8-01: each press reveals exactly the next hint; the label counts down from "Hint (4 left)" and the title names the next hint', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const level = starter(1);
  expect(level.hints, 'fixture check: First crossing has hints (AC-M8-11)').toBeDefined();
  const [t1, t2] = level.hints!.text;
  const button = byTestId(page, 'hint-button');
  await expect(button).toHaveText(hintLeft(4));
  await expect(button).toHaveAttribute('title', 'Next: Getting started');
  await expect(byTestId(page, 'hint-panel'), 'no panel before the first hint').toBeHidden();
  expect(await hints(page)).toMatchObject({ available: true, revealed: 0, texts: [], panelOpen: false, guide: 'off', visitAssisted: false });

  await button.click();
  await expect(byTestId(page, 'hint-panel')).toBeVisible();
  await expect(items(page)).toHaveCount(1);
  await expectHint(page, 1, t1);
  await expect(button).toHaveText(hintLeft(3));
  await expect(button).toHaveAttribute('title', 'Next: The core idea');
  expect(await hints(page)).toMatchObject({ revealed: 1, texts: [t1], panelOpen: true, guide: 'off' });

  await button.click();
  await expect(items(page)).toHaveCount(2);
  await expectHint(page, 2, t2);
  await expect(button).toHaveText(hintLeft(2));
  await expect(button).toHaveAttribute('title', 'Next: Part of the solution');
  expect(await hints(page)).toMatchObject({ revealed: 2, texts: [t1, t2], guide: 'off' });

  await button.click();
  await byTestId(page, 'hint-confirm-ok').click();
  await expect(items(page)).toHaveCount(3);
  const partial = partialIdsOf(level);
  expect(partial, 'fixture check: the first third, M1, M5, M6, M7 and M13 (AC-M8-11)').toEqual(['M1', 'M5', 'M6', 'M7', 'M13']);
  await expectHint(page, 3, partialLine(partial.length, level.reference.members.length));
  await expect(hintItem(page, 3).locator('[data-testid="hint-guide-partial"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(button).toHaveText(hintLeft(1));
  await expect(button).toHaveAttribute('title', 'Next: The full solution');
  expect(await hints(page), 'revealing hint 3 turns the partial guide on').toMatchObject({ revealed: 3, texts: [t1, t2], guide: 'partial', partialMembers: partial, partialSource: 'first-third' });

  await button.click();
  await expect(byTestId(page, 'hint-confirm'), 'the visit is assisted, so hint 4 doesn’t ask').toBeHidden();
  await expect(items(page)).toHaveCount(4);
  await expectHint(page, 4);
  await expect(hintItem(page, 4).locator('[data-testid="hint-guide-full"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(byTestId(page, 'hint-guide-partial'), 'the full guide in its place').toHaveAttribute('aria-pressed', 'false');
  expect(await hints(page)).toMatchObject({ revealed: 4, guide: 'full' });
  const cost = referenceCost(level);
  await expect(hintItem(page, 4).locator('[data-testid="solution-cost"]')).toHaveText(`The solution costs ${money(cost)}.`);
  await expect(hintItem(page, 4).locator('[data-testid="solution-load"]')).toBeVisible();
  expect((await hints(page)).solutionCost).toBe(cost);
  await expect(button).toHaveText('No more hints');
  await expect(button).toBeDisabled();

  await button.click({ force: true });
  await expect(items(page)).toHaveCount(4);
  expect((await hints(page)).revealed).toBe(4);
  for (let n = 1; n <= 4; n++) await expect(items(page).nth(n - 1)).toHaveAttribute('data-index', String(n));
});

test('AC-M8-01: one guide at a time; pressing the guide that’s showing hides it; cost and Load into editor only with the full guide', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 4);
  const partial = byTestId(page, 'hint-guide-partial');
  const full = byTestId(page, 'hint-guide-full');
  const state = async () => {
    await nextFrame(page);
    return { guide: (await hints(page)).guide, drawn: (await drawnOverlay(page))?.kind ?? null, partial: await partial.getAttribute('aria-pressed'), full: await full.getAttribute('aria-pressed') };
  };
  expect(await state()).toEqual({ guide: 'full', drawn: 'full', partial: 'false', full: 'true' });
  await expect(full).toHaveText('Hide guide');
  await expect(partial).toHaveText('Show guide');

  await partial.click();
  expect(await state(), 'showing one turns the other off').toEqual({ guide: 'partial', drawn: 'partial', partial: 'true', full: 'false' });
  await expect(partial).toHaveText('Hide guide');
  await expect(full).toHaveText('Show guide');
  // Decision 11: Load into editor (and the cost) show only while the full guide is on.
  await expect(byTestId(page, 'solution-load')).toBeHidden();
  await expect(byTestId(page, 'solution-cost')).toBeHidden();

  await partial.click();
  expect(await state(), 'pressing the guide that’s showing hides it').toEqual({ guide: 'off', drawn: null, partial: 'false', full: 'false' });
  await expect(byTestId(page, 'solution-load')).toBeHidden();

  await full.click();
  await expect(byTestId(page, 'hint-confirm'), 'the visit is already assisted').toBeHidden();
  expect(await state()).toEqual({ guide: 'full', drawn: 'full', partial: 'false', full: 'true' });
  await expect(byTestId(page, 'solution-load')).toBeVisible();
  await expect(byTestId(page, 'solution-cost')).toBeVisible();
  await full.click();
  expect((await state()).guide).toBe('off');
  await expect(byTestId(page, 'solution-load')).toBeHidden();
});

test('AC-M8-01: the cost names the pier when the reference buys one', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevelById(page, RIVER_CROSSING);
  await revealTo(page, 4);
  const river = frozenRiverJson();
  expect(river.reference.piers, 'fixture check: River crossing’s reference buys its pier').toEqual(['P1']);
  await expect(byTestId(page, 'solution-cost')).toHaveText(`The solution costs ${money(referenceCost(river))}, including the pier (${money(river.pierSlots![0].cost)}).`);
});

test('AC-M8-01: hints 1 and 2 are shown exactly as written in the level JSON (custom level)', async ({ page }) => {
  await openLevel(page, build.url(), helpLevel());
  const [t1, t2] = helpLevel().hints.text;
  await revealTo(page, 2);
  await expectHint(page, 1, t1);
  await expectHint(page, 2, t2);
  expect((await hints(page)).texts).toEqual([t1, t2]);
});

test('AC-M8-01: Hide hints collapses the whole panel to "Show hints (N)", hiding nothing and leaving the guide; Hint expands it', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const panel = byTestId(page, 'hint-panel');
  const toggle = byTestId(page, 'hint-toggle');
  await revealTo(page, 3);
  await nextFrame(page);
  const guide = await drawnOverlay(page);
  expect(guide?.kind, 'fixture check: the partial guide is on').toBe('partial');
  await expect(toggle).toHaveText('Hide hints');

  await toggle.click();
  await expect(toggle).toHaveText('Show hints (3)');
  await expect(panel, 'one row').toHaveText('Show hints (3)', { useInnerText: true });
  for (const item of await items(page).all()) await expect(item).toBeHidden();
  await nextFrame(page);
  expect(await hints(page)).toMatchObject({ revealed: 3, panelOpen: false, guide: 'partial' });
  expect(await drawnOverlay(page), 'the guide is left as it is').toEqual(guide);

  await toggle.click();
  await expect(toggle).toHaveText('Hide hints');
  await expect(items(page)).toHaveCount(3);
  for (const item of await items(page).all()) await expect(item).toBeVisible();
  expect((await hints(page)).panelOpen).toBe(true);

  await toggle.click();
  await byTestId(page, 'hint-button').click();
  await expect(toggle, 'a press expands the panel').toHaveText('Hide hints');
  await expect(items(page)).toHaveCount(4);
  expect(await hints(page)).toMatchObject({ revealed: 4, panelOpen: true });
});

// ---- AC-M8-02 ----

test('AC-M8-02: the count is kept per level after level select, another level, and a reload', async ({ page }) => {
  test.setTimeout(90_000); // a full run of level 1
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 2);

  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  expect((await hints(page)).revealed).toBe(2);
  await expect(byTestId(page, 'hint-button')).toHaveText(hintLeft(2));

  await passWithReference(page, 1);
  await byTestId(page, 'result-next').click();
  expect(await hints(page), 'level 2 has its own count').toMatchObject({ available: true, revealed: 0 });
  await revealTo(page, 1);
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  expect((await hints(page)).revealed).toBe(2);

  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevel(page, 1);
  expect((await hints(page)).revealed).toBe(2);
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 2);
  expect((await hints(page)).revealed).toBe(1);
  await expect(byTestId(page, 'hint-button')).toHaveText(hintLeft(3));
});

test('AC-M8-02: on a new visit, hints 1 and 2 show their text, hints 3 and 4 are collapsed, the guide is off and the visit isn’t assisted', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  expect(starter(1).hints, 'fixture check: First crossing has hints (AC-M8-11)').toBeDefined();
  const [t1, t2] = starter(1).hints!.text;
  await revealTo(page, 4);
  expect((await hints(page)).visitAssisted).toBe(true);

  const expectNewVisit = async (how: string) => {
    expect(await hints(page), how).toMatchObject({ revealed: 4, texts: [t1, t2], guide: 'off', visitAssisted: false, confirmOpen: false });
    await nextFrame(page);
    expect(await drawnOverlay(page), how).toBeNull();
    await expectHint(page, 1, t1);
    await expectHint(page, 2, t2);
    for (const [n, button] of [
      [3, 'hint-guide-partial'],
      [4, 'hint-guide-full'],
    ] as const) {
      await expect(hintItem(page, n), `${how}: hint ${n} collapsed`).toHaveAttribute('data-expanded', 'false');
      await expectStartsWith(hintItem(page, n), `Hint ${n}: ${HINT_TITLES[n - 1]}`, `${how}: hint ${n}`);
      await expect(hintItem(page, n).locator(`[data-testid="${button}"]`)).toHaveText('Show guide');
    }
    await expect(hintItem(page, 3), `${how}: just the heading and Show guide`).not.toContainText('as a see-through guide', { useInnerText: true });
    await expect(byTestId(page, 'solution-load')).toBeHidden();
    await expect(byTestId(page, 'solution-cost')).toBeHidden();
    await expect(byTestId(page, 'assist-note'), `${how}: the visit isn't assisted`).toBeHidden();
  };

  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  await expectNewVisit('after level select');
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevel(page, 1);
  await expectNewVisit('after a reload');

  // Showing the guide again asks, then expands that hint and makes the visit assisted.
  await byTestId(page, 'hint-guide-full').click();
  await expect(byTestId(page, 'hint-confirm')).toBeVisible();
  await byTestId(page, 'hint-confirm-ok').click();
  await expect(hintItem(page, 4)).toHaveAttribute('data-expanded', 'true');
  expect(await hints(page)).toMatchObject({ guide: 'full', visitAssisted: true });
  await expect(byTestId(page, 'solution-load')).toBeVisible();
});

test('AC-M8-02: without storage, hints still work for the rest of the session, with no error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
  });
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 3);
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  expect(await hints(page)).toMatchObject({ revealed: 3, guide: 'off', visitAssisted: false });
  await revealTo(page, 4);
  await expect(byTestId(page, 'hint-button')).toHaveText('No more hints');
  expect(errors).toEqual([]);
});

test('AC-M8-02: on a custom level, revealed hints last until another level is loaded, and are never saved', async ({ page }) => {
  await openLevel(page, build.url(), helpLevel());
  const before = await storage(page);
  await revealTo(page, 3);
  expect(await hints(page)).toMatchObject({ available: true, revealed: 3 });

  await byTestId(page, 'test-start').click();
  await byTestId(page, 'sim-reset').click();
  expect((await hints(page)).revealed, 'a test and back keep them').toBe(3);
  expect(await storage(page), 'nothing is saved').toEqual(before);

  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), loadFixture('levels/m6-valid.json'));
  expect(await hints(page)).toMatchObject({ available: false, revealed: 0 });
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), helpLevel());
  expect(await hints(page)).toMatchObject({ available: true, revealed: 0, visitAssisted: false });
  await expect(byTestId(page, 'hint-button')).toHaveText(hintLeft(4));
  expect(await storage(page)).toEqual(before);
});
