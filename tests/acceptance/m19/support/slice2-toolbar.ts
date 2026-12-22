// M19a slice 2 helpers for the toolbar tests (AC-M19-06 and 08): opening a level by ID, setting the grid by its label,
// reading the toolbar's boxes, and the baseline fixture.
//
// tests/fixtures/m19/toolbar-boxes.json holds every visible toolbar control's box on the build BEFORE M19a (main,
// 345,663 bytes, 2026-12-22), with the grid at "Grid 0.5 m": { laptop | ipad: { <level id>: { <testid>: box } } } for
// First crossing, the sandbox and the Stone arch, at 1280 x 720 (mouse) and 1024 x 768 (touch, DPR 2). "delete" is the old
// Delete button's box: the slot Erase and Lay road share.
import { expect, type Page } from '@playwright/test';
import { byTestId, loadFixture } from '../../../support/game';
import { startLevelById } from '../../../support/level-by-id';
import { openApp } from '../../../support/loop';
import { useSavedProgressOn } from '../../../support/m18-packs';
import { IPAD_LANDSCAPE } from '../../../support/touch';

export const LAPTOP_720 = { width: 1280, height: 720 };
export const SIZES = { laptop: LAPTOP_720, ipad: IPAD_LANDSCAPE } as const;
export type ViewName = keyof typeof SIZES;

export type Box = { x: number; y: number; width: number; height: number };
export type Boxes = Record<string, Box>;

export const baseline = () => loadFixture<Record<ViewName, Record<'first-crossing' | 'sandbox' | 'stone-arch', Boxes>>>('m19/toolbar-boxes.json');

/** Every visible toolbar control's box, by test ID. */
export const toolbarBoxes = (page: Page): Promise<Boxes> =>
  page.locator('.toolbar [data-testid]').evaluateAll((els) =>
    Object.fromEntries(
      els
        .filter((e) => (e as HTMLElement).offsetParent !== null)
        .map((e) => {
          const r = e.getBoundingClientRect();
          return [e.getAttribute('data-testid')!, { x: r.x, y: r.y, width: r.width, height: r.height }];
        }),
    ),
  );

/** Every control in `now` that `base` also has is in the same place and the same size, within 0.5 px. */
export function expectSameBoxes(now: Boxes, base: Boxes, where: string, skip: string[] = []): void {
  for (const [id, b] of Object.entries(now)) {
    if (skip.includes(id) || !base[id]) continue;
    for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - base[id][k]), `${where}: ${id} ${k} (${b[k]} now, ${base[id][k]} before)`).toBeLessThanOrEqual(0.5);
  }
}

/** Press "grid-size" until its label reads the size wanted: nothing depends on the size a level opens on. */
export async function setGridByLabel(page: Page, size: 1 | 0.5 | 0.25): Promise<void> {
  const grid = byTestId(page, 'grid-size');
  const want = `Grid ${size} m`;
  for (let i = 0; i < 3 && (await grid.textContent()) !== want; i++) await grid.click();
  await expect(grid).toHaveText(want);
}

/** Open the app at this view's size (with a save that opens every main level and the Stone arch) and then this level. */
export async function openForToolbar(page: Page, url: string, view: ViewName, id: string): Promise<void> {
  await page.setViewportSize(SIZES[view]);
  await useSavedProgressOn(page, 'm18-stars-1-to-8');
  await openApp(page, url);
  if (id === 'sandbox') await byTestId(page, 'menu-sandbox').click();
  else await startLevelById(page, id);
  await expect(byTestId(page, 'grid-size')).toBeVisible();
}
