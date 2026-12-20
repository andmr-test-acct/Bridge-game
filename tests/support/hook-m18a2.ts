// M18a2 part of the test-hook contract (docs/acceptance/M18-real-bridges.md, "Conventions (M18a2)", "Test hooks").
// Kept apart from hook-m14.ts until the build merges it in. No new hook method: getDrawnStructure() (M14) now also reports stone.
//   a stone member (material 'masonry') is drawn with pattern 'mortar'; its fill is '#aca69c' (the light tint; revised 2026-12-19, Direction B: three detail entries, mortar #3d3830, highlight #c9c4ba, dark #948e84); its width is memberWidthPx('masonry', zoom).
// When the build widens hook-m14.ts's MaterialId ('masonry') and MemberPattern ('mortar'), these two types can go.
import type { Page } from '@playwright/test';
import type { DrawnMember, DrawnStructure } from './hook-m14';

export type DrawnMemberM18 = Omit<DrawnMember, 'material' | 'pattern'> & { material: string; pattern: string | null };
export type DrawnStructureM18 = Omit<DrawnStructure, 'members'> & { members: DrawnMemberM18[] };

export const drawnStructureM18 = (page: Page): Promise<DrawnStructureM18> =>
  page.evaluate(() => (window.__bridgeTest as unknown as { getDrawnStructure(): DrawnStructureM18 }).getDrawnStructure());
