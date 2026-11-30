// M13 part of the test-hook contract (docs/acceptance/M13-usability.md, Conventions, "Test hook"). Kept apart from
// hook.ts while M13 is planned; the main session merges it in when it builds M13.
//
//   getLayout()       the panels' regions, the free scene rectangle, the scene of interest on screen, and whether the
//                     camera re-frames when the free space changes (autoFrame: no pan or zoom since the last framing).
//   getResultScene()  what the scene behind the result panel shows: the moment of failure (frame b − 1, with M7's
//                     highlight), the frame a vehicle left the road, or the run's last frame; null without a result.
//   getDrawOrder()    the layers drawn in the last frame, in order.
//   getAnalysis()     gains `colourMode`; getExplanation() gains `physics`; getDrawnLabels() gains force labels
//                     (kind 'force') and every label's `box`; getEditor() gains `chain`.
// Every Rect is { x, y, width, height } in CSS pixels from the canvas's top-left corner (the canvas fills the page).
import type { Page } from '@playwright/test';
import type { AnalysisInfo, EditorInfo, Vec2 } from './hook';
import type { ReplayHighlight } from './hook-m07';
import type { ExplanationInfo } from './hook-m09';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RegionId = 'top-bar' | 'analysis-bar' | 'left-rail' | 'right-rail' | 'bottom-band';
export const REGION_IDS: readonly RegionId[] = ['top-bar', 'analysis-bar', 'left-rail', 'right-rail', 'bottom-band'];

export interface LayoutInfo {
  viewport: { width: number; height: number };
  freeRect: Rect;
  regions: { id: RegionId; rect: Rect; open: boolean }[];
  /** The scene of interest, in screen pixels (AC-M13-02, Conventions). */
  sceneBox: Rect;
  autoFrame: boolean;
}

export interface ResultSceneInfo {
  kind: 'failure' | 'left-road' | 'end';
  frame: number;
  highlight: ReplayHighlight | null;
}

export type DrawLayer = 'terrain' | 'piers' | 'road-members' | 'vehicles' | 'web-members' | 'joints' | 'anchors' | 'guide' | 'feedback' | 'labels' | string;

export interface AnalysisInfoM13 extends AnalysisInfo {
  colourMode: 'scaled' | 'capacity';
}

export interface ExplanationInfoM13 extends ExplanationInfo {
  /** "The physics": the M9 Why text, unchanged (AC-M13-19). */
  physics: string;
}

export interface DrawnLabelM13 {
  kind: 'member' | 'joint' | 'force';
  id: string;
  at: Vec2;
  box: Rect;
}

export interface EditorInfoM13 extends Omit<EditorInfo, 'selection'> {
  selection: { kind: 'member' | 'joint' | 'pier'; id: string } | null;
  /** The joint the next member starts from, while a chain is going (AC-M13-07). */
  chain: Vec2 | null;
}

interface M13Hook {
  getLayout(): LayoutInfo;
  getResultScene(): ResultSceneInfo | null;
  getDrawOrder(): string[];
  getAnalysis(): AnalysisInfoM13;
  getExplanation(): ExplanationInfoM13 | null;
  getDrawnLabels(): DrawnLabelM13[];
  getEditor(): EditorInfoM13;
}

export const layout = (page: Page): Promise<LayoutInfo> => page.evaluate(() => (window.__bridgeTest as unknown as M13Hook).getLayout());
export const resultScene = (page: Page): Promise<ResultSceneInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as M13Hook).getResultScene());
export const drawOrder = (page: Page): Promise<string[]> => page.evaluate(() => (window.__bridgeTest as unknown as M13Hook).getDrawOrder());
export const analysisM13 = (page: Page): Promise<AnalysisInfoM13> => page.evaluate(() => (window.__bridgeTest as unknown as M13Hook).getAnalysis());
export const explanationM13 = (page: Page): Promise<ExplanationInfoM13 | null> => page.evaluate(() => (window.__bridgeTest as unknown as M13Hook).getExplanation());
export const labelsM13 = (page: Page): Promise<DrawnLabelM13[]> => page.evaluate(() => (window.__bridgeTest as unknown as M13Hook).getDrawnLabels());
export const editorM13 = (page: Page): Promise<EditorInfoM13> => page.evaluate(() => (window.__bridgeTest as unknown as M13Hook).getEditor());

// ---- Geometry ----

export const inside = (r: Rect, p: Vec2, tol = 0.5) => p.x >= r.x - tol && p.y >= r.y - tol && p.x <= r.x + r.width + tol && p.y <= r.y + r.height + tol;
export const contains = (outer: Rect, inner: Rect, tol = 0.5) =>
  inner.x >= outer.x - tol && inner.y >= outer.y - tol && inner.x + inner.width <= outer.x + outer.width + tol && inner.y + inner.height <= outer.y + outer.height + tol;
export const overlaps = (a: Rect, b: Rect, tol = 0.5) => a.x < b.x + b.width - tol && b.x < a.x + a.width - tol && a.y < b.y + b.height - tol && b.y < a.y + a.height - tol;
export const corners = (r: Rect): Vec2[] => [
  { x: r.x, y: r.y },
  { x: r.x + r.width, y: r.y },
  { x: r.x, y: r.y + r.height },
  { x: r.x + r.width, y: r.y + r.height },
];
export const centre = (r: Rect): Vec2 => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });

/** The two viewports layout is checked at (AC-M13-01, 02, 24). */
export const LAPTOP = { width: 1280, height: 800 };
export const IPAD_LANDSCAPE_M13 = { width: 1024, height: 768 };
