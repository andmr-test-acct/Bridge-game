// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M8 acceptance: Load into editor, with one undo (AC-M8-06).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions): hint 4's item holds "hint-guide-full",
// "solution-cost" and "solution-load" (Load into editor), shown only while the full guide is on (decision 11).
// Load into editor replaces the design with the reference (same joint and member IDs, positions and
// materials, its piers bought), marked origin 'solution', as one undo step; any placement is cancelled and the
// selection cleared; Force Analysis re-analyses. "message" then reads "Solution loaded. Undo brings your design back.
// Passes with it count as assisted until it has no members left." The loaded design is saved as the last design at
// once (AC-M6-15).
// Hook: getHints(), getDesign().origin (tests/support/hook-m08.ts).
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, clickAt, cost, editor, level, useTestBuild } from '../../support/game';
import { designM8, hints } from '../../support/hook-m08';
import { LOADED_MESSAGE, money, referenceCost, revealTo, showGuide, starter, storage, unlockAll } from '../../support/help';
import { openApp, startLevel, useDesign } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { RIVER_CROSSING } from '../../support/level-ids';
import { frozenRiverJson, useFrozenRivers } from '../../support/m16-frozen-browser';

const build = useTestBuild();
useFrozenRivers();
const setCamera = (page: Page, c: { center: { x: number; y: number }; zoom: number }) => page.evaluate((v) => window.__bridgeTest!.setCamera(v), c);
const sorted = <T extends { id: string }>(xs: T[]) => [...xs].sort((a, b) => a.id.localeCompare(b.id));
const memberShape = (ms: { id: string; a: string; b: string; material: string }[]) => sorted(ms.map(({ id, a, b, material }) => ({ id, a, b, material })));
const jointShape = (js: { id: string; x: number; y: number }[]) => sorted(js.map(({ id, x, y }) => ({ id, x, y })));
const piersBought = async (page: Page) => (await level(page)).pierSlots.filter((p) => p.bought).map((p) => p.id);
const OWN = { schemaVersion: 1, joints: [{ id: 'K1', x: 2, y: 0 }], members: [{ id: 'R1', a: 'A1', b: 'K1', material: 'road' }] };

// Decision 11: Load into editor shows only while the full guide is on.
test('AC-M8-06: Load into editor shows only while the full guide is on', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const load = byTestId(page, 'solution-load');
  await expect(load, 'before hint 4').toBeHidden();
  await revealTo(page, 3);
  await expect(load, 'hint 3: the partial guide').toBeHidden();
  await revealTo(page, 4);
  expect((await hints(page)).guide).toBe('full');
  await expect(load).toBeVisible();
  await byTestId(page, 'hint-guide-partial').click();
  await expect(load, 'the partial guide').toBeHidden();
  await byTestId(page, 'hint-guide-partial').click();
  await expect(load, 'no guide').toBeHidden();
  await showGuide(page, 'full');
  await expect(load).toBeVisible();
});

test('AC-M8-06: Load into editor gives the reference, with its pier, as one undo step; the message says so; redo loads it again', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevelById(page, RIVER_CROSSING);
  await setCamera(page, { center: { x: 8, y: 0 }, zoom: 40 });
  await useDesign(page, OWN);
  const before = await designM8(page);
  const costBefore = await cost(page);
  expect(before.origin).toBe('player');
  expect(await piersBought(page)).toEqual([]);
  const river = frozenRiverJson();
  const solutionCost = referenceCost(river);

  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1, y: 0 });
  expect((await editor(page)).selection, 'fixture check: something selected').toEqual({ kind: 'member', id: 'R1' });

  await revealTo(page, 4);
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
  expect((await hints(page)).solutionCost).toBe(solutionCost);
  expect((await editor(page)).selection, 'the selection is cleared').toBeNull();

  await byTestId(page, 'undo').click();
  expect(await designM8(page), 'one undo brings your design back').toEqual(before);
  expect(await piersBought(page)).toEqual([]);
  expect(await cost(page)).toBe(costBefore);
  await byTestId(page, 'redo').click();
  await expectSolution('redo');

  // Loading again when the design already is the solution adds no undo step.
  await showGuide(page, 'full');
  await byTestId(page, 'solution-load').click();
  await expectSolution('loaded twice');
  await byTestId(page, 'undo').click();
  expect(await designM8(page), 'still one undo back to your design').toEqual(before);
  await byTestId(page, 'redo').click();
  await expectSolution('redo again');
});

test('AC-M8-06: the loaded design is saved as the last design straight away, and comes back with origin "solution"', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevelById(page, RIVER_CROSSING);
  const river = frozenRiverJson();
  await revealTo(page, 4);
  await byTestId(page, 'solution-load').click();
  const saved = JSON.parse((await storage(page))['bridge-game.progress']!);
  expect(saved.levels['river-crossing'].last.origin, 'saved at once, with its origin').toBe('solution');

  await byTestId(page, 'levels-button').click();
  await startLevelById(page, RIVER_CROSSING);
  expect((await designM8(page)).origin).toBe('solution');

  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevelById(page, RIVER_CROSSING);
  const d = await designM8(page);
  expect(d.origin).toBe('solution');
  expect(memberShape(d.members)).toEqual(memberShape(river.reference.members));
  expect(await piersBought(page)).toEqual(['P1']);
});

test('AC-M8-06: loading cancels a placement in progress, and Force Analysis re-analyses the loaded design', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, { center: { x: 4, y: 0 }, zoom: 50 });
  await revealTo(page, 4);
  await byTestId(page, 'analysis-toggle').click();
  const r0 = (await analysis(page)).revision;
  await byTestId(page, 'tool-build').click();
  await clickAt(page, { x: 0, y: -2 });
  expect((await editor(page)).placing, 'fixture check: a placement is in progress').not.toBeNull();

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
