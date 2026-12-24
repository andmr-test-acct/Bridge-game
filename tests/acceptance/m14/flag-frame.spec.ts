// M14e2 acceptance, the flag's cloth is never cut (AC-M14-38, the [Browser] half). docs/acceptance/M14-visual-polish.md, "M14e2".
//
// Contract: on Last crossing on the iPad (1024 x 768, touch, left rail open), after opening the level and again after Fit view
// (`fit-view`), the goal flag's pole is at least max(30, cloth width + 6) px (less 0.5) from the free rectangle's right edge, and AC-M13-02's `expectFramed` passes on the
// scene of interest widened on the right to that room past the pole. `getLayout().sceneBox` may be either the scene or the widened box
// (tests/support/hook-m14e.ts): the test widens it itself, which changes nothing if it already is.
// Revised 2026-12-09 (flag cloth in metres; the user agreed): the room is max(30, cloth width + 6) at the zoom the framing chose (the zoom is
// read from two worldToScreen points 1 m apart), and the cloth, if you look, is flagClothPx wide (checked in flag-frame.test.ts, not here).
// Probed 2026-12-08 (`flag.spec.ts`, pass 2): today the clearance there is 17.8 px (the zoom x 1 m), so the cloth is cut by 6.2 px.
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import type { LayoutInfo } from '../../support/hook-m13';
import { layoutE } from '../../support/hook-m14e';
import { bundledLevelJson } from '../../support/level-by-id';
import { expectFramed, openAt } from '../../support/m13-browser';
import { flagRoom } from '../../support/m14e-flag';
import { IPAD_LANDSCAPE } from '../../support/touch';
import { fitView } from '../../support/grid'; // Revised 2026-12-24 (the View button; the user agreed)

const build = useTestBuild();
test.use({ hasTouch: true });


/** The pole's clearance, and the layout with the scene box widened to the room past the pole (30 px, or the cloth + 6). */
async function framing(page: Page, goalX: number) {
  const l = await layoutE(page);
  const pole = await page.evaluate((x) => window.__bridgeTest!.worldToScreen({ x, y: 0 }).x, goalX);
  const clear = l.freeRect.x + l.freeRect.width - pole;
  const zoom = await page.evaluate(() => window.__bridgeTest!.worldToScreen({ x: 1, y: 0 }).x - window.__bridgeTest!.worldToScreen({ x: 0, y: 0 }).x);
  const room = flagRoom(zoom);
  const s = l.sceneBox;
  const widened: LayoutInfo = { ...l, sceneBox: { ...s, width: Math.max(s.width, pole + room - s.x) } };
  return { l, pole, clear, room, zoom, widened };
}

test('AC-M14-38: on Last crossing on the iPad the pole has at least max(30, cloth width + 6) px (less 0.5) to its right after opening and after Fit view, and the widened box is framed (centred, largest zoom)', async ({ page }) => {
  test.setTimeout(60_000);
  await openAt(page, build.url(), IPAD_LANDSCAPE, 'last-crossing');
  const goalX = (bundledLevelJson('last-crossing') as unknown as { goal: { x: number } }).goal.x;

  let f = await framing(page, goalX);
  const rail = f.l.regions.find((r) => r.id === 'left-rail')!;
  expect(rail.open && rail.rect.width > 100, 'fixture check: the left rail is open').toBe(true);
  expect(f.l.autoFrame, 'fixture check: just framed').toBe(true);
  expect(f.clear, `the pole's clearance on opening (${f.clear.toFixed(1)} px, wanted ${f.room.toFixed(1)}; 17.8 before M14e2)`).toBeGreaterThanOrEqual(f.room - 0.5);
  expectFramed(f.widened, 'on opening, the widened box');

  // Move the camera (pan and zoom), then Fit view frames it again.
  const free = f.l.freeRect;
  await page.mouse.move(free.x + free.width / 2, free.y + free.height / 2);
  await page.mouse.wheel(0, -400);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(async () => (await layoutE(page)).autoFrame, { message: 'you moved the camera' }).toBe(false);
  const moved = await framing(page, goalX);
  expect(moved.clear, 'fixture check: the camera really moved').not.toBeCloseTo(f.clear, 0);
  await fitView(page);
  await expect.poll(async () => (await layoutE(page)).autoFrame).toBe(true);
  f = await framing(page, goalX);
  expect(f.clear, `the pole's clearance after Fit view (${f.clear.toFixed(1)} px, wanted ${f.room.toFixed(1)})`).toBeGreaterThanOrEqual(f.room - 0.5);
  expectFramed(f.widened, 'after Fit view, the widened box');
});
