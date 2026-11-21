// M8 acceptance: Show Solution asks first (AC-M8-04), the guide leaves your design alone (AC-M8-05), and Load into
// editor with one undo (AC-M8-06).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions):
//   The Build toolbar gains "solution-button" (Show solution) after "hint-button".
//   "solution-confirm": a modal dialog (role="dialog" or a modal <dialog>) titled "Show the solution?", with the body
//   text below, "solution-confirm-ok" (Show solution) and "solution-confirm-cancel" (Cancel). Cancel, Esc and a tap
//   outside the dialog close it, showing and recording nothing. Once confirmed, Show solution opens the panel without
//   asking until you leave the level.
//   "solution-panel" holds "solution-cost" ("The solution costs $X." or "The solution costs $X, including the pier
//   ($1,500)."), "solution-overlay-toggle" (Hide guide / Show guide; aria-pressed="true" while the guide is on),
//   "solution-load" (Load into editor) and "solution-close" (closes the panel and turns the guide off).
//   Load into editor replaces the design with the reference (same joint and member IDs, positions and materials, its
//   piers bought), marked origin 'solution', as one undo step; "message" then reads
//   "Solution loaded. Undo brings your design back. Passing with it marks the level as Assisted."
// Hook: getSolution(), getDrawnOverlay(), getDesign().origin (tests/support/hook-m08.ts).
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, clickAt, cost, editor, level, placeMember, useTestBuild } from '../../support/game';
import { designM8, drawnOverlay, solution } from '../../support/hook-m08';
import { CONFIRM_BODY, CONFIRM_TITLE, LOADED_MESSAGE, money, referenceCost, showSolution, starter, storage, unlockAll } from '../../support/help';
import { openApp, screen, startLevel, useDesign } from '../../support/loop';

const build = useTestBuild();
const CAMERA = { center: { x: 4, y: 0 }, zoom: 50 };
const setCamera = (page: Page, c: { center: { x: number; y: number }; zoom: number }) => page.evaluate((v) => window.__bridgeTest!.setCamera(v), c);
const sorted = <T extends { id: string }>(xs: T[]) => [...xs].sort((a, b) => a.id.localeCompare(b.id));
const memberShape = (ms: { id: string; a: string; b: string; material: string }[]) => sorted(ms.map(({ id, a, b, material }) => ({ id, a, b, material })));
const jointShape = (js: { id: string; x: number; y: number }[]) => sorted(js.map(({ id, x, y }) => ({ id, x, y })));
const piersBought = async (page: Page) => (await level(page)).pierSlots.filter((p) => p.bought).map((p) => p.id);

/** A small design of your own on First crossing: a road piece from A1 and a wood piece below it. */
const OWN = {
  schemaVersion: 1,
  joints: [
    { id: 'K1', x: 2, y: 0 },
    { id: 'K2', x: 1, y: -1 },
  ],
  members: [
    { id: 'R1', a: 'A1', b: 'K1', material: 'road' },
    { id: 'R2', a: 'A3', b: 'K2', material: 'wood' },
  ],
};

// ---- AC-M8-04 ----

// Assumes decision 1: only a loaded solution makes a pass assisted, which is what the dialog's wording says.
test('AC-M8-04: Show solution asks first, with the exact text; Cancel, Esc and a tap outside close it, showing and recording nothing', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const before = await storage(page);
  const d0 = await designM8(page);
  const dialog = byTestId(page, 'solution-confirm');
  await expect(dialog).toBeHidden();

  for (const how of ['cancel', 'esc', 'outside'] as const) {
    await byTestId(page, 'solution-button').click();
    await expect(dialog, how).toBeVisible();
    const role = await dialog.evaluate((el) => el.getAttribute('role') ?? (el.tagName === 'DIALOG' ? 'dialog' : null));
    expect(['dialog', 'alertdialog'], 'a dialog').toContain(role);
    await expect(dialog).toContainText(CONFIRM_TITLE);
    await expect(dialog).toContainText(CONFIRM_BODY);
    await expect(byTestId(page, 'solution-confirm-ok')).toHaveText('Show solution');
    await expect(byTestId(page, 'solution-confirm-cancel')).toHaveText('Cancel');
    expect(await solution(page)).toMatchObject({ available: true, confirmOpen: true, panelOpen: false, overlayOn: false });
    expect(await drawnOverlay(page)).toBeNull();

    if (how === 'cancel') await byTestId(page, 'solution-confirm-cancel').click();
    if (how === 'esc') await page.keyboard.press('Escape');
    if (how === 'outside') await page.mouse.click(5, page.viewportSize()!.height - 5);

    await expect(dialog, how).toBeHidden();
    await expect(byTestId(page, 'solution-panel'), how).toBeHidden();
    expect(await solution(page), how).toMatchObject({ confirmOpen: false, panelOpen: false, overlayOn: false });
    expect(await drawnOverlay(page), how).toBeNull();
    expect(await screen(page), `${how}: still in Build`).toBe('build');
    expect(await designM8(page), `${how}: the design is untouched`).toEqual(d0);
    expect((await editor(page)).placing, `${how}: nothing placed`).toBeNull();
    expect(await storage(page), `${how}: nothing recorded`).toEqual(before);
  }
});

// Assumes decision 1: viewing the solution records nothing.
test('AC-M8-04: confirming opens the panel and turns the guide on; until you leave the level it opens without asking; storage is untouched', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const before = await storage(page);
  await byTestId(page, 'solution-button').click();
  await byTestId(page, 'solution-confirm-ok').click();
  await expect(byTestId(page, 'solution-confirm')).toBeHidden();
  await expect(byTestId(page, 'solution-panel')).toBeVisible();
  expect(await solution(page)).toMatchObject({ available: true, confirmOpen: false, panelOpen: true, overlayOn: true });
  await expect.poll(() => drawnOverlay(page)).not.toBeNull();

  await byTestId(page, 'solution-close').click();
  await expect(byTestId(page, 'solution-panel')).toBeHidden();
  for (let i = 0; i < 2; i++) {
    await byTestId(page, 'solution-button').click();
    expect((await solution(page)).confirmOpen, 'not asked again').toBe(false);
    await expect(byTestId(page, 'solution-confirm')).toBeHidden();
    await expect(byTestId(page, 'solution-panel')).toBeVisible();
    expect(await solution(page)).toMatchObject({ panelOpen: true, overlayOn: true });
    await byTestId(page, 'solution-close').click();
  }
  expect(await storage(page), 'viewing the solution leaves localStorage exactly as it was').toEqual(before);
});

// ---- AC-M8-05 ----

test('AC-M8-05: turning the guide on and off, and closing the panel, leave the design, cost, HUD and undo history alone', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, { ...OWN, members: OWN.members.slice(0, 1), joints: OWN.joints.slice(0, 1) });
  await useDesign(page, OWN);
  await byTestId(page, 'undo').click();
  await byTestId(page, 'redo').click();
  await byTestId(page, 'undo').click(); // now both undo and redo are possible
  const snapshot = async () => {
    const e = await editor(page);
    return {
      design: await designM8(page),
      cost: await cost(page),
      canUndo: e.canUndo,
      canRedo: e.canRedo,
      hudCost: await byTestId(page, 'hud-cost').innerText(),
      hudMembers: await byTestId(page, 'hud-members').innerText(),
    };
  };
  const before = await snapshot();
  expect(before, 'fixture check').toMatchObject({ canUndo: true, canRedo: true });
  const toggle = byTestId(page, 'solution-overlay-toggle');

  await showSolution(page);
  expect(await snapshot(), 'guide on').toEqual(before);
  await expect(toggle).toHaveText('Hide guide');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');

  await toggle.click();
  await expect(toggle).toHaveText('Show guide');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(byTestId(page, 'solution-panel')).toBeVisible();
  expect(await solution(page)).toMatchObject({ panelOpen: true, overlayOn: false });
  await expect.poll(() => drawnOverlay(page)).toBeNull();
  expect(await snapshot(), 'guide off').toEqual(before);

  await toggle.click();
  await expect(toggle).toHaveText('Hide guide');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => drawnOverlay(page)).not.toBeNull();
  expect(await snapshot(), 'guide on again').toEqual(before);

  await byTestId(page, 'solution-close').click();
  await expect(byTestId(page, 'solution-panel')).toBeHidden();
  expect(await solution(page)).toMatchObject({ panelOpen: false, overlayOn: false });
  await expect.poll(() => drawnOverlay(page)).toBeNull();
  expect(await snapshot(), 'closed').toEqual(before);
});

test('AC-M8-05: you keep building with the guide on; clicks go through it to what is yours, or to nothing', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  await useDesign(page, { schemaVersion: 1, joints: [OWN.joints[0]], members: [OWN.members[0]] }); // R1 under the guide's road M1
  await showSolution(page);

  // Build tool: a new member, placed as usual.
  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: -2 }, { x: 1, y: -1 });
  expect((await designM8(page)).members).toHaveLength(2);

  // Select tool: on the guide alone, nothing; over your own member, your member.
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 2, y: 1.5 }); // the middle of the guide's top chord M13
  expect((await editor(page)).selection, 'a guide member is not selectable').toBeNull();
  await clickAt(page, { x: 1, y: 1.5 }); // the guide's joint T1
  expect((await editor(page)).selection, 'a guide joint is not selectable').toBeNull();
  await clickAt(page, { x: 1, y: 0 }); // your R1, under the guide's M1
  expect((await editor(page)).selection).toEqual({ kind: 'member', id: 'R1' });
  expect((await solution(page)).overlayOn).toBe(true);
});

test('AC-M8-05: the panel shows the solution’s cost, including the pier when it buys one', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevel(page, 1);
  await showSolution(page);
  const first = starter(1);
  const c1 = referenceCost(first);
  await expect(byTestId(page, 'solution-cost')).toHaveText(`The solution costs ${money(c1)}.`);
  expect(await solution(page)).toMatchObject({ cost: c1, piers: [] });

  await byTestId(page, 'levels-button').click();
  await startLevel(page, 3);
  await showSolution(page);
  const river = starter(3);
  const c3 = referenceCost(river);
  const pier = river.pierSlots![0].cost;
  expect(river.reference.piers, 'fixture check: River crossing’s reference buys its pier').toEqual(['P1']);
  await expect(byTestId(page, 'solution-cost')).toHaveText(`The solution costs ${money(c3)}, including the pier (${money(pier)}).`);
  expect(await solution(page)).toMatchObject({ cost: c3, piers: ['P1'] });
});

// ---- AC-M8-06 ----

test('AC-M8-06: Load into editor gives the reference, with its pier, as one undo step; the message says so; redo loads it again', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevel(page, 3);
  await setCamera(page, { center: { x: 8, y: 0 }, zoom: 40 });
  await useDesign(page, { schemaVersion: 1, joints: [OWN.joints[0]], members: [OWN.members[0]] });
  const before = await designM8(page);
  const costBefore = await cost(page);
  expect(before.origin).toBe('player');
  expect(await piersBought(page)).toEqual([]);
  const river = starter(3);
  const solutionCost = referenceCost(river);

  // Something selected: loading clears it.
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1, y: 0 });
  expect((await editor(page)).selection).toEqual({ kind: 'member', id: 'R1' });

  await showSolution(page);
  await byTestId(page, 'solution-load').click();
  await expect(byTestId(page, 'message')).toHaveText(LOADED_MESSAGE);
  const expectSolution = async (what: string) => {
    const d = await designM8(page);
    expect(jointShape(d.joints), what).toEqual(jointShape(river.reference.joints));
    expect(memberShape(d.members), what).toEqual(memberShape(river.reference.members));
    expect(d.origin, what).toBe('solution');
    expect(await piersBought(page), what).toEqual(['P1']);
    expect(await cost(page), what).toBe(solutionCost);
    await expect(byTestId(page, 'hud-cost'), what).toContainText(money(solutionCost));
  };
  await expectSolution('loaded');
  expect((await solution(page)).cost).toBe(solutionCost);
  expect((await editor(page)).selection, 'the selection is cleared').toBeNull();

  await byTestId(page, 'undo').click();
  expect(await designM8(page), 'one undo brings your design back').toEqual(before);
  expect(await piersBought(page)).toEqual([]);
  expect(await cost(page)).toBe(costBefore);
  await byTestId(page, 'redo').click();
  await expectSolution('redo');

  // Loading again when the design already is the solution adds no undo step.
  if (!(await byTestId(page, 'solution-panel').isVisible())) await showSolution(page);
  await byTestId(page, 'solution-load').click();
  await expectSolution('loaded twice');
  await byTestId(page, 'undo').click();
  expect(await designM8(page), 'still one undo back to your design').toEqual(before);
  await byTestId(page, 'redo').click();
  await expectSolution('redo again');
});

test('AC-M8-06: the loaded design is saved as the last design straight away, and comes back with origin "solution"', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevel(page, 3);
  const river = starter(3);
  await showSolution(page);
  await byTestId(page, 'solution-load').click();
  const saved = JSON.parse((await storage(page))['bridge-game.progress']!);
  expect(saved.levels['river-crossing'].last.origin, 'saved at once, with its origin').toBe('solution');

  await byTestId(page, 'levels-button').click();
  await startLevel(page, 3);
  expect((await designM8(page)).origin).toBe('solution');

  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevel(page, 3);
  const d = await designM8(page);
  expect(d.origin).toBe('solution');
  expect(memberShape(d.members)).toEqual(memberShape(river.reference.members));
  expect(await piersBought(page)).toEqual(['P1']);
});

test('AC-M8-06: loading cancels a placement in progress, and Force Analysis re-analyses the loaded design', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  await byTestId(page, 'analysis-toggle').click();
  const r0 = (await analysis(page)).revision;
  await byTestId(page, 'tool-build').click();
  await clickAt(page, { x: 0, y: -2 });
  expect((await editor(page)).placing, 'fixture check: a placement is in progress').not.toBeNull();

  await showSolution(page);
  await byTestId(page, 'solution-load').click();
  const e = await editor(page);
  expect(e.placing).toBeNull();
  expect(e.preview).toBeNull();
  const a = await analysis(page);
  expect(a.open).toBe(true);
  expect(a.revision).toBeGreaterThan(r0);
  expect(a.stable).toBe(true);
  expect(a.members.map((m) => m.id).sort()).toEqual(starter(1).reference.members.map((m) => m.id).sort());
});
