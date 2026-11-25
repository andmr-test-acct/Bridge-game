// M8 part of the test-hook contract (docs/acceptance/M08-hints-solution.md, "Test hook"). Kept apart from hook.ts
// while M8 is planned; the main session merges it into hook.ts (and BridgeTestHook) when it builds M8.
//
//   getHints()        the current level's hints and the visit's help state: whether the level has hints, how many are
//                     revealed (0 to 4), the revealed hint 1 and 2 texts, whether the hint panel is expanded, which
//                     guide is on, whether the confirmation is open, whether the visit is assisted, the members hint 3
//                     shows and where they come from (the first third of the span, or the level's override), and the
//                     reference's cost (null without a reference).
//   getDrawnOverlay() the guide as drawn on the last frame, in screen pixels; null whenever it isn't drawn (guide off,
//                     Force Analysis open, Test mode, the result panel, the replay). Revised 2026-11-22 (decision 14):
//                     dashed, on top of your members, in the guide colour; members and joints gain `matched`, members
//                     gain `dash`.
//   getDesign()       gains `origin`: 'solution' after Load into editor (until no members are left), else 'player'.
//   getProgress()     each entry keeps `stars` (the most earned, with or without help) and gains `ownStars` (the most
//                     earned without help), `assistedStars` (the most earned with help) and `hintsUsed`. `bestCost` is
//                     your own best design's cost: null on a level passed only with help.
//   getResult()       gains `assisted` (the pass was assisted, AC-M8-23), `hintsUsed` (the count when scored) and
//                     `starStates` (how the panel draws its three stars: starStates(ownStars, runStars) after an
//                     assisted pass, every earned star solid after your own).
import type { Page } from '@playwright/test';
import type { DesignInfo, ProgressInfo, ResultInfo, Vec2 } from './hook';

export type GuideKind = 'off' | 'partial' | 'full';

export interface HintsInfo {
  /** The level has hints (false in the sandbox and on custom levels without them). */
  available: boolean;
  /** Hints revealed on this level, 0 to 4. */
  revealed: number;
  /** The revealed text hints (hints 1 and 2), exactly as in the level JSON. */
  texts: string[];
  /** The hint panel is showing and expanded. */
  panelOpen: boolean;
  guide: GuideKind;
  /** The "Show … solution?" confirmation is open. */
  confirmOpen: boolean;
  /** The visit is assisted (the confirmation was accepted on this visit). */
  visitAssisted: boolean;
  /** The reference member IDs hint 3 shows (partialIds: the first third of the span, or hints.partial); [] without hints. */
  partialMembers: string[];
  /** Where hint 3's members come from; null without hints. */
  partialSource: 'first-third' | 'override' | null;
  /** The reference's cost, including the piers it buys ($); null without a reference. */
  solutionCost: number | null;
}

export interface DrawnOverlayMember {
  id: string;
  material: string;
  from: Vec2;
  to: Vec2;
  /** The member's material colour (decision 17). */
  colour: string;
  /** The dark dashed outline drawn under the dash: GUIDE_OUTLINE '#111827', width + GUIDE_OUTLINE_EXTRA (decision 17). */
  outline: { colour: string; width: number };
  /** 0.9, or 0.25 when matched. */
  alpha: number;
  /** Line width in px: 4 for road, 3 for the other materials. */
  width: number;
  /** The dash pattern in px: [10, 6]. */
  dash: number[];
  /** One of your members, of the same material, has ends at this member's two end positions, within 0.01 m, in either order. */
  matched: boolean;
}

/** The guide's drawing constants (src/render/solution-overlay.ts, decision 14). */
export const GUIDE = { outline: '#111827', outlineExtra: 2, dash: [10, 6], alpha: 0.9, matchedAlpha: 0.25, matchTolerance: 0.01, roadWidth: 4, memberWidth: 3, ringRadius: 6, ringWidth: 2.5 } as const;

export interface DrawnOverlay {
  kind: 'partial' | 'full';
  members: DrawnOverlayMember[];
  /** Hollow rings at the joints of the members shown. */
  joints: { id: string; at: Vec2; matched: boolean; /** GUIDE_OUTLINE (decision 17). */ colour: string }[];
  /** See-through piers: ones the members shown attach to and you haven't bought. */
  piers: string[];
}

export type Origin = 'player' | 'solution';

export interface DesignInfoM8 extends DesignInfo {
  origin: Origin;
}

export interface ProgressInfoM8 extends ProgressInfo {
  ownStars: number;
  assistedStars: number;
  hintsUsed: number;
}

/** One drawn star: solid (earned yourself), assisted (semi-solid: earned only with help) or empty. */
export type StarState = 'solid' | 'assisted' | 'empty';

export interface ResultInfoM8 extends ResultInfo {
  assisted: boolean;
  hintsUsed: number;
  starStates: StarState[];
}

export interface HelpHook {
  getHints(): HintsInfo;
  getDrawnOverlay(): DrawnOverlay | null;
  getDesign(): DesignInfoM8;
  getProgress(): ProgressInfoM8[];
  getResult(): ResultInfoM8 | null;
}

export const hints = (page: Page): Promise<HintsInfo> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getHints());
export const drawnOverlay = (page: Page): Promise<DrawnOverlay | null> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getDrawnOverlay());
export const designM8 = (page: Page): Promise<DesignInfoM8> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getDesign());
export const progressM8 = (page: Page): Promise<ProgressInfoM8[]> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getProgress());
export const resultM8 = (page: Page): Promise<ResultInfoM8 | null> => page.evaluate(() => (window.__bridgeTest as unknown as HelpHook).getResult());
