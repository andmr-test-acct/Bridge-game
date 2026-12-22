// M19a part of the test-hook contract (docs/acceptance/M19-usability.md, AC-M19-01 to 03, slice 2). Kept apart from hook.ts until the
// build merges it in. Types and typed accessors only; imports nothing that slice 2 adds.
//
//   src/testing/test-hook.ts   getErase(): EraseInfo, for the last frame drawn on the main canvas (like getDrawnStructure()):
//     faded   every piece that frame drew faded because Erase would remove it, with how it was drawn. Empty when Erase is off, when
//             nothing is under the pointer, and in Test mode.
//               kind, id   'member', 'joint' or 'pier'
//               alpha      the opacity it was drawn at, below 1
//               outline    { colour '#rrggbb', dash (line-dash lengths in px) }, or null if it was drawn without one. The member under
//                          the pointer has the dashed dark outline (decision 9); the criteria leave the other faded pieces open.
//             Hovering a member: that member. Hovering a bought pier: the pier and its attached members. Holding a free joint: the
//             joint and its members.
//     hold    { jointId, progress } while a press on a free joint is being held: progress is how much of the ring that frame drew,
//             from 0 to 1 (1 = the whole 0.5 s). Null otherwise: nothing pressed, a cancelled hold, or a press on anything else.
//   getEditor().tool   can also be 'erase'.
import type { Page } from '@playwright/test';

export interface ErasePiece {
  kind: 'member' | 'joint' | 'pier';
  id: string;
  alpha: number;
  outline: { colour: string; dash: number[] } | null;
}

export interface EraseInfo {
  faded: ErasePiece[];
  hold: { jointId: string; progress: number } | null;
}

export interface EraseHook {
  getErase(): EraseInfo;
}

export const eraseInfo = (page: Page): Promise<EraseInfo> => page.evaluate(() => (window.__bridgeTest as unknown as EraseHook).getErase());

/** The tool in use, as a plain string: hook.ts's type doesn't know 'erase' yet. */
export const toolInUse = (page: Page): Promise<string> => page.evaluate(() => window.__bridgeTest!.getEditor().tool as string);
