// M9 part of the test-hook contract (docs/acceptance/M09-explanations.md, "Test hook"). Kept apart from hook.ts while
// M9 is planned; the main session merges it into hook.ts (and BridgeTestHook) when it builds M9. It builds on M8's
// part (tests/support/hook-m08.ts), which is merged first.
//
//   getFix()          M23 revision, in place of getExplanation(): Help me fix it while it's open (its step, the diagnosis, and Rewatch), else null.
//   getFixMarks()     M23: what Where outlined on the last frame, in screen pixels.
//   getFocus()        what See it marks in Build (the highlight colour #ffd54f), or null.
//   getWhy()          "Why this works" in hint 4: its text, facts and what they mark on the guide; null unless open.
//   getCompare()      the split screen; null unless it's open.
//   getDrawnOverlay() (M8) each member gains `highlighted` and `halo`, its `alpha` is the drawn alpha, and the result
//                     gains `anchors` (ringed soil anchors). Revised 2026-11-24 for M8 decisions 14 and 17.
//   getResult()       gains `leftRoad`, as in SimResult (open question 3: an additive SimResult field).
//   getAnalysis()     (M4/M5, already built) is typed here with M5's `critical` and `positionText`, which the M4 part
//                     of hook.ts doesn't list.
import type { Page } from '@playwright/test';
import type { AnalysisInfo, Vec2 } from './hook';
import type { DrawnOverlay, ResultInfoM8 } from './hook-m08';

export type RuleId =
  | 'mechanism'
  | 'vehicle-left-road'
  | 'anchor-pullout'
  | 'cable-slack-collapse'
  | 'buckling'
  | 'bottom-chord-tension'
  | 'deck-overload'
  | 'vehicle-stalled'
  | 'generic';

/** The rules in priority order (AC-M9-09). */
export const RULE_ORDER: readonly RuleId[] = ['mechanism', 'vehicle-left-road', 'anchor-pullout', 'cable-slack-collapse', 'buckling', 'bottom-chord-tension', 'deck-overload', 'vehicle-stalled', 'generic'];

export interface Focus {
  kind: 'member' | 'anchor' | 'joints' | 'gap' | 'point';
  ids: string[];
  from?: Vec2;
  to?: Vec2;
}

export type SeeItTarget =
  | { kind: 'analysis'; loadCase: 'self-weight' | 'vehicle' | 'envelope'; s: number | null; joint: string | null; focus: Focus | null }
  | { kind: 'build'; focus: Focus };

/** Help me fix it while it's open (M23, tests/acceptance/m23/support/fix-page.ts). */
export interface FixInfo {
  step: 'try' | 'where' | 'why' | 'rewatch';
  /** Null when the bridge held and only cost too much. */
  rule: RuleId | null;
  variant: string | null;
  rewatch: { frame: number; to: number; playing: boolean; speed: number } | null;
}

export interface WhyFact {
  kind: 'tension' | 'compression' | 'utilisation' | 'reaction';
  id: string;
  text: string;
  /** kN for tension, compression and reactions (the vertical part); a fraction (0.91) for utilisation. */
  value: number;
}

export interface WhyInfo {
  text: string;
  facts: WhyFact[];
  highlighted: { members: string[]; anchors: string[] };
}

export interface Governing {
  kind: 'member' | 'anchor';
  id: string;
  utilisation: number;
}

export interface ComparePane {
  side: 'mine' | 'solution';
  stable: boolean;
  members: AnalysisInfo['members'];
  freeJoints: string[];
  vehicle: null | { wheels: Vec2[]; frontX: number };
  critical: Governing | null;
  /** Keyed as the compare-row elements: cost, members, utilisation, tension, compression, reaction-{anchor id}. */
  figures: Record<string, string>;
  camera: { center: Vec2; zoom: number };
  /** The pane's canvas, in CSS pixels. */
  rect: { x: number; y: number; width: number; height: number };
  /** The IDs of the members highlighted in this pane (AC-M9-17, amended 2026-11-29). */
  highlighted: string[];
}

/** One member of your design in the same place as a solution member, but of a different material. */
export interface MaterialDiff {
  yours: string;
  solution: string;
  yourMaterial: string;
  solutionMaterial: string;
}

export interface CompareInfo {
  loadCase: 'self-weight' | 'vehicle' | 'envelope';
  vehiclePosition: number;
  panes: ComparePane[];
  /** In your design's member order (amended 2026-11-29). */
  materialDiffs: MaterialDiff[];
  /** Your design's cost minus the solution's, piers included, in whole dollars. */
  costDifference: number;
  /** The text of "compare-material-diff". */
  materialLine: string;
}

/**
 * getDrawnOverlay() with M9's highlights (revised 2026-11-24 for M8 decisions 14 and 17): a highlighted member has a
 * solid halo under its outline and dash, and its `alpha` is the drawn alpha (0.9 while highlighted, even if matched).
 */
export interface DrawnOverlayM9 extends Omit<DrawnOverlay, 'members'> {
  members: (DrawnOverlay['members'][number] & {
    highlighted: boolean;
    /** null unless highlighted; width = outline.width + GUIDE_HIGHLIGHT_EXTRA (12 px for road, 11 px otherwise). */
    halo: null | { colour: string; width: number };
  })[];
  /** The soil anchors ringed as the highest load. */
  anchors: string[];
}

/** M9's highlight constants (src/render/solution-overlay.ts, beside M8's). */
export const HIGHLIGHT = { colour: '#ffd54f', extra: 6, ringRadius: 11, ringWidth: 3.5, alpha: 0.9 } as const;

export interface LeftRoad {
  vehicleId: string;
  time: number;
  frontX: number;
  members: string[];
}

export interface ResultInfoM9 extends ResultInfoM8 {
  leftRoad: LeftRoad | null;
}

export interface AnalysisInfoM5 extends AnalysisInfo {
  critical: Governing | null;
  positionText: string;
}

export interface ExplainHook {
  getFix(): FixInfo | null;
  getFixMarks(): { kind: Focus['kind']; id: string | null; from: Vec2; to: Vec2; reach: number }[];
  getFocus(): Focus | null;
  getWhy(): WhyInfo | null;
  getCompare(): CompareInfo | null;
  getDrawnOverlay(): DrawnOverlayM9 | null;
  getResult(): ResultInfoM9 | null;
  getAnalysis(): AnalysisInfoM5;
}

export const fixInfo = (page: Page): Promise<FixInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as ExplainHook).getFix()); // M23 revision: was explanation()
export const fixMarks = (page: Page) => page.evaluate(() => (window.__bridgeTest as unknown as ExplainHook).getFixMarks());
export const focus = (page: Page): Promise<Focus | null> => page.evaluate(() => (window.__bridgeTest as unknown as ExplainHook).getFocus());
export const why = (page: Page): Promise<WhyInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as ExplainHook).getWhy());
export const compare = (page: Page): Promise<CompareInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as ExplainHook).getCompare());
export const overlayM9 = (page: Page): Promise<DrawnOverlayM9 | null> => page.evaluate(() => (window.__bridgeTest as unknown as ExplainHook).getDrawnOverlay());
export const resultM9 = (page: Page): Promise<ResultInfoM9 | null> => page.evaluate(() => (window.__bridgeTest as unknown as ExplainHook).getResult());
export const analysisM5 = (page: Page): Promise<AnalysisInfoM5> => page.evaluate(() => (window.__bridgeTest as unknown as ExplainHook).getAnalysis());
