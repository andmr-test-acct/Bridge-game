// M19a revision, 2026-12-22 (AC-M19-04): levels open on 0.5 m, so the two AC-M8-14 tests that expect 1 m snap points set the 1 m grid.
// Revised 2026-12-16 for M16b (AC-M16-14 and AC-M16-11), in 'AC-M8-13: a pier the reference buys is drawn see-through…'.
// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M8 acceptance: the guide leaves your design alone (AC-M8-05), how it is drawn (AC-M8-13) and tracing snaps to it
// (AC-M8-14).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   src/render/solution-overlay.ts overlayShapes(game, camera): DrawnOverlay | null, in screen pixels; the hook's
//   getDrawnOverlay() reports it (null whenever it isn't drawn: guide off, Force Analysis open, Test mode, the result
//   panel, the replay). Revised 2026-11-22 (decision 14): drawDesign draws the see-through piers after the pier slots
//   and before your members; the guide's dashed members and rings after your members, anchors and joints; and your
//   placement preview, invalid-drag ring, placement start, snap highlights and cursor after the guide.
//   `kind` is 'partial' or 'full'. The partial guide draws exactly partialIds(level) (the first third of the span,
//   or the level's hints.partial override; getHints().partialSource says which), the full guide
//   every reference member: from/to at their ends' screen positions, dashed ([10, 6]) in the guide colour #c026d3,
//   4 px wide for road and 3 px otherwise, at alpha 0.9, or 0.25 when matched (one of your members has ends at its two
//   end positions within 0.01 m, either order, any material). `joints`: the joints of the members shown, matched
//   when one of your joints, an anchor or a bought pier is within 0.01 m. `piers`: piers the members shown attach to
//   that you haven't bought. Open question A (assumed: the criteria as they stand): matching ignores the material, and
//   the guide has one colour rather than the materials' colours.
//   Snapping (decision 5): while the guide is drawn, the joints it shows are snap points for placing members within
//   the AC-M12-03 joint radius (12 px mouse, 28 px touch). Ending on one makes a new joint exactly there
//   (getEditor().snapTarget is null); your own joints and anchors win when both are in range; span snapping
//   (AC-M12-04) still works.
// First crossing's partial guide (AC-M8-11, the first third): road M1, diagonals M5–M7 and top chord M13, so joints
// J1, T1 and T2. River crossing's partial guide stops short of the pier; its full guide shows P1.
// Revised 2026-12-08 for AC-M14-08: each guide member's colour is AC-M14-08's guideColour(material): the road's dash is
// #7a8090, the others their material's colour (M14a sets MATERIALS[m].colour to the new fills; AC-M14-08's own logic
// test checks guideColour, and a build test keeps MATERIALS equal to MATERIAL_LOOKS, so this local copy can't drift). The on-top pixel test samples your own member's drawn pixel
// (M14a draws the road with a centre strip and dashes) instead of assuming the road's flat fill.
// Hook: getHints(), getDrawnOverlay() (tests/support/hook-m08.ts).
import { expect, test, type Page } from '@playwright/test';
import { MATERIALS } from '../../../src/core/materials';

const GUIDE_ROAD = '#7a8090'; // AC-M14-08
const guideColour = (m: keyof typeof MATERIALS): string => (m === 'road' ? GUIDE_ROAD : MATERIALS[m].colour);
import { byTestId, clickAt, cost, design, editor, jointAt, level, moveTo, placeMember, toScreen, useTestBuild } from '../../support/game';
import type { Vec2 } from '../../support/hook';
import { designM8, drawnOverlay, GUIDE, hints, type DrawnOverlay, type HelpHook } from '../../support/hook-m08';
import { guideOf, hexToRgb, nextFrame, pixelAt, referencePositions, revealTo, showGuide, starter, toScreenAll, unlockAll, type LevelJson } from '../../support/help';
import { openApp, runTest, startLevel, useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';
import { Fingers, IPAD } from '../../support/touch';
import { startLevelById } from '../../support/level-by-id';
import { RIVER_CROSSING } from '../../support/level-ids';
import { frozenRiverJson, useFrozenRivers } from '../../support/m16-frozen-browser';

const build = useTestBuild();
useFrozenRivers();
const CAMERA = { center: { x: 4, y: 0 }, zoom: 50 };
const setCamera = (page: Page, c: { center?: Vec2; zoom?: number }) => page.evaluate((v) => window.__bridgeTest!.setCamera(v), c);
const near = (p: Vec2, q: Vec2, tol = 0.5) => Math.abs(p.x - q.x) <= tol && Math.abs(p.y - q.y) <= tol;
const sorted = (xs: string[]) => [...xs].sort();

/** First crossing at 50 px per metre, with hints revealed up to hint n (accepting the confirmation). */
async function firstCrossing(page: Page, n: number) {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  if (n) await revealTo(page, n);
}

/** The guide as drawn matches the level's guide of that kind under the current camera. */
// Decision 17: each dash in its member's material colour, over a dark dashed outline.
async function expectGuideMatches(page: Page, o: DrawnOverlay | null, lvl: LevelJson, kind: 'partial' | 'full', what: string, matched: string[] = []) {
  expect(o, `${what}: the guide is drawn`).not.toBeNull();
  expect(o!.kind, what).toBe(kind);
  const g = guideOf(lvl, kind);
  const pos = referencePositions(lvl);
  const ids = [...pos.keys()];
  const screenOf = new Map((await toScreenAll(page, ids.map((id) => pos.get(id)!))).map((s, i) => [ids[i], s]));
  expect(sorted(o!.members.map((m) => m.id)), `${what}: exactly the ${kind} guide's members, once each`).toEqual(sorted(g.members.map((m) => m.id)));
  for (const m of g.members) {
    const drawn = o!.members.find((d) => d.id === m.id)!;
    const a = screenOf.get(m.a)!;
    const b = screenOf.get(m.b)!;
    const ends = (near(drawn.from, a) && near(drawn.to, b)) || (near(drawn.from, b) && near(drawn.to, a));
    expect(ends, `${what}: ${m.id} runs ${JSON.stringify(drawn.from)}–${JSON.stringify(drawn.to)}, expected ${JSON.stringify(a)}–${JSON.stringify(b)}`).toBe(true);
    expect(drawn.material, m.id).toBe(m.material);
    expect(drawn.colour.toLowerCase(), `${m.id}: its guide colour (AC-M14-08)`).toBe(guideColour(m.material as keyof typeof MATERIALS).toLowerCase());
    expect(drawn.outline.colour.toLowerCase(), `${m.id}: the dark outline`).toBe(GUIDE.outline);
    expect(drawn.dash, `${m.id}: dashed`).toEqual([...GUIDE.dash]);
    expect(drawn.width, m.id).toBe(m.material === 'road' ? GUIDE.roadWidth : GUIDE.memberWidth);
    expect(drawn.outline.width, `${m.id}: outline width`).toBe(drawn.width + GUIDE.outlineExtra);
    expect(drawn.matched, `${m.id} matched`).toBe(matched.includes(m.id));
    expect(drawn.alpha, m.id).toBeCloseTo(drawn.matched ? GUIDE.matchedAlpha : GUIDE.alpha, 9);
  }
  expect(sorted(o!.joints.map((j) => j.id)), `${what}: the joints of the members shown`).toEqual(sorted(g.joints.map((j) => j.id)));
  for (const j of o!.joints) {
    expect(near(j.at, screenOf.get(j.id)!), `${what}: joint ${j.id}`).toBe(true);
    expect(j.colour.toLowerCase(), `${what}: joint ${j.id} ring in the outline colour`).toBe(GUIDE.outline);
  }
}

/** Load a design and read the guide in the same task, before another frame is drawn ("in the same frame"). */
const loadAndRead = (page: Page, d: unknown) =>
  page.evaluate((json) => {
    window.__bridgeTest!.loadDesign(json);
    return (window.__bridgeTest as unknown as HelpHook).getDrawnOverlay();
  }, JSON.stringify(d));
const matchedIds = (o: DrawnOverlay | null) => sorted(o!.members.filter((m) => m.matched).map((m) => m.id));
const matchedJoints = (o: DrawnOverlay | null) => sorted(o!.joints.filter((j) => j.matched).map((j) => j.id));

// ---- AC-M8-05 ----

test('AC-M8-05: showing and hiding either guide leaves the design, cost, HUD and undo history alone', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const part = { schemaVersion: 1, joints: [{ id: 'K1', x: 2, y: 0 }], members: [{ id: 'R1', a: 'A1', b: 'K1', material: 'road' }] };
  await useDesign(page, part);
  await useDesign(page, { ...part, joints: [...part.joints, { id: 'K2', x: 1, y: -1 }], members: [...part.members, { id: 'R2', a: 'A3', b: 'K2', material: 'wood' }] });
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

  await revealTo(page, 3);
  expect(await snapshot(), 'the partial guide on').toEqual(before);
  for (const step of ['hint-guide-partial', 'hint-guide-full', 'hint-guide-partial', 'hint-guide-partial', 'hint-guide-full', 'hint-guide-full'] as const) {
    if (step === 'hint-guide-full' && !(await byTestId(page, step).isVisible())) await revealTo(page, 4);
    else await byTestId(page, step).click();
    expect(await snapshot(), `after ${step}: ${(await hints(page)).guide}`).toEqual(before);
  }
});

test('AC-M8-05: you keep building with the guide on; clicks go through it to what is yours, or to nothing', async ({ page }) => {
  await firstCrossing(page, 0);
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'K1', x: 2, y: 0 }], members: [{ id: 'R1', a: 'A1', b: 'K1', material: 'road' }] }); // under the guide's M1
  await revealTo(page, 3);
  expect((await hints(page)).guide, 'fixture check: the partial guide').toBe('partial');

  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: -2 }, { x: 1, y: -1 });
  expect((await designM8(page)).members).toHaveLength(2);

  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 2, y: 1.5 }); // the middle of the guide's top chord M13
  expect((await editor(page)).selection, 'a guide member is not selectable').toBeNull();
  await clickAt(page, { x: 1, y: 1.5 }); // the guide's joint T1
  expect((await editor(page)).selection, 'a guide joint is not selectable').toBeNull();
  await clickAt(page, { x: 1, y: 0 }); // your R1, under the guide's M1
  expect((await editor(page)).selection).toEqual({ kind: 'member', id: 'R1' });
  expect((await hints(page)).guide).toBe('partial');
});

// ---- AC-M8-13 ----

test('AC-M8-13: the partial guide draws exactly the partial members and their joints, the full guide every member; colours, alpha and widths; it follows the camera', async ({ page }) => {
  await firstCrossing(page, 3);
  const first = starter(1);
  await nextFrame(page);
  let o = await drawnOverlay(page);
  await expectGuideMatches(page, o, first, 'partial', 'the partial guide');
  expect(o!.piers, 'First crossing has no pier').toEqual([]);
  expect(o!.members.length, 'fixture check: part of the solution').toBeLessThan(first.reference.members.length);

  await revealTo(page, 4);
  await nextFrame(page);
  o = await drawnOverlay(page);
  await expectGuideMatches(page, o, first, 'full', 'the full guide');

  await setCamera(page, { center: { x: 3, y: 1 }, zoom: 72 });
  await nextFrame(page);
  await expectGuideMatches(page, await drawnOverlay(page), first, 'full', 'after setCamera');
  await showGuide(page, 'partial');
  await nextFrame(page);
  await expectGuideMatches(page, await drawnOverlay(page), first, 'partial', 'partial, after setCamera');
});

test('AC-M8-13: a pier the reference buys is drawn see-through until you buy it: River crossing’s partial and full guides both show P1 (AC-M16-14, M16b)', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevelById(page, RIVER_CROSSING);
  const river = frozenRiverJson();
  const slot = river.pierSlots![0];
  await setCamera(page, { center: { x: slot.x, y: -1 }, zoom: 40 });
  await revealTo(page, 3);
  await nextFrame(page);
  let o = await drawnOverlay(page);
  await expectGuideMatches(page, o, river, 'partial', 'River crossing’s partial guide');
  // Revised 2026-12-16 for AC-M16-14 (M16b): hint 3 shows every pier the reference buys, though the first third doesn't reach it.
  expect(guideOf(river, 'partial').piers, 'fixture check: the first third doesn’t reach the pier (the helper keeps the old rule)').toEqual([]);
  expect(o!.piers, 'but hint 3 shows the reference’s pier').toEqual(['P1']);
  expect((await hints(page)).partialSource).toBe('first-third');
  await revealTo(page, 4);
  await nextFrame(page);
  o = await drawnOverlay(page);
  await expectGuideMatches(page, o, river, 'full', 'River crossing’s full guide');
  expect(o!.piers).toEqual(['P1']);

  await byTestId(page, 'tool-build').click();
  await clickAt(page, { x: slot.x + 0.2, y: -5 }); // below the build area, inside the dashed outline (AC-M6-04; revised 2026-12-16 for AC-M16-11: was the outline's middle, y = -3, now inside the build area)
  expect((await level(page)).pierSlots[0].bought, 'fixture check: the pier is bought').toBe(true);
  await nextFrame(page);
  o = await drawnOverlay(page);
  expect(o!.piers).toEqual([]);
  expect(o!.members).toHaveLength(river.reference.members.length);
});

test('AC-M8-13: with a level’s override, the partial guide draws exactly the listed members, and the pier one of them reaches', async ({ page }) => {
  // River crossing as a custom level, with hint 3 overridden to the left truss's road and the members on the pier.
  const river = frozenRiverJson();
  const override: LevelJson = { ...river, id: 'm8-river-override', hints: { text: ['One.', 'Two.'], partial: ['M1', 'M2', 'M3', 'M4', 'M12'] } };
  await openApp(page, build.url());
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), override);
  await setCamera(page, { center: { x: 8, y: 0 }, zoom: 40 });
  await revealTo(page, 3);
  expect(await hints(page)).toMatchObject({ partialMembers: ['M1', 'M2', 'M3', 'M4', 'M12'], partialSource: 'override' });
  await nextFrame(page);
  const o = await drawnOverlay(page);
  await expectGuideMatches(page, o, override, 'partial', 'the override');
  expect(o!.piers, 'M4 and M12 attach to the pier').toEqual(['P1']);
});

// Decision 17: a guide member is matched only by your member of the same material.
test('AC-M8-13: a guide member that one of your members matches (both ends within 0.01 m, either order, same material) fades to 0.25; matching updates in the same frame', async ({ page }) => {
  await firstCrossing(page, 3); // the partial guide: M1, M5, M6, M7 and M13; joints J1, T1 and T2
  const first = starter(1);
  await nextFrame(page);
  await expectGuideMatches(page, await drawnOverlay(page), first, 'partial', 'nothing built: nothing matched');
  expect(matchedJoints(await drawnOverlay(page))).toEqual([]);

  // Road over the guide's road M1; wood M13 the other way round (T2 to T1); wood M5 with T1 0.008 m off.
  const mine = {
    schemaVersion: 1,
    joints: [
      { id: 'K1', x: 2, y: 0 },
      { id: 'K2', x: 1.008, y: 1.5 },
      { id: 'K3', x: 3, y: 1.5 },
    ],
    members: [
      { id: 'W1', a: 'A1', b: 'K1', material: 'road' },
      { id: 'W2', a: 'K3', b: 'K2', material: 'wood' },
      { id: 'W3', a: 'A1', b: 'K2', material: 'wood' },
    ],
  };
  let o = await loadAndRead(page, mine);
  expect(matchedIds(o), 'added: matched in the same frame').toEqual(['M1', 'M13', 'M5']);
  for (const m of o!.members) expect(m.alpha, m.id).toBeCloseTo(m.matched ? GUIDE.matchedAlpha : GUIDE.alpha, 9);
  expect(matchedJoints(o), 'your joints within 0.01 m of J1, T1 and T2').toEqual(['J1', 'T1', 'T2']);
  for (const j of o!.joints) expect(j.matched, j.id).toBe(true);
  await nextFrame(page);
  await expectGuideMatches(page, await drawnOverlay(page), first, 'partial', 'three matched', ['M1', 'M13', 'M5']);

  // Moved 0.02 m away: M5, M13 and T1 no longer match.
  o = await loadAndRead(page, { ...mine, joints: mine.joints.map((j) => (j.id === 'K2' ? { ...j, x: 1.02 } : j)) });
  expect(matchedIds(o), 'moved').toEqual(['M1']);
  expect(matchedJoints(o)).toEqual(['J1', 'T2']);

  // The wrong material in the right place doesn't match: road where M6 (T1 to J1) is wood.
  o = await loadAndRead(page, { ...mine, members: [...mine.members, { id: 'W4', a: 'K2', b: 'K1', material: 'road' }] });
  expect(matchedIds(o), 'road where the solution has wood: still bright').toEqual(['M1', 'M13', 'M5']);
  o = await loadAndRead(page, { ...mine, members: [...mine.members.filter((m) => m.id !== 'W1'), { id: 'W1', a: 'A1', b: 'K1', material: 'wood' }] });
  expect(matchedIds(o), 'wood where the solution has road (M1): still bright').toEqual(['M13', 'M5']);
  // A member added on M6 in wood, then deleted.
  o = await loadAndRead(page, { ...mine, members: [...mine.members, { id: 'W4', a: 'K2', b: 'K1', material: 'wood' }] });
  expect(matchedIds(o), 'added').toEqual(['M1', 'M13', 'M5', 'M6']);
  o = await loadAndRead(page, mine);
  expect(matchedIds(o), 'deleted').toEqual(['M1', 'M13', 'M5']);
});

// Decision 14: the guide is drawn on top of your members. (Sampled pixels.)
test('AC-M8-13: the guide’s dashed lines are drawn on top of your members, so a bridge you’ve built never hides them', async ({ page }) => {
  await firstCrossing(page, 0);
  // Your road member along the line of the guide's wood top chord M13 (T1 (1, 1.5) to T2 (3, 1.5)), with different
  // ends and a different material, so it doesn't match: M13 stays at alpha 0.9, in wood's colour.
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'K1', x: 0, y: 1.5 }, { id: 'K2', x: 2, y: 1.5 }], members: [{ id: 'W1', a: 'K1', b: 'K2', material: 'road' }] });
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const at = await toScreen(page, { x: 1.04, y: 1.5 }); // 2 px from T1: inside the first dash, inside T1's ring
  const wood = hexToRgb(guideColour('wood'));
  // Your road member's own pixel there (M14a draws a centre strip and dashes, so not always the flat fill).
  const road = await pixelAt(page, at);
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const empty = await pixelAt(page, at);
  expect(road.slice(0, 3), 'fixture check: your road member is drawn there').not.toEqual(empty.slice(0, 3));
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'K1', x: 0, y: 1.5 }, { id: 'K2', x: 2, y: 1.5 }], members: [{ id: 'W1', a: 'K1', b: 'K2', material: 'road' }] });
  await page.mouse.move(2, 2);
  await nextFrame(page);
  expect(await pixelAt(page, at), 'fixture check: the same pixel again').toEqual(road);

  await revealTo(page, 3);
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const m13 = (await drawnOverlay(page))!.members.find((m) => m.id === 'M13')!;
  expect(m13.matched, 'fixture check: not matched').toBe(false);
  const withGuide = await pixelAt(page, at);
  // The wood dash over its dark outline, both at alpha 0.9, over your road member.
  const outline = hexToRgb(GUIDE.outline);
  const blend = wood.map((w, i) => GUIDE.alpha * w + (1 - GUIDE.alpha) * (GUIDE.alpha * outline[i] + (1 - GUIDE.alpha) * road[i]));
  for (let i = 0; i < 3; i++) expect(Math.abs(withGuide[i] - blend[i]), `the dashed guide over your member (channel ${i}): ${withGuide} vs ${blend.map(Math.round)}`).toBeLessThanOrEqual(12);
});

test('AC-M8-13: see-through piers are drawn before your members, so a filled pier never covers your bridge', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevelById(page, RIVER_CROSSING);
  const slot = frozenRiverJson().pierSlots![0];
  await setCamera(page, { center: { x: slot.x, y: -1 }, zoom: 40 });
  // Your wood member crossing the pier slot at y = −1, the pier not bought.
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'K1', x: slot.x - 1, y: -1 }, { id: 'K2', x: slot.x + 1, y: -1 }], members: [{ id: 'W1', a: 'K1', b: 'K2', material: 'wood' }] });
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const at = await toScreen(page, { x: slot.x, y: -1 });
  const without = await pixelAt(page, at);
  await revealTo(page, 4);
  await page.mouse.move(2, 2);
  await nextFrame(page);
  expect((await drawnOverlay(page))!.piers, 'fixture check: the see-through pier is drawn').toEqual(['P1']);
  expect(await pixelAt(page, at), 'your member still shows over the see-through pier').toEqual(without);
});

test('AC-M8-13: the guide isn’t drawn while Force Analysis is open, in Test mode, on the result panel or in the replay; it comes back as it was', async ({ page }) => {
  test.setTimeout(90_000);
  await firstCrossing(page, 0);
  await useDesign(page, starter(1).reference);
  await revealTo(page, 4);
  await nextFrame(page);
  const shown = await drawnOverlay(page);
  expect(shown?.kind).toBe('full');

  await byTestId(page, 'analysis-toggle').click();
  await nextFrame(page);
  expect(await drawnOverlay(page), 'Force Analysis open').toBeNull();
  expect((await hints(page)).guide, 'the guide keeps its state').toBe('full');
  await byTestId(page, 'analysis-toggle').click();
  await nextFrame(page);
  expect(await drawnOverlay(page), 'Force Analysis closed').toEqual(shown);

  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await page.evaluate(() => window.__bridgeTest!.getSim()))?.time ?? 0).toBeGreaterThan(0.2);
  expect(await drawnOverlay(page), 'Test mode').toBeNull();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  expect(await drawnOverlay(page), 'the result panel').toBeNull();
  await openReplay(page);
  await nextFrame(page);
  expect(await drawnOverlay(page), 'the replay').toBeNull();
  await byTestId(page, 'replay-build').click();
  await nextFrame(page);
  expect(await drawnOverlay(page), 'back in Build').toEqual(shown);

  await runTest(page);
  await byTestId(page, 'result-back').click();
  await nextFrame(page);
  expect(await drawnOverlay(page), 'back in Build from the panel').toEqual(shown);
});

// ---- AC-M8-14 ----

/** Press the grid button until it reads 1 m. */ // M19a revision
async function oneMetreGrid(page: Page) { // M19a revision
  const grid = byTestId(page, 'grid-size'); // M19a revision
  for (let i = 0; i < 3 && (await grid.textContent()) !== 'Grid 1 m'; i++) await grid.click(); // M19a revision
  await expect(grid).toHaveText('Grid 1 m'); // M19a revision
} // M19a revision

// Decision 5: the guide's joints are snap points while it is drawn.
test('AC-M8-14: with the partial guide, ending a member on its joint T1 makes a new joint exactly there; with the guide off it snaps to the 1 m grid', async ({ page }) => {
  await firstCrossing(page, 3);
  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-wood').click();
  await oneMetreGrid(page); // M19a revision
  expect((await editor(page)).gridSize, 'fixture check: a 1 m grid').toBe(1);

  await clickAt(page, { x: 0, y: 0 });
  await moveTo(page, { x: 1.1, y: 1.45 }); // about 5.6 px from T1 (1, 1.5)
  let e = await editor(page);
  expect(e.preview?.to).toEqual({ x: 1, y: 1.5 });
  expect(e.snapTarget, 'a guide joint makes a new joint').toBeNull();
  await clickAt(page, { x: 1.1, y: 1.45 });
  let d = await design(page);
  expect(d.members).toHaveLength(1);
  expect(jointAt(d, { x: 1, y: 1.5 }, 0), 'a new joint exactly at (1, 1.5)').toBeDefined();
  expect(d.members[0].length).toBeCloseTo(Math.hypot(1, 1.5), 9);

  await byTestId(page, 'undo').click();
  await byTestId(page, 'hint-guide-partial').click(); // hide the guide
  expect((await hints(page)).guide).toBe('off');
  await clickAt(page, { x: 0, y: 0 });
  await moveTo(page, { x: 1.1, y: 1.45 });
  e = await editor(page);
  expect(e.preview?.to).toEqual({ x: 1, y: 1 });
  await clickAt(page, { x: 1.1, y: 1.45 });
  d = await design(page);
  expect(jointAt(d, { x: 1, y: 1 }, 0)).toBeDefined();
  expect(jointAt(d, { x: 1, y: 1.5 })).toBeUndefined();
});

test('AC-M8-14: only the joints the guide shows are snap points: T3 snaps with the full guide, not with the partial one', async ({ page }) => {
  await firstCrossing(page, 3);
  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-wood').click();
  await oneMetreGrid(page); // M19a revision
  await clickAt(page, { x: 4, y: 0 }); // the guide's J2: a joint of the partial guide
  await moveTo(page, { x: 5.1, y: 1.45 }); // near T3 (5, 1.5), which only the full guide shows
  expect((await editor(page)).preview?.to, 'partial guide: the grid').toEqual({ x: 5, y: 1 });
  await page.keyboard.press('Escape');
  await revealTo(page, 4);
  await clickAt(page, { x: 4, y: 0 });
  await moveTo(page, { x: 5.1, y: 1.45 });
  expect((await editor(page)).preview?.to, 'full guide: T3').toEqual({ x: 5, y: 1.5 });
  await page.keyboard.press('Escape');
});

test('AC-M8-14: a member ending on a guide joint where one of your joints already is connects to your joint', async ({ page }) => {
  await firstCrossing(page, 3);
  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 1.05, y: 1.45 });
  let d = await design(page);
  const top = jointAt(d, { x: 1, y: 1.5 }, 0);
  expect(top, 'fixture check: your joint at the guide’s T1').toBeDefined();

  await clickAt(page, { x: 2, y: 0 }); // the guide's J1: a new joint of yours there
  await moveTo(page, { x: 1.08, y: 1.42 });
  expect((await editor(page)).snapTarget).toEqual({ kind: 'joint', id: top!.id });
  await clickAt(page, { x: 1.08, y: 1.42 });
  d = await design(page);
  expect(d.members).toHaveLength(2);
  expect(d.joints.filter((j) => j.x === 1 && j.y === 1.5), 'one joint at (1, 1.5)').toHaveLength(1);
  expect(d.members.filter((m) => m.a === top!.id || m.b === top!.id)).toHaveLength(2);
  expect(jointAt(d, { x: 2, y: 0 }, 0)).toBeDefined();
});

test('AC-M8-14: your own joints win over a guide joint when both are within the radius, even when the guide joint is nearer; span snapping still works', async ({ page }) => {
  await firstCrossing(page, 0);
  // Your joint K1 at (1.2, 1.5), 10 px from the guide's T1; your road R1 along the deck from A1 to (2, 0).
  await useDesign(page, {
    schemaVersion: 1,
    joints: [
      { id: 'K1', x: 1.2, y: 1.5 },
      { id: 'K2', x: 2, y: 0 },
    ],
    members: [
      { id: 'W1', a: 'A1', b: 'K1', material: 'wood' },
      { id: 'R1', a: 'A1', b: 'K2', material: 'road' },
    ],
  });
  await revealTo(page, 3);
  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-wood').click();

  await clickAt(page, { x: 2, y: 2 }); // start a member from a new grid joint
  await moveTo(page, { x: 1.08, y: 1.5 }); // the guide's T1 4 px away, your K1 6 px away
  let e = await editor(page);
  expect(e.snapTarget).toEqual({ kind: 'joint', id: 'K1' });
  expect(e.preview?.to).toEqual({ x: 1.2, y: 1.5 });

  await moveTo(page, { x: 1.3, y: 0.05 }); // on your R1's span, far from any guide joint
  e = await editor(page);
  expect(e.snapTarget).toEqual({ kind: 'member', id: 'R1' });
  await page.keyboard.press('Escape');
});

test('AC-M8-14: with a mouse a guide joint snaps within 12 px, not 15 px', async ({ page }) => {
  await firstCrossing(page, 3); // 50 px per metre
  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-wood').click();
  await clickAt(page, { x: 0, y: 0 });
  await moveTo(page, { x: 1, y: 1.2 }); // 15 px below T1 (1, 1.5)
  expect((await editor(page)).preview?.to).toEqual({ x: 1, y: 1 });
  await moveTo(page, { x: 1, y: 1.3 }); // 10 px below
  expect((await editor(page)).preview?.to).toEqual({ x: 1, y: 1.5 });
});

test.describe('AC-M8-14: touch', () => {
  test.use(IPAD);

  test('AC-M8-14: with a finger a guide joint snaps within 28 px, not 30 px', async ({ page }) => {
    await openApp(page, build.url());
    await startLevel(page, 1);
    await setCamera(page, CAMERA);
    await revealTo(page, 3, 'tap');
    await byTestId(page, 'tool-build').tap();
    await byTestId(page, 'material-wood').tap();
    const fingers = await Fingers.on(page);
    const a1 = await toScreen(page, { x: 0, y: 0 });

    await fingers.drag(a1, await toScreen(page, { x: 1, y: 1.1 })); // 20 px below T1
    let d = await design(page);
    expect(d.members).toHaveLength(1);
    expect(jointAt(d, { x: 1, y: 1.5 }, 0), 'snapped to the guide joint').toBeDefined();

    await byTestId(page, 'undo').tap();
    await fingers.drag(a1, await toScreen(page, { x: 1, y: 0.9 })); // 30 px below T1: the grid point (1, 1)
    d = await design(page);
    expect(d.members).toHaveLength(1);
    expect(jointAt(d, { x: 1, y: 1 }, 0)).toBeDefined();
    expect(jointAt(d, { x: 1, y: 1.5 })).toBeUndefined();
  });
});
