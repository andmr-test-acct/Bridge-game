// Helpers for M13 browser tests: opening a level at a viewport, the panels each region holds, and the layout checks
// of AC-M13-01 and 02 (no overlaps, every panel inside its region, the minimum free space). Uses the M13 hook
// contract (tests/support/hook-m13.ts).
import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from './game';
import { unlockAll } from './help';
import { contains, layout, overlaps, type LayoutInfo, type Rect, type RegionId } from './hook-m13';
import { startLevelById } from './level-by-id';

/** Open a bundled level by ID at a viewport (levels before it are unlocked as needed). */
export async function openAt(page: Page, url: string, size: { width: number; height: number }, id: string): Promise<void> {
  await page.setViewportSize(size);
  await unlockAll(page, url);
  await startLevelById(page, id);
}

/** The panels each region holds (AC-M13-01). */
export const REGION_PANELS = (page: Page): Record<RegionId, Locator[]> => ({
  'top-bar': [byTestId(page, 'level-title'), page.locator('.toolbar'), page.locator('.hud')],
  'analysis-bar': [page.locator('[data-testid="analysis-bar"]:not([data-testid="forces-panel"] *)')], // M23 revision: only in the compare view; else it's in the strip
  'left-rail': [byTestId(page, 'level-note'), byTestId(page, 'hint-panel')],
  'right-rail': [], // M23 revision: Explain was there
  'bottom-band': [byTestId(page, 'result-panel'), byTestId(page, 'replay-bar'), byTestId(page, 'forces-panel'), byTestId(page, 'fix-panel')], // M23 revision: the free body diagram is in the strip
});

export const region = (l: LayoutInfo, id: RegionId) => l.regions.find((r) => r.id === id)!;
export const openRegions = (l: LayoutInfo) => l.regions.filter((r) => r.open);

async function boxOf(l: Locator): Promise<Rect | null> {
  if (!(await l.count())) return null;
  const first = l.first();
  return (await first.isVisible()) ? await first.boundingBox() : null;
}

/** No two open regions overlap, the free rectangle overlaps none, and every shown panel lies inside its region. */
export async function expectLayoutClean(page: Page, where: string): Promise<LayoutInfo> {
  const l = await layout(page);
  const open = openRegions(l);
  for (let i = 0; i < open.length; i++) {
    for (let j = i + 1; j < open.length; j++) expect(overlaps(open[i].rect, open[j].rect), `${where}: ${open[i].id} overlaps ${open[j].id}`).toBe(false);
    expect(overlaps(open[i].rect, l.freeRect), `${where}: the free rectangle overlaps ${open[i].id}`).toBe(false);
  }
  expect(contains({ x: 0, y: 0, ...l.viewport }, l.freeRect), `${where}: the free rectangle is on screen`).toBe(true);
  for (const [id, panels] of Object.entries(REGION_PANELS(page)) as [RegionId, Locator[]][]) {
    for (const p of panels) {
      const b = await boxOf(p);
      if (!b) continue;
      const r = region(l, id);
      expect(r.open, `${where}: ${await p.first().getAttribute('data-testid') ?? id} is shown, so ${id} is open`).toBe(true);
      expect(contains(r.rect, b, 1), `${where}: ${(await p.first().getAttribute('data-testid')) ?? (await p.first().getAttribute('class'))} lies inside ${id}: ${JSON.stringify(b)} in ${JSON.stringify(r.rect)}`).toBe(true);
    }
  }
  return l;
}

/** The free rectangle is at least this big. */
export function expectFreeAtLeast(l: LayoutInfo, w: number, h: number, where: string) {
  expect(l.freeRect.width, `${where}: free width`).toBeGreaterThanOrEqual(w);
  expect(l.freeRect.height, `${where}: free height`).toBeGreaterThanOrEqual(h);
}

/** The scene of interest is framed in the free rectangle: inside it, centred on its tighter axis, filling that axis. */
export function expectFramed(l: LayoutInfo, where: string, zoomAtLimit = false) {
  const s = l.sceneBox;
  const f = l.freeRect;
  expect(contains(f, s, 1), `${where}: the scene of interest ${JSON.stringify(s)} inside the free rectangle ${JSON.stringify(f)}`).toBe(true);
  const tighterX = s.width / f.width >= s.height / f.height;
  if (tighterX) {
    expect(Math.abs(s.x + s.width / 2 - (f.x + f.width / 2)), `${where}: centred across`).toBeLessThanOrEqual(1);
    if (!zoomAtLimit) expect(Math.abs(s.width - f.width), `${where}: the largest zoom that fits (width)`).toBeLessThanOrEqual(1);
  } else {
    expect(Math.abs(s.y + s.height / 2 - (f.y + f.height / 2)), `${where}: centred down`).toBeLessThanOrEqual(1);
    if (!zoomAtLimit) expect(Math.abs(s.height - f.height), `${where}: the largest zoom that fits (height)`).toBeLessThanOrEqual(1);
  }
}
