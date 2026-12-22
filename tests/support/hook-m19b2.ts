// M19b2 part of the test-hook contract (docs/acceptance/M19-usability.md, AC-M19-18 and 21: the guided Level 1). Kept apart from
// hook.ts until the build merges it in. Types and typed accessors only; imports nothing that M19b2 adds.
//
//   src/testing/test-hook.ts   getGuide(): GuideInfo | null. Null when the guide isn't showing.
//     rings   the rings drawn on the main canvas in the last frame (like getDrawnStructure()), marking the next points to use in the
//             'triangles' and 'tops' steps. Empty in every other step.
//               x, y     the point marked, in world metres
//               screen   its centre in CSS px relative to the scene canvas's top-left corner
//               radius   the ring's outer radius in CSS px
import type { Page } from '@playwright/test';

export interface GuideRing {
  x: number;
  y: number;
  screen: { x: number; y: number };
  radius: number;
}

export interface GuideInfo {
  rings: GuideRing[];
}

export interface GuideHook {
  getGuide(): GuideInfo | null;
}

export const guideInfo = (page: Page): Promise<GuideInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as GuideHook).getGuide());
export const guideRings = async (page: Page): Promise<GuideRing[]> => (await guideInfo(page))?.rings ?? [];
