// M9 amendments from play-testing (2026-11-29), test-hook contract additions (docs/acceptance/M09-explanations.md,
// decisions 16 and 17, AC-M9-17 and AC-M9-24). Kept apart from hook.ts and hook-m09.ts until the build adds them; the
// main session merges this into hook-m09.ts (or hook.ts) then.
//
//   getCompare()  gains `materialDiffs`, `costDifference` and `materialLine`, and each pane gains `highlighted`: the
//                 materials line (data-testid "compare-material-diff") and the members it highlights in both panes.
//                 They depend only on the two designs, and are worked out when the compare view opens.
//   getEditor()   `selection.kind` gains 'pier' ({ kind: 'pier', id: 'P1' }): a bought pier selected with the Select tool.
import type { Page } from '@playwright/test';
import type { EditorInfo } from './hook';
import type { CompareInfo, ComparePane } from './hook-m09';

/** One member of your design in the same place as a solution member, but of a different material. */
export interface MaterialDiff {
  /** Your member's ID. */
  yours: string;
  /** The solution member in the same place. */
  solution: string;
  yourMaterial: string;
  solutionMaterial: string;
}

export interface ComparePaneM9b extends ComparePane {
  /** The IDs of the members highlighted in this pane: your differing members, or their counterparts in the solution. */
  highlighted: string[];
}

export interface CompareInfoM9b extends Omit<CompareInfo, 'panes'> {
  panes: ComparePaneM9b[];
  /** In your design's member order. */
  materialDiffs: MaterialDiff[];
  /** Your design's cost minus the solution's, piers included, in whole dollars. */
  costDifference: number;
  /** The text of "compare-material-diff". */
  materialLine: string;
}

export type SelectionM9b = { kind: 'member' | 'joint' | 'pier'; id: string } | null;

export interface EditorInfoM9b extends Omit<EditorInfo, 'selection'> {
  selection: SelectionM9b;
}

interface AmendHook {
  getCompare(): CompareInfoM9b | null;
  getEditor(): EditorInfoM9b;
}

export const compareM9b = (page: Page): Promise<CompareInfoM9b | null> => page.evaluate(() => (window.__bridgeTest as unknown as AmendHook).getCompare());
export const editorM9b = (page: Page): Promise<EditorInfoM9b> => page.evaluate(() => (window.__bridgeTest as unknown as AmendHook).getEditor());
