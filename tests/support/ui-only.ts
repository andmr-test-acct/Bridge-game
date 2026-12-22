// M19a revision, 2026-12-22 (AC-M19-04): clickDesign sets the 0.5 m grid by reading `grid-size`, not by pressing it once.
// Driving the production builds, which have no test hook: the camera's initial fit is
// worked out the same way the app does it (AC-M13-02: the scene of interest, centred in the
// free scene rectangle, which is read from the page), so world points can be clicked.
// Revised 2026-12-07 (planning chat) for AC-M13-02.
import type { Page } from '@playwright/test';
import { loadLevel } from '../../src/core/level-schema';
import { sceneOfInterest } from '../../src/render/scene-of-interest';
import type { Vec2 } from './hook';

export interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** Camera limits in src/app.ts: zoom between 5 and 400 px per metre. */
const MIN_ZOOM = 5;
const MAX_ZOOM = 400;
/** The gap src/ui/layout-dom.ts leaves round the panels in the bottom band. */
const BAND_INSET = 6;

type Rect = { x: number; y: number; width: number; height: number };

/** The free scene rectangle, read from the page: the viewport minus the open top bar, analysis bar, left rail, right rail and bottom band. */
export async function freeRectFromPage(page: Page): Promise<Rect> {
  const vp = page.viewportSize()!;
  const box = async (selector: string): Promise<Rect | null> => {
    const l = page.locator(selector).first();
    return (await l.isVisible()) ? l.boundingBox() : null;
  };
  let top = 0;
  for (const sel of ['.top-bar', '[data-testid="analysis-bar"]']) {
    const b = await box(sel);
    if (b) top = Math.max(top, b.y + b.height);
  }
  const rail = await box('.left-rail');
  const explain = await box('[data-testid="explain-panel"]');
  const left = rail ? rail.x + rail.width : 0;
  const right = explain ? explain.x : vp.width;
  let bottom = vp.height;
  for (const sel of ['[data-testid="fbd-panel"]', '[data-testid="result-panel"]', '[data-testid="replay-bar"]']) {
    const b = await box(sel);
    if (b) bottom = Math.min(bottom, b.y - BAND_INSET);
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * World → screen for a level that has just opened (AC-M13-02): the scene of interest, fitted in the free scene rectangle
 * at the largest zoom the camera allows and centred in it, the way src/app.ts does it. The rectangle comes from the page,
 * so this works on the production builds, which have no test hook. `level` is the level's JSON.
 */
export async function initialView(page: Page, level: unknown): Promise<(p: Vec2) => Vec2> {
  const scene = sceneOfInterest(loadLevel(level));
  const free = await freeRectFromPage(page);
  const w = Math.max(scene.maxX - scene.minX, 1e-9);
  const h = Math.max(scene.maxY - scene.minY, 1e-9);
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.min(free.width / w, free.height / h)));
  const centre = { x: (scene.minX + scene.maxX) / 2, y: (scene.minY + scene.maxY) / 2 };
  const at = { x: free.x + free.width / 2, y: free.y + free.height / 2 };
  return (p: Vec2): Vec2 => ({ x: (p.x - centre.x) * zoom + at.x, y: -(p.y - centre.y) * zoom + at.y });
}

type DesignJson = { joints: { id: string; x: number; y: number }[]; members: { a: string; b: string; material: string }[] };

/** Place every member of a design by clicking, material by material (grid set to 0.5 m first). */
export async function clickDesign(page: Page, design: DesignJson, anchors: { id: string; x: number; y: number }[], toScreen: (p: Vec2) => Vec2) {
  const pos = new Map<string, Vec2>([...anchors, ...design.joints].map((p) => [p.id, { x: p.x, y: p.y }]));
  const grid = page.locator('[data-testid="grid-size"]'); // M19a revision: set the size by reading the label
  for (let i = 0; i < 3 && (await grid.textContent()) !== 'Grid 0.5 m'; i++) await grid.click(); // M19a revision
  if ((await grid.textContent()) !== 'Grid 0.5 m') throw new Error('grid-size never read "Grid 0.5 m"'); // M19a revision
  let material = '';
  for (const m of design.members) {
    if (m.material !== material) {
      material = m.material;
      await page.locator(`[data-testid="material-${material}"]`).click();
    }
    for (const id of [m.a, m.b]) {
      const s = toScreen(pos.get(id)!);
      await page.mouse.click(s.x, s.y);
    }
    await page.keyboard.press('Escape'); // ends the chain, so the next member starts afresh (AC-M13-07)
  }
}
