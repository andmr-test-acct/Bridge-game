// M18b1 copy of tests/acceptance/m18/stone-arch-touch.spec.ts: AC-M18-14's last test expects Next level (the Stone arch is no longer the pack's last level). Everything else is identical.
// M18a2 acceptance: the Stone arch by touch (AC-M18-14). iPad landscape (1024 × 768, DPR 2), the shipped second pack, from a
// save with stars on 8 main levels (tests/fixtures/progress/m18-stars-1-to-8.json).
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-14; Conventions (M18a1) for the DOM):
//   Level select: section data-pack="world" holds the tile data-level-id="stone-arch", open (data-locked="false"), numbered 1.
//   Build: "level-title" reads "Level 1 · Stone arch" and "level-pack-label" holds the pack's title. The material buttons are
//   exactly "material-road" and "material-masonry" (no "material-wood"), each at least 44 × 44 px, in at most two rows (96 px).
//   Revised 2026-12-19 (the user: the Stone arch made easier): the build area runs from 4 m below the road to 0.75 m above it
//   (getLevel().buildArea is minY -4, maxY 0.75). The snap opens on the level's grid: the "grid-size" button reads "Grid 0.25 m" and
//   getEditor().gridSize is 0.25 when the level opens. A finger drag from a joint to a point more than 0.75 m above the road is
//   refused with "Outside the build area" (data-testid="message") and adds no member; one that ends 0.5 m above it is accepted. Hint 4's Load into editor ("solution-load")
//   gives the 28-member reference; Test ("test-start") passes it: "result-status" reads "Passed!" and, from M18b1, "result-next" is there (Next level, to the Stone viaduct). // M18b1 revision
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, level, toScreen, useTestBuild } from '../../support/game';
import { loadSolution } from '../../support/help';
import { drawnStructureM18 } from '../../support/hook-m18a2';
import { openApp, runTest, screen } from '../../support/loop';
import { useSavedProgressOn, WORLD_TITLE } from '../../support/m18-packs';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { setGrid, viewWords } from '../../support/grid'; // M20a revision

const build = useTestBuild();
test.use(IPAD);

async function openStoneArchByTouch(page: Page) {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await useSavedProgressOn(page, 'm18-stars-1-to-8');
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').tap();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  const tile = page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-tile"][data-level-id="stone-arch"]');
  await expect(tile, 'the second pack has a Stone arch tile').toHaveCount(1);
  await tile.scrollIntoViewIfNeeded();
  return tile;
}

test('AC-M18-14: the level select shows "Stone arch" open as the second pack’s level 1; tapping it opens Build titled "Level 1 · Stone arch" with the pack label', async ({ page }) => {
  const tile = await openStoneArchByTouch(page);
  await expect(tile).toHaveAttribute('data-locked', 'false');
  await expect(tile.locator('.level-number')).toHaveText('1');
  await expect(tile.locator('.level-name')).toHaveText('Stone arch');
  await expect(page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-pack-lock"]'), 'the pack is open: no lock line').toHaveCount(0);
  const box = (await tile.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await tile.tap();
  await expect.poll(() => screen(page)).toBe('build');
  await expect(byTestId(page, 'level-title')).toHaveText('Bridges of the world 1 · Stone arch'); // M20a revision
  await expect(byTestId(page, 'level-pack-label')).toContainText(WORLD_TITLE);
  expect((await level(page)).id).toBe('stone-arch');
});

test('AC-M18-14: the toolbar’s material buttons are exactly Road and Stone (no Wood), each at least 44 × 44 px, within the two-row guard; the build area runs 4 m below to 0.75 m above the road (Revised 2026-12-19)', async ({ page }) => {
  await (await openStoneArchByTouch(page)).tap();
  await expect.poll(() => screen(page)).toBe('build');
  const buttons = page.locator('[data-testid^="material-"]:visible');
  expect(await buttons.evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')))).toEqual(['material-road', 'material-masonry']);
  await expect(byTestId(page, 'material-wood')).toHaveCount(0);
  const boxes = await buttons.evaluateAll((bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, top: r.top, bottom: r.bottom }; }));
  for (const b of boxes) {
    expect(b.w).toBeGreaterThanOrEqual(44);
    expect(b.h).toBeGreaterThanOrEqual(44);
  }
  expect(Math.max(...boxes.map((b) => b.bottom)) - Math.min(...boxes.map((b) => b.top)), 'at most two rows of buttons (96 px)').toBeLessThanOrEqual(98);
  const area = (await level(page)).buildArea;
  expect(area.maxY, 'the build area reaches 0.75 m above the road (a slight hump is allowed)').toBe(0.75);
  expect(area.minY).toBe(-4);
  const drawn = await drawnStructureM18(page);
  expect(drawn.buildArea, 'fixture check: the build area is drawn').toBeDefined();
});

test('AC-M18-14: when the level opens the grid button reads "Grid 0.25 m" and the editor’s grid is 0.25 (Revised 2026-12-19: before, it opened on 1 m)', async ({ page }) => {
  await (await openStoneArchByTouch(page)).tap();
  await expect.poll(() => screen(page)).toBe('build');
  await expect(byTestId(page, 'grid-size')).toHaveText(viewWords(0.25));
  expect((await editor(page)).gridSize).toBe(0.25);
  await setGrid(page, 1, 'tap'); // M20a revision: chosen from the menu
});

// Revised 2026-12-19 (the user: a slight hump is allowed): refused only above 0.75 m; 0.5 m above the road is accepted (before: any height above it was refused).
test('AC-M18-14: a finger drag to a point more than 0.75 m above the road (1 m) is refused with "Outside the build area" and adds no member; one 0.5 m above it is accepted, on the 0.25 m snap', async ({ page }) => {
  await (await openStoneArchByTouch(page)).tap();
  await expect.poll(() => screen(page)).toBe('build');
  const fingers = await Fingers.on(page);
  const a1 = await toScreen(page, { x: 0, y: 0 });
  await fingers.drag(a1, await toScreen(page, { x: 1.5, y: 1 }));
  await expect(byTestId(page, 'message')).toHaveText('Outside the build area');
  expect((await design(page)).members, 'no member more than 0.75 m above the road').toHaveLength(0);
  // Accepted: the same anchor to 0.5 m above the road (1.25 is on the 0.25 m grid only, so the joint's place shows the snap).
  await fingers.drag(a1, await toScreen(page, { x: 1.25, y: 0.5 }));
  const d = await design(page);
  expect(d.members, 'a member reaching 0.5 m above the road is placed').toHaveLength(1);
  expect(d.joints, 'with its new joint').toHaveLength(1);
  expect(d.joints[0].x).toBeCloseTo(1.25, 6);
  expect(d.joints[0].y).toBeCloseTo(0.5, 6);
});

test('AC-M18-14: hint 4’s Load into editor gives the reference; testing it, the car crosses and the result panel shows "Passed!" with Next level (to the Stone viaduct)', async ({ page }) => {
  await (await openStoneArchByTouch(page)).tap();
  await expect.poll(() => screen(page)).toBe('build');
  await loadSolution(page, 'tap');
  const d = await design(page);
  expect(d.members.length, 'the reference: 28 members').toBe(28);
  expect(d.members.filter((m) => m.material === 'masonry').length).toBe(20);
  const r = await runTest(page);
  expect(r.passed).toBe(true);
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
  await expect(byTestId(page, 'result-next'), 'Next level (to the Stone viaduct): the Stone arch is no longer the pack’s last level').toBeVisible(); // M18b1 revision
  await expect(byTestId(page, 'result-next')).toHaveText(/Next level/); // M18b1 revision
  await expect(byTestId(page, 'result-levels'), 'the panel is there: Level select').toBeVisible();
  await expect(byTestId(page, 'result-back'), 'and Back to build').toBeVisible();
});
