// M4 acceptance: labels, linked highlighting and roller symbols (AC-M4-23, AC-M4-24, AC-M4-26).
import { expect, test, type Page } from '@playwright/test';
import {
  analysis,
  byTestId,
  clickAt,
  drawnArrows,
  drawnLabels,
  level,
  loadDesignFixture,
  loadFixture,
  moveTo,
  openLevel,
  toScreen,
  useTestBuild,
} from '../../support/game';

const build = useTestBuild();

async function openKingPost(page: Page) {
  await openLevel(page, build.url(), loadFixture('levels/m4-analysis.json'));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 2, y: 1 }, zoom: 80 }));
  await loadDesignFixture(page, 'm4-king-post');
  await byTestId(page, 'analysis-toggle').click();
  await byTestId(page, 'tool-select').click();
}

async function openKingPostAtJ2(page: Page) {
  await openKingPost(page);
  await clickAt(page, { x: 2, y: 2 }); // apex J2: members M3 (to A1), M4 (to A2), M5 (to J1)
}

const row = (page: Page, attrs: string) => page.locator(`[data-testid="fbd-panel"] [data-testid="fbd-row"]${attrs}`);

const dist = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);

test('AC-M4-23: the selected joint, its members and their other ends are labelled; nothing else', async ({ page }) => {
  await openKingPost(page);
  expect(await drawnLabels(page), 'no labels before a joint is selected').toEqual([]);
  await clickAt(page, { x: 2, y: 2 }); // apex J2: members M3 (to A1), M4 (to A2), M5 (to J1)

  const labels = await drawnLabels(page);
  const ids = (kind: string) => labels.filter((l) => l.kind === kind).map((l) => l.id).sort();
  expect(ids('member')).toEqual(['M3', 'M4', 'M5']);
  expect(ids('joint')).toEqual(['A1', 'A2', 'J1', 'J2']);

  // Member labels sit near their midpoints; joint labels near their joints.
  const mid = await toScreen(page, { x: 2, y: 1 }); // M5 from (2,0) to (2,2)
  expect(dist(labels.find((l) => l.id === 'M5')!.at, mid)).toBeLessThanOrEqual(24);
  const j1 = await toScreen(page, { x: 2, y: 0 });
  expect(dist(labels.find((l) => l.id === 'J1')!.at, j1)).toBeLessThanOrEqual(24);

  // Clearing the selection removes them.
  await page.keyboard.press('Escape');
  await expect.poll(async () => (await drawnLabels(page)).length).toBe(0);
});

test('AC-M4-23: labels go away when Force Analysis closes', async ({ page }) => {
  await openKingPostAtJ2(page);
  expect((await drawnLabels(page)).length).toBeGreaterThan(0);
  await byTestId(page, 'analysis-toggle').click();
  await expect.poll(async () => (await drawnLabels(page)).length).toBe(0);
});

test('AC-M4-24: hovering a panel row highlights its member and arrow; hovering a member highlights its row', async ({ page }) => {
  await openKingPostAtJ2(page);
  const rows = byTestId(page, 'fbd-panel').locator('[data-testid="fbd-row"]');
  await expect(rows).toHaveCount((await analysis(page)).fbd!.arrows.length);

  // Row → canvas.
  await row(page, '[data-kind="member"][data-id="M5"]').hover();
  await expect.poll(async () => (await analysis(page)).highlight).toEqual({ kind: 'member', id: 'M5' });
  const arrows = await drawnArrows(page);
  expect(arrows.find((a) => a.kind === 'member' && a.id === 'M5')!.highlighted).toBe(true);
  expect(arrows.filter((a) => a.highlighted)).toHaveLength(1);

  // A load row highlights the load arrow.
  await row(page, '[data-kind="load"]').hover();
  await expect.poll(async () => (await analysis(page)).highlight).toEqual({ kind: 'load', id: 'J2' });

  // Canvas → row.
  await moveTo(page, { x: 1, y: 1 }); // middle of M3 (A1 to J2)
  await expect(row(page, '[data-id="M3"]')).toHaveAttribute('data-highlighted', 'true');
  await expect(row(page, '[data-highlighted="true"]')).toHaveCount(1);

  // Moving to empty space clears it.
  await moveTo(page, { x: 3.5, y: 3.5 });
  await expect.poll(async () => (await analysis(page)).highlight).toBeNull();
  await expect(row(page, '[data-highlighted="true"]')).toHaveCount(0);
});

test('AC-M4-26: anchors are drawn as pins or rollers to match the level', async ({ page }) => {
  await openLevel(page, build.url()); // m3 fixture: both pins
  await expect.poll(async () => page.evaluate(() => window.__bridgeTest!.getDrawnAnchors())).toEqual([
    { id: 'A1', symbol: 'pin' },
    { id: 'A2', symbol: 'pin' },
  ]);

  const rollerLevel = loadFixture<{ anchors: Record<string, unknown>[] }>('levels/m4-analysis.json');
  rollerLevel.anchors[1] = { ...rollerLevel.anchors[1], support: 'roller' };
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), rollerLevel);
  expect((await level(page)).anchors.map((a) => a.support)).toEqual(['pin', 'roller']);
  await expect.poll(async () => page.evaluate(() => window.__bridgeTest!.getDrawnAnchors())).toEqual([
    { id: 'A1', symbol: 'pin' },
    { id: 'A2', symbol: 'roller' },
  ]);
});
