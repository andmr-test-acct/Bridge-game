// M8 acceptance: how the guide is drawn (AC-M8-13) and tracing snaps to it (AC-M8-14).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   src/render/solution-overlay.ts overlayShapes(game, camera): DrawnOverlay | null, in screen pixels; drawDesign draws
//   it after the terrain, build area and pier slots and before your members, joints, anchors, preview and snap
//   highlights (decision 4); the hook's getDrawnOverlay() reports it (null whenever it isn't drawn: guide off or panel
//   closed, Force Analysis open, Test mode, the result panel, the replay).
//   Each reference member once: from/to at its ends' screen positions, its material's colour (MATERIALS[m].colour),
//   alpha 0.4, width 8 px for road and 5 px otherwise. Each reference joint as a hollow ring (`joints`). A pier the
//   reference buys and you haven't is drawn see-through at its slot (`piers`).
//   Snapping (decision 5): while the guide is drawn its joints are snap points for placing members, like grid points,
//   within the AC-M12-03 joint radius (12 px mouse, 28 px touch). Ending on one makes a new joint exactly there
//   (getEditor().snapTarget is null: it's a new joint); your own joints and anchors win when both are in range; span
//   snapping (AC-M12-04) still works.
// Hook: getSolution(), getDrawnOverlay(), getDesign().origin (tests/support/hook-m08.ts).
import { expect, test, type Page } from '@playwright/test';
import { MATERIALS, type MaterialId } from '../../../src/core/materials';
import { byTestId, clickAt, design, editor, jointAt, level, moveTo, placeMember, toScreen, useTestBuild } from '../../support/game';
import type { Vec2 } from '../../support/hook';
import { drawnOverlay, solution, type DrawnOverlay } from '../../support/hook-m08';
import { hexToRgb, nextFrame, pixelAt, referencePositions, showSolution, starter, toScreenAll, unlockAll, type DesignJson } from '../../support/help';
import { openApp, runTest, startLevel, useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';
import { Fingers, IPAD } from '../../support/touch';

const build = useTestBuild();
const CAMERA = { center: { x: 4, y: 0 }, zoom: 50 };
const setCamera = (page: Page, c: { center?: Vec2; zoom?: number }) => page.evaluate((v) => window.__bridgeTest!.setCamera(v), c);
const near = (p: Vec2, q: Vec2, tol = 0.5) => Math.abs(p.x - q.x) <= tol && Math.abs(p.y - q.y) <= tol;

/** The guide as drawn matches the level's reference under the current camera, member by member and joint by joint. */
async function expectGuideMatches(page: Page, o: DrawnOverlay | null, lvl: ReturnType<typeof starter>, what: string) {
  expect(o, `${what}: the guide is drawn`).not.toBeNull();
  const ref: DesignJson = lvl.reference;
  const pos = referencePositions(lvl);
  const ids = [...pos.keys()];
  const screenOf = new Map((await toScreenAll(page, ids.map((id) => pos.get(id)!))).map((s, i) => [ids[i], s]));
  expect(o!.members.map((m) => m.id).sort(), `${what}: every reference member, once`).toEqual(ref.members.map((m) => m.id).sort());
  for (const m of ref.members) {
    const drawn = o!.members.find((d) => d.id === m.id)!;
    const a = screenOf.get(m.a)!;
    const b = screenOf.get(m.b)!;
    const ends = (near(drawn.from, a) && near(drawn.to, b)) || (near(drawn.from, b) && near(drawn.to, a));
    expect(ends, `${what}: ${m.id} runs ${JSON.stringify(drawn.from)}–${JSON.stringify(drawn.to)}, expected ${JSON.stringify(a)}–${JSON.stringify(b)}`).toBe(true);
    expect(drawn.material, m.id).toBe(m.material);
    expect(drawn.colour.toLowerCase(), m.id).toBe(MATERIALS[m.material as MaterialId].colour.toLowerCase());
    expect(drawn.alpha, m.id).toBeCloseTo(0.4, 9);
    expect(drawn.width, m.id).toBe(m.material === 'road' ? 8 : 5);
  }
  expect(o!.joints.map((j) => j.id).sort(), `${what}: every reference joint`).toEqual(ref.joints.map((j) => j.id).sort());
  for (const j of o!.joints) expect(near(j.at, screenOf.get(j.id)!), `${what}: joint ${j.id}`).toBe(true);
}

// ---- AC-M8-13 ----

test('AC-M8-13: every reference member is drawn once between its ends, in its material’s colour at alpha 0.4 and its Build width; the guide follows the camera', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  await showSolution(page);
  await nextFrame(page);
  const first = starter(1);
  const o = await drawnOverlay(page);
  await expectGuideMatches(page, o, first, 'first view');
  expect(o!.piers, 'First crossing buys no pier').toEqual([]);

  await setCamera(page, { center: { x: 3, y: 1 }, zoom: 72 });
  await nextFrame(page);
  await expectGuideMatches(page, await drawnOverlay(page), first, 'after setCamera');
});

test('AC-M8-13: a pier the reference buys is drawn see-through at its slot until you buy it', async ({ page }) => {
  await unlockAll(page, build.url());
  await startLevel(page, 3);
  const river = starter(3);
  const slot = river.pierSlots![0];
  await setCamera(page, { center: { x: slot.x, y: -1 }, zoom: 40 });
  await showSolution(page);
  await nextFrame(page);
  let o = await drawnOverlay(page);
  await expectGuideMatches(page, o, river, 'River crossing');
  expect(o!.piers).toEqual(['P1']);

  // Buy the pier by clicking inside its dashed outline (AC-M6-04): the see-through pier goes.
  await byTestId(page, 'tool-build').click();
  await clickAt(page, { x: slot.x + 0.2, y: (slot.y + slot.bottomY) / 2 });
  expect((await level(page)).pierSlots[0].bought, 'fixture check: the pier is bought').toBe(true);
  await nextFrame(page);
  o = await drawnOverlay(page);
  expect(o!.piers).toEqual([]);
  expect(o!.members).toHaveLength(river.reference.members.length);
  expect((await solution(page)).piers, 'the reference still buys it').toEqual(['P1']);
});

// Assumes decision 4: the guide is drawn under your members. (Sampled pixels: an own member, opaque, covers the guide.)
test('AC-M8-13: the guide is drawn under your members, so a member you have traced covers its part of the guide', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  // Your wood member along the guide's road member M1 (A1 to (2, 0)).
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'K1', x: 2, y: 0 }], members: [{ id: 'W1', a: 'A1', b: 'K1', material: 'wood' }] });
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const traced = await toScreen(page, { x: 1, y: 0 });
  const untraced = await toScreen(page, { x: 2, y: 1.5 }); // the middle of the guide's top chord M13
  const without = { traced: await pixelAt(page, traced), untraced: await pixelAt(page, untraced) };

  await showSolution(page);
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const withGuide = { traced: await pixelAt(page, traced), untraced: await pixelAt(page, untraced) };
  const wood = hexToRgb(MATERIALS.wood.colour);
  for (let i = 0; i < 3; i++) expect(Math.abs(withGuide.traced[i] - wood[i]), `your wood member on top (channel ${i})`).toBeLessThanOrEqual(3);
  expect(withGuide.traced).toEqual(without.traced);
  expect(withGuide.untraced, 'where nothing is built, the guide shows').not.toEqual(without.untraced);
  const solid = withGuide.untraced.every((v, i) => Math.abs(v - wood[i]) <= 3);
  expect(solid, 'the guide is see-through, not solid wood').toBe(false);
});

test('AC-M8-13: the guide isn’t drawn while Force Analysis is open, in Test mode, on the result panel or in the replay; it comes back as it was', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  await useDesign(page, starter(1).reference);
  await showSolution(page);
  await nextFrame(page);
  const shown = await drawnOverlay(page);
  expect(shown).not.toBeNull();

  await byTestId(page, 'analysis-toggle').click();
  await nextFrame(page);
  expect(await drawnOverlay(page), 'Force Analysis open').toBeNull();
  expect((await solution(page)).overlayOn, 'the toggle keeps its state').toBe(true);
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

// Assumes decision 5: the guide's joints are snap points while it is drawn.
test('AC-M8-14: ending a member on a guide joint makes a new joint exactly there; with the guide off the same press snaps to the 1 m grid', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  await byTestId(page, 'material-wood').click();
  expect((await editor(page)).gridSize, 'fixture check: a 1 m grid').toBe(1);
  await showSolution(page);

  // Guide on: A1 to near the guide's top joint T1 (1, 1.5), about 5.6 px away.
  await clickAt(page, { x: 0, y: 0 });
  await moveTo(page, { x: 1.1, y: 1.45 });
  let e = await editor(page);
  expect(e.preview?.to).toEqual({ x: 1, y: 1.5 });
  expect(e.snapTarget, 'a guide joint makes a new joint').toBeNull();
  await clickAt(page, { x: 1.1, y: 1.45 });
  let d = await design(page);
  expect(d.members).toHaveLength(1);
  expect(jointAt(d, { x: 1, y: 1.5 }, 0), 'a new joint exactly at (1, 1.5)').toBeDefined();
  expect(d.members[0].length).toBeCloseTo(Math.hypot(1, 1.5), 9);

  // Guide off: the same presses snap to the grid, (1, 1).
  await byTestId(page, 'undo').click();
  await byTestId(page, 'solution-overlay-toggle').click();
  expect((await solution(page)).overlayOn).toBe(false);
  await clickAt(page, { x: 0, y: 0 });
  await moveTo(page, { x: 1.1, y: 1.45 });
  e = await editor(page);
  expect(e.preview?.to).toEqual({ x: 1, y: 1 });
  await clickAt(page, { x: 1.1, y: 1.45 });
  d = await design(page);
  expect(jointAt(d, { x: 1, y: 1 }, 0)).toBeDefined();
  expect(jointAt(d, { x: 1, y: 1.5 })).toBeUndefined();
});

test('AC-M8-14: a member ending on a guide joint where one of your joints already is connects to your joint', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  await byTestId(page, 'material-wood').click();
  await showSolution(page);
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
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA);
  // Your joint K1 at (1.2, 1.5), 0.2 m (10 px) from the guide's T1; your road R1 along the deck from A1 to (2, 0).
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
  await byTestId(page, 'material-wood').click();
  await showSolution(page);

  await clickAt(page, { x: 2, y: 2 }); // start a member from a new grid joint
  await moveTo(page, { x: 1.08, y: 1.5 }); // guide T1 4 px away, your K1 6 px away
  let e = await editor(page);
  expect(e.snapTarget).toEqual({ kind: 'joint', id: 'K1' });
  expect(e.preview?.to).toEqual({ x: 1.2, y: 1.5 });

  await moveTo(page, { x: 1.3, y: 0.05 }); // on your road R1's span, far from any guide joint
  e = await editor(page);
  expect(e.snapTarget).toEqual({ kind: 'member', id: 'R1' });
  await page.keyboard.press('Escape');
});

test('AC-M8-14: with a mouse a guide joint snaps within 12 px, not 15 px', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await setCamera(page, CAMERA); // 50 px per metre
  await byTestId(page, 'material-wood').click();
  await showSolution(page);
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
    await byTestId(page, 'material-wood').tap();
    await showSolution(page, 'tap');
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
