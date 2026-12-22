// M19a acceptance, slice 1: levels open on Grid 0.5 m (AC-M19-04), the browser half. The logic half is opening-grid.test.ts.
//
// Contract: `grid-size` reads "Grid {size} m" and `getEditor().gridSize` is that size (as today); `getEditor().placing.from` is where
// a started member begins. No new test IDs or hook methods.
// The last test is of tests/support/ui-only.ts: its copy in tests/m19-updates/slice1/support/ must be swapped in with this slice.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, useTestBuild } from '../../support/game';
import { bundledLevelJson, startLevelById } from '../../support/level-by-id';
import { FIRST_CROSSING } from '../../support/level-ids';
import { openAt } from '../../support/m13-browser';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { clickDesign } from '../../support/ui-only';

const build = useTestBuild();
const LAPTOP = { width: 1280, height: 720 };
const grid = (page: Page) => byTestId(page, 'grid-size');

test('AC-M19-04: First crossing opens on “Grid 0.5 m”, and the button gives 0.25 m, 1 m, then 0.5 m', async ({ page }) => {
  await openAt(page, build.url(), LAPTOP, FIRST_CROSSING);
  await expect(grid(page)).toHaveText('Grid 0.5 m');
  expect((await editor(page)).gridSize).toBe(0.5);
  for (const size of ['0.25', '1', '0.5']) {
    await grid(page).click();
    await expect(grid(page)).toHaveText(`Grid ${size} m`);
  }
});

test('AC-M19-04: a new visit opens on 0.5 m again, whatever you chose before', async ({ page }) => {
  await openAt(page, build.url(), LAPTOP, FIRST_CROSSING);
  for (const chosen of ['0.25', '1']) {
    for (let i = 0; i < 3 && (await grid(page).textContent()) !== `Grid ${chosen} m`; i++) await grid(page).click();
    await expect(grid(page), 'fixture check: another size is chosen').toHaveText(`Grid ${chosen} m`);
    await byTestId(page, 'levels-button').click();
    await startLevelById(page, FIRST_CROSSING);
    await expect(grid(page)).toHaveText('Grid 0.5 m');
  }
});

test.describe('by touch', () => {
  test.use(IPAD);

  test('AC-M19-04: at First crossing’s opening zoom on the iPad, a tap at (2.5, 1.5) starts a member there', async ({ page }) => {
    await openAt(page, build.url(), IPAD_LANDSCAPE, FIRST_CROSSING);
    const at = await page.evaluate(() => window.__bridgeTest!.worldToScreen({ x: 2.5, y: 1.5 }));
    expect(await page.evaluate((p) => document.elementFromPoint(p.x, p.y)?.tagName, at), 'fixture check: the point is on the scene').toBe('CANVAS');
    await (await Fingers.on(page)).tap(at);
    await expect.poll(async () => (await editor(page)).placing?.from).toEqual({ x: 2.5, y: 1.5 });
  });
});

test('AC-M19-04: the click-driving helper sets 0.5 m by reading the button, from any size', async ({ page }) => {
  await openAt(page, build.url(), LAPTOP, FIRST_CROSSING);
  await expect(grid(page), 'fixture check: the level opens on 0.5 m').toHaveText('Grid 0.5 m');
  const anchors = (bundledLevelJson(FIRST_CROSSING) as unknown as { anchors: { id: string; x: number; y: number }[] }).anchors;
  const screen = new Map<string, { x: number; y: number }>();
  const points = [...anchors, { id: 'J1', x: 1.5, y: -1 }];
  for (const p of points) screen.set(`${p.x},${p.y}`, await page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), { x: p.x, y: p.y }));
  const oneMember = { joints: [{ id: 'J1', x: 1.5, y: -1 }], members: [{ a: 'A3', b: 'J1', material: 'wood' }] };
  // From the opening size, then from 0.25 m: a helper that counts presses gets one of them wrong.
  for (const presses of [0, 1]) {
    for (let i = 0; i < presses; i++) await grid(page).click();
    await clickDesign(page, oneMember, anchors, (p) => screen.get(`${p.x},${p.y}`)!);
    await expect(grid(page), `from ${presses} presses`).toHaveText('Grid 0.5 m');
    expect((await design(page)).joints.map((j) => [j.x, j.y])).toEqual([[1.5, -1]]);
    await byTestId(page, 'undo').click();
    await expect.poll(async () => (await design(page)).members.length).toBe(0);
  }
});
