// M19b2 part of the test-hook contract (docs/acceptance/M19-usability.md, AC-M19-18 and 21: the guided Level 1). Types and typed
// accessors only; imports nothing that M19b2 adds. Revised 2026-12-23 (play-test): numbered marks instead of rings.
//
//   src/testing/test-hook.ts   getGuide(): GuideInfo | null. Null when neither the guide's steps nor its welcome card are showing.
//     marks   the numbered marks drawn on the main canvas in the last frame (like getDrawnStructure()), in number order, in the
//             'triangles' and 'tops' steps while Wood is in hand (and, whatever the tool, when two tops are too far apart to join). Empty in every other step, and with the welcome card.
//               n        the number (1, 2, 3 …)
//               state    'next' (the one to click now), 'later' or 'done' (ticked)
//               x, y     the point marked, in world metres
//               screen   its centre in CSS px relative to the scene canvas's top-left corner
//               radius   its outer radius in CSS px, rings included
import type { Page } from '@playwright/test';

export interface GuideMarkInfo {
  n: number;
  state: 'next' | 'later' | 'done';
  x: number;
  y: number;
  screen: { x: number; y: number };
  radius: number;
}

export interface GuideInfo {
  marks: GuideMarkInfo[];
}

export interface GuideHook {
  getGuide(): GuideInfo | null;
}

export const guideInfo = (page: Page): Promise<GuideInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as GuideHook).getGuide());
export const guideMarks = async (page: Page): Promise<GuideMarkInfo[]> => (await guideInfo(page))?.marks ?? [];
/** The marks as "n@x,y state". */
export const markList = async (page: Page): Promise<string[]> => (await guideMarks(page)).map((m) => `${m.n}@${m.x},${m.y} ${m.state}`);
