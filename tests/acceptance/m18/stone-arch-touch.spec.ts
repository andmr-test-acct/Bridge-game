// M18a2 acceptance: the Stone arch by touch (AC-M18-14). iPad landscape (1024 × 768, DPR 2), the shipped second pack, from a
// save with stars on 8 main levels (tests/fixtures/progress/m18-stars-1-to-8.json).
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-14; Conventions (M18a1) for the DOM):
//   Level select: section data-pack="world" holds the tile data-level-id="stone-arch", open (data-locked="false"), numbered 1.
//   Build: "level-title" reads "Level 1 · Stone arch" and "level-pack-label" holds the pack's title. The material buttons are
//   exactly "material-road" and "material-masonry" (no "material-wood"), each at least 44 × 44 px, in at most two rows (96 px).
//   The build area stops at the road (getLevel().buildArea.maxY is 0). A finger drag from a joint to a point above the road is
//   refused with "Outside the build area" (data-testid="message") and adds no member. Hint 4's Load into editor ("solution-load")
//   gives the 28-member reference; Test ("test-start") passes it: "result-status" reads "Passed!" and there is no "result-next".
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, level, toScreen, useTestBuild } from '../../support/game';
import { loadSolution } from '../../support/help';
import { drawnStructureM18 } from '../../support/hook-m18a2';
import { openApp, runTest, screen } from '../../support/loop';
import { useSavedProgressOn, WORLD_TITLE } from '../../support/m18-packs';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';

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
  await expect(byTestId(page, 'level-title')).toContainText('Level 1 · Stone arch');
  await expect(byTestId(page, 'level-pack-label')).toContainText(WORLD_TITLE);
  expect((await level(page)).id).toBe('stone-arch');
});

test('AC-M18-14: the toolbar’s material buttons are exactly Road and Stone (no Wood), each at least 44 × 44 px, within the two-row guard; the build area is below the road only', async ({ page }) => {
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
  expect(area.maxY, 'the build area stops at the road').toBe(0);
  expect(area.minY).toBe(-4);
  const drawn = await drawnStructureM18(page);
  expect(drawn.buildArea, 'fixture check: the build area is drawn').toBeDefined();
});

test('AC-M18-14: a finger drag to a point above the road is refused with "Outside the build area" and adds no member; a drag below the road is accepted (control)', async ({ page }) => {
  await (await openStoneArchByTouch(page)).tap();
  await expect.poll(() => screen(page)).toBe('build');
  const fingers = await Fingers.on(page);
  const a1 = await toScreen(page, { x: 0, y: 0 });
  await fingers.drag(a1, await toScreen(page, { x: 1.5, y: 0.75 }));
  await expect(byTestId(page, 'message')).toHaveText('Outside the build area');
  expect((await design(page)).members, 'no member above the road').toHaveLength(0);
  // Control: from the same anchor to a point below the road, so the refusal above is about the build area.
  await fingers.drag(a1, await toScreen(page, { x: 1.5, y: -0.5 }));
  expect((await design(page)).members, 'a member below the road is placed').toHaveLength(1);
});

test('AC-M18-14: hint 4’s Load into editor gives the reference; testing it, the car crosses and the result panel shows "Passed!" with no Next level button', async ({ page }) => {
  await (await openStoneArchByTouch(page)).tap();
  await expect.poll(() => screen(page)).toBe('build');
  await loadSolution(page, 'tap');
  const d = await design(page);
  expect(d.members.length, 'the reference: 28 members').toBe(28);
  expect(d.members.filter((m) => m.material === 'masonry').length).toBe(20);
  const r = await runTest(page);
  expect(r.passed).toBe(true);
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
  await expect(byTestId(page, 'result-next'), 'it is the pack’s last level in M18a').toBeHidden();
  await expect(byTestId(page, 'result-levels'), 'the panel is there: Level select').toBeVisible();
  await expect(byTestId(page, 'result-back'), 'and Back to build').toBeVisible();
});
