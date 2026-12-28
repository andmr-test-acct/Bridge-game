// M18b2 acceptance: the Railway truss by touch (AC-M18-26). iPad landscape (1024 x 768, DPR 2), the shipped second pack, from a save
// with stars on the main levels and on every world level before it (M18c revision: it was the two stone levels). Fake clock.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-26):
//   Level select: section data-pack="world" holds the tile data-level-id="railway-truss", open. Build: the material buttons are
//   exactly material-road and material-steel in one row, each at least 44 x 44 px; the whole 24 m and the build area open in view
//   (M14's framing check). Hint 4's Load into editor gives the reference (78 members); Test: the three carriages cross and
//   "result-status" reads "Passed!".
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, level, useTestBuild } from '../../support/game';
import { loadSolution, nextFrame } from '../../support/help';
import { openApp, runTest, screen } from '../../support/loop';
import { WORLD_TITLE } from '../../support/m18-packs';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { worldLevelIds } from '../../support/world-ids'; // M18c revision
import { useWorldStarsOn } from './support/m18c'; // M18c revision

const build = useTestBuild();
test.use(IPAD);

async function openTruss(page: Page) {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await useWorldStarsOn(page, worldLevelIds().slice(0, worldLevelIds().indexOf('railway-truss'))); // M18c revision
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').tap();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  const tile = page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-tile"][data-level-id="railway-truss"]');
  await expect(tile, 'the second pack has a Railway truss tile').toHaveCount(1);
  await tile.scrollIntoViewIfNeeded();
  await expect(tile).toHaveAttribute('data-locked', 'false');
  await expect(tile.locator('.level-name')).toHaveText('Railway truss');
  await tile.tap();
  await expect.poll(() => screen(page)).toBe('build');
}

test('AC-M18-26: the level opens with all 24 m and the build area in view; the material buttons are Road and Steel, in one row', async ({ page }) => {
  await openTruss(page);
  await expect(byTestId(page, 'level-title')).toContainText('Railway truss');
  await expect(byTestId(page, 'level-pack-label')).toContainText(WORLD_TITLE);
  const buttons = page.locator('[data-testid^="material-"]:visible');
  expect(await buttons.evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')))).toEqual(['material-road', 'material-steel']);
  const boxes = await buttons.evaluateAll((bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, top: r.top }; }));
  for (const b of boxes) {
    expect(b.w).toBeGreaterThanOrEqual(44);
    expect(b.h).toBeGreaterThanOrEqual(44);
  }
  expect(Math.max(...boxes.map((b) => b.top)) - Math.min(...boxes.map((b) => b.top)), 'one row').toBeLessThanOrEqual(2);
  await nextFrame(page);
  const area = (await level(page)).buildArea;
  expect([area.minX, area.maxX, area.minY, area.maxY], 'fixture check').toEqual([-1, 25, -4, 5]);
  for (const corner of [{ x: area.minX, y: area.maxY }, { x: area.maxX, y: area.minY }, { x: 24, y: 0 }]) {
    const p = await page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), corner);
    expect(p.x, `${JSON.stringify(corner)} on screen (x)`).toBeGreaterThanOrEqual(0);
    expect(p.x).toBeLessThanOrEqual(IPAD_LANDSCAPE.width);
    expect(p.y, `${JSON.stringify(corner)} on screen (y)`).toBeGreaterThanOrEqual(0);
    expect(p.y).toBeLessThanOrEqual(IPAD_LANDSCAPE.height);
  }
});

test('AC-M18-26: hint 4’s Load into editor gives the reference (78 members); testing it, the three carriages cross and the panel shows "Passed!"', async ({ page }) => {
  test.setTimeout(90_000);
  await openTruss(page);
  await loadSolution(page, 'tap');
  const d = await design(page);
  expect(d.members.length, 'the reference: 78 members').toBe(78);
  expect(d.members.filter((m) => m.material === 'steel').length).toBe(66);
  const r = await runTest(page);
  expect(r.passed).toBe(true);
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
});
