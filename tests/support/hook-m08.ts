// M8 part of the test-hook contract (docs/acceptance/M08-hints-solution.md, "Test hook"). Kept apart from hook.ts
// while M8 is planned; the main session merges it into hook.ts (and BridgeTestHook) when it builds M8.
//
//   getHints()        the current level's hints: how many it has, the texts revealed so far (in order), and whether
//                     the hint panel is expanded (shown and not collapsed with Hide hints).
//   getSolution()     the Show Solution state for this visit: whether the level has a reference, whether the
//                     confirmation dialog or the solution panel is open, the guide toggle, the solution's cost
//                     (null without a reference) and the pier slots the reference buys.
//   getDrawnOverlay() the see-through guide as drawn on the last frame, in screen pixels; null whenever it isn't drawn
//                     (guide off or panel closed, Force Analysis open, Test mode, the result panel, the replay).
//   getDesign()       gains `origin`: 'solution' after Load into editor, otherwise 'player'.
//   getProgress()     each entry gains `assisted` (the badge) and `hintsUsed` (hints revealed on that level).
//   getResult()       gains `assisted` (passed with a loaded solution) and `hintsUsed` (the level's count at scoring).
import type { Page } from '@playwright/test';
import type { DesignInfo, ProgressInfo, ResultInfo, Vec2 } from './hook';

export interface HintsInfo {
  /** Hints the level has (0 in the sandbox and on levels without hints). */
  total: number;
  /** The revealed hint texts, in order, exactly as in the level JSON. */
  revealed: string[];
  /** The hint panel is showing and expanded. */
  panelOpen: boolean;
}

export interface SolutionInfo {
  /** The level has a reference design (AC-M8-09). */
  available: boolean;
  /** The "Show the solution?" dialog is open. */
  confirmOpen: boolean;
  /** The solution panel is open. */
  panelOpen: boolean;
  /** The guide toggle's state (Hide guide / Show guide). */
  overlayOn: boolean;
  /** The reference design's cost, including the piers it buys ($); null without a reference. */
  cost: number | null;
  /** Pier slots the reference buys. */
  piers: string[];
}

export interface DrawnOverlayMember {
  id: string;
  material: string;
  from: Vec2;
  to: Vec2;
  /** The material's colour, '#rrggbb'. */
  colour: string;
  alpha: number;
  /** Line width in px: 8 for road, 5 for the other materials. */
  width: number;
}

export interface DrawnOverlay {
  members: DrawnOverlayMember[];
  /** Hollow rings at the reference's joints. */
  joints: { id: string; at: Vec2 }[];
  /** See-through piers drawn: ones the reference buys and the player hasn't. */
  piers: string[];
}

export type Origin = 'player' | 'solution';

export interface DesignInfoM8 extends DesignInfo {
  origin: Origin;
}

export interface ProgressInfoM8 extends ProgressInfo {
  assisted: boolean;
  hintsUsed: number;
}

export interface ResultInfoM8 extends ResultInfo {
  assisted: boolean;
  hintsUsed: number;
}

export interface HelpHook {
  getHints(): HintsInfo;
  getSolution(): SolutionInfo;
  getDrawnOverlay(): DrawnOverlay | null;
  getDesign(): DesignInfoM8;
  getProgress(): ProgressInfoM8[];
  getResult(): ResultInfoM8 | null;
}

export const hints = (page: Page): Promise<HintsInfo> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getHints());
export const solution = (page: Page): Promise<SolutionInfo> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getSolution());
export const drawnOverlay = (page: Page): Promise<DrawnOverlay | null> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getDrawnOverlay());
export const designM8 = (page: Page): Promise<DesignInfoM8> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getDesign());
export const progressM8 = (page: Page): Promise<ProgressInfoM8[]> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getProgress());
export const resultM8 = (page: Page): Promise<ResultInfoM8 | null> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getResult());
