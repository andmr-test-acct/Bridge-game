import { openFreeBuild } from '../../../support/free-build';
// M19a slice 2 helpers for the toolbar tests (AC-M19-06 and 08): opening a level by ID, setting the grid by its label,
// reading the toolbar's boxes, and the baseline fixture.
//
// tests/fixtures/m19/toolbar-boxes.json holds every visible toolbar control's box on the build BEFORE M19a (main,
// 345,663 bytes, 2026-12-22), with the grid at "Grid 0.5 m": { laptop | ipad: { <level id>: { <testid>: box } } } for
// First crossing, the sandbox and the Stone arch, at 1280 x 720 (mouse) and 1024 x 768 (touch, DPR 2). "delete" is the old
// Delete button's box: the slot Erase and Lay road share.
// Revised 2026-12-24 (the View button; the user agreed): "grid-size" is View, which starts where Fit view did. No other box changed.
import fs from 'node:fs'; // M20a revision
import path from 'node:path'; // M20a revision
import { expect, type Page } from '@playwright/test';
import { byTestId, loadFixture } from '../../../support/game';
import { startLevelById } from '../../../support/level-by-id';
import { openApp } from '../../../support/loop';
import { useSavedProgressOn } from '../../../support/m18-packs';
import { REPO_ROOT } from '../../../support/repo'; // M20a revision
import { IPAD_LANDSCAPE } from '../../../support/touch';
import { setGrid } from '../../../support/grid'; // M20a revision

export const LAPTOP_720 = { width: 1280, height: 720 };
export const SIZES = { laptop: LAPTOP_720, ipad: IPAD_LANDSCAPE } as const;
export type ViewName = keyof typeof SIZES;

export type Box = { x: number; y: number; width: number; height: number };
export type Boxes = Record<string, Box>;

export const baseline = () => loadFixture<Record<ViewName, Record<'first-crossing' | 'sandbox' | 'stone-arch', Boxes>>>('m19/toolbar-boxes.json');

// M20a revision: the boxes are of M20a's toolbar. Take them again on the finished build, and look at the change before committing it:
//   RETAKE_TOOLBAR_BOXES=1 npx playwright test --project=acceptance tests/acceptance/m19/toolbar-fit.spec.ts --workers=1
export function retake(view: ViewName, id: 'first-crossing' | 'sandbox' | 'stone-arch', boxes: Boxes): void {
  if (process.env.RETAKE_TOOLBAR_BOXES !== '1') return;
  const all = baseline();
  all[view][id] = boxes;
  fs.writeFileSync(path.join(REPO_ROOT, 'tests/fixtures/m19/toolbar-boxes.json'), `${JSON.stringify(all, null, 1)}\n`);
}

/** Every visible toolbar control's box, by test ID. */
export const toolbarBoxes = (page: Page): Promise<Boxes> =>
  page.locator('.toolbar button, .toolbar select').evaluateAll((els) => // M20a revision: the title and the budget may be inside too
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

/** Set the grid: nothing depends on the size a level opens on. */
export async function setGridByLabel(page: Page, size: 1 | 0.5 | 0.25): Promise<void> {
  await setGrid(page, size); // M20a revision
}

/** Open the app at this view's size (with a save that opens every main level and the Stone arch) and then this level. */
export async function openForToolbar(page: Page, url: string, view: ViewName, id: string): Promise<void> {
  await page.setViewportSize(SIZES[view]);
  await useSavedProgressOn(page, 'm18-stars-1-to-8');
  await openApp(page, url);
  if (id === 'sandbox') await openFreeBuild(page);
  else await startLevelById(page, id);
  await expect(byTestId(page, 'grid-size')).toBeVisible();
}
