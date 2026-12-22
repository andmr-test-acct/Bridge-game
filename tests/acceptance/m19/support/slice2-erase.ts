// M19a slice 2 (AC-M19-01 to 03): designs, a stopped fake clock for the 0.5 s hold, and aiming, for the Erase browser tests.
import { expect, type Page } from '@playwright/test';
import type { Design } from '../../../../src/core/design';
import { hasFakeClock } from '../../../support/clock';
import { byTestId, design, editor, toScreen } from '../../../support/game';
import type { DesignInfo, Vec2 } from '../../../support/hook';
import { bundledLevelJson } from '../../../support/level-by-id';
import { useDesign } from '../../../support/loop';
import { openAt } from '../../../support/m13-browser';

export const LAPTOP = { width: 1280, height: 720 };

/** First crossing's reference: road M1 to M4 along y = 0; T1 to T4 at y = 1.5, x = 1, 3, 5, 7; top chord M13 (T1-T2), M14 (T2-T3), M15. */
export const TRUSS = bundledLevelJson('first-crossing').reference as Design;
/** On T2 (3, 1.5): the members that go with it. */
export const ON_T2 = ['M7', 'M8', 'M13', 'M14'];

/**
 * River crossing with P1 (8, 0) bought. On P1: M1 and M2 (road), M3 and M4 (wood). M5 and M6 join their far ends. M7 crosses P1's
 * column at y = -2 without touching it. M8 is a road piece at the left bank, with the free joint K1.
 */
export const PIER: Design = {
  schemaVersion: 1,
  joints: [
    { id: 'J1', x: 6, y: 0 },
    { id: 'J2', x: 10, y: 0 },
    { id: 'J3', x: 7, y: 1.5 },
    { id: 'J4', x: 9, y: 1.5 },
    { id: 'J5', x: 7, y: -2 },
    { id: 'J6', x: 9, y: -2 },
    { id: 'K1', x: 2, y: 0 },
  ],
  members: [
    { id: 'M1', a: 'J1', b: 'P1', material: 'road' },
    { id: 'M2', a: 'P1', b: 'J2', material: 'road' },
    { id: 'M3', a: 'J3', b: 'P1', material: 'wood' },
    { id: 'M4', a: 'P1', b: 'J4', material: 'wood' },
    { id: 'M5', a: 'J3', b: 'J4', material: 'wood' },
    { id: 'M6', a: 'J1', b: 'J3', material: 'wood' },
    { id: 'M7', a: 'J5', b: 'J6', material: 'wood' },
    { id: 'M8', a: 'A1', b: 'K1', material: 'road' },
  ],
  piers: ['P1'],
};
/** In P1's column (x = 8 ± 0.5 m, down to its bed), more than 1 m from every member. */
export const IN_P1: Vec2 = { x: 8, y: -3.2 };

/**
 * Open a level with this design, leaving one edit undone (an empty design loaded over it), so that `canRedo` stays true until something
 * else is edited: any new undo step drops it.
 */
export async function openWith(page: Page, url: string, size: { width: number; height: number }, id: string, d: Design): Promise<void> {
  await openAt(page, url, size, id);
  await expect(byTestId(page, 'tool-erase'), 'the Erase tool is in the toolbar').toBeVisible(); // so that without it a test fails at once
  await useDesign(page, d);
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  await page.keyboard.press('Control+z');
  expect((await memberIds(page)).length, 'fixture check: the design is loaded').toBe(d.members.length);
  expect((await editor(page)).canRedo, 'fixture check: there is a step to redo').toBe(true);
}

/** Nothing was removed and no undo step was added since openWith (the step to redo is still there); Erase is still on. */
export async function expectNoEdit(page: Page, before: DesignInfo, what: string): Promise<void> {
  expect(await design(page), `${what}: the design`).toEqual(before);
  const e = await editor(page);
  expect(e.canRedo, `${what}: no undo step added`).toBe(true);
  expect(e.tool as string, `${what}: Erase stays on`).toBe('erase');
}

export const memberIds = async (page: Page): Promise<string[]> => (await design(page)).members.map((m) => m.id);
export const jointIds = async (page: Page): Promise<string[]> => (await design(page)).joints.map((j) => j.id);
export const allBut = (d: Design, gone: readonly string[]): string[] => d.members.map((m) => m.id).filter((id) => !gone.includes(id));

/** Stop the page's fake clock, so a hold lasts exactly as long as the test says; `advance` moves it. */
export async function stopClock(page: Page): Promise<void> {
  if (hasFakeClock(page)) await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200);
}

/** Let `ms` of page time pass (real time under BRIDGE_REAL_CLOCK=1). Frames are drawn as it passes. */
export async function advance(page: Page, ms: number): Promise<void> {
  if (hasFakeClock(page)) await page.clock.runFor(ms);
  else await page.waitForTimeout(ms);
}

/** The screen point of a world point, moved by dx, dy px. */
export async function near(page: Page, p: Vec2, dx = 0, dy = 0): Promise<Vec2> {
  const s = await toScreen(page, p);
  return { x: s.x + dx, y: s.y + dy };
}

/** Press the mouse at a screen point and keep it down. */
export async function mouseDownAt(page: Page, p: Vec2): Promise<void> {
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
}
