// Support check (planning chat, 2026-12-07): tests/support/ui-only.ts's initialView, which WF-05 and WF-10 use on the
// single-file build (no test hook), places world points where the app really draws them. If the framing changes
// (AC-M13-02), this fails with the pixel difference, instead of WF-05 and WF-10 clicking in the wrong place.
import { expect, test } from '@playwright/test';
import { openApp, startLevel, starterLevel } from '../support/loop';
import { toScreen, useTestBuild } from '../support/game';
import { initialView } from '../support/ui-only';

const build = useTestBuild();
const LAPTOP = { width: 1280, height: 800 };

test('ui-only initialView matches the app’s framing within 1 px on level 1 at the laptop size', async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await openApp(page, build.url());
  await startLevel(page, 1);
  const l1 = starterLevel(1) as unknown as { buildArea: { minX: number; minY: number; maxX: number; maxY: number }; anchors: { id: string; x: number; y: number }[] };
  const view = await initialView(page, l1);
  const points = [
    ...l1.anchors,
    { id: 'build-area min corner', x: l1.buildArea.minX, y: l1.buildArea.minY },
    { id: 'build-area max corner', x: l1.buildArea.maxX, y: l1.buildArea.maxY },
  ];
  for (const p of points) {
    const want = await toScreen(page, p);
    const got = view(p);
    expect(Math.abs(got.x - want.x), `${p.id}: x is ${got.x.toFixed(1)}, the app draws it at ${want.x.toFixed(1)}. initialView in tests/support/ui-only.ts no longer matches the framing`).toBeLessThanOrEqual(1);
    expect(Math.abs(got.y - want.y), `${p.id}: y is ${got.y.toFixed(1)}, the app draws it at ${want.y.toFixed(1)}. initialView in tests/support/ui-only.ts no longer matches the framing`).toBeLessThanOrEqual(1);
  }
});
