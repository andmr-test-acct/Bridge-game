// Driving the production builds, which have no test hook: the camera's initial fit is
// worked out the same way the app does it (src/app.ts: the build area plus 1 m, fitted
// with a 40 px margin), so world points can be clicked.
import type { Page } from '@playwright/test';
import type { Vec2 } from './hook';

export interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** World → screen for a freshly opened level with this build area, in a viewport of this size. */
export function initialView(buildArea: Box, viewport: { width: number; height: number }) {
  const b = { minX: buildArea.minX - 1, maxX: buildArea.maxX + 1, minY: buildArea.minY - 1, maxY: buildArea.maxY + 1 };
  const center = { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
  // Camera limits in src/app.ts: zoom between 5 and 400 px per metre.
  const zoom = Math.min(400, Math.max(5, Math.min((viewport.width - 80) / (b.maxX - b.minX), (viewport.height - 80) / (b.maxY - b.minY))));
  return (p: Vec2): Vec2 => ({ x: (p.x - center.x) * zoom + viewport.width / 2, y: -(p.y - center.y) * zoom + viewport.height / 2 });
}

type DesignJson = { joints: { id: string; x: number; y: number }[]; members: { a: string; b: string; material: string }[] };

/** Place every member of a design by clicking, material by material (grid set to 0.5 m first). */
export async function clickDesign(page: Page, design: DesignJson, anchors: { id: string; x: number; y: number }[], toScreen: (p: Vec2) => Vec2) {
  const pos = new Map<string, Vec2>([...anchors, ...design.joints].map((p) => [p.id, { x: p.x, y: p.y }]));
  await page.locator('[data-testid="grid-size"]').click(); // 1 m → 0.5 m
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
  }
}
