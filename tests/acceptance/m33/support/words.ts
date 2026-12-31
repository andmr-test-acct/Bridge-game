// M33's words and bridges, for Vitest and Playwright alike (docs/acceptance/M33-all-the-forces.md). Reads files only; no app logic.
//
// CONTRACT for the build:
//   No new test ID and no new hook method. Today's stay: "analysis-bar" (its visible label is `.label`), "load-case" (option values
//   'self-weight', 'vehicle', 'envelope'; `aria-label` as the label), "analysis-mode-scaled" / "analysis-mode-capacity",
//   "analysis-explainer", "analysis-scale", "analysis-overloaded", "analysis-compare-note", "fbd-panel" (with `.fbd-title`),
//   "fbd-row" (data-kind 'member' | 'load' | 'reaction'), "fbd-load-part", "fbd-sum-x", "fbd-sum-y", "anchor-label-<id>".
//   "These forces cancel out, …" is an element of its own inside "fbd-panel", after "fbd-sum-y" (not part of either sum's text);
//   absent or hidden when a sum doesn't read 0.00.
//   AnalysisView.explainer(): string stays, and returns the new sentence.
//   The data behind the words doesn't change (getAnalysis(): fbd.loadTitle, fbd.loadParts[].label, …): only what's shown does. That keeps
//   tests/fixtures/m23/forces-today.json's number fingerprints as they are.
export const LABEL = "What's on the bridge";
export const CASES = ['Just its own weight', 'Vehicle in one place', 'Whole crossing'];
export const MODES = { scaled: 'Compare pieces', capacity: '% of limit' };
export const TOOLTIP = 'Force Analysis (F): see how hard each piece works. In All the forces, select a joint to see its forces';
export const COMPARE_LINE = 'Whole crossing: each bridge at its own hardest moment';
export const SCALE_LIMIT = 'Darkest = 100% of the limit';
export const scaleCompare = (share: number) => `Darkest = ${Math.round(Math.min(share, 1) * 100)}% of the limit`;
export const BALANCED = 'These forces cancel out, so the joint stays still.';
export const OWN_WEIGHT = "The bridge's own weight";
export const SELF_TEXT = "Only the bridge's own weight.";
export const over = (n: number) => `${n} over the limit (drawn thick)`;
export const PIECE_WORDS = { compression: 'squeezed', tension: 'stretched', slack: 'loose' } as const;

const pct = (u: number) => `${Math.round(u * 100)}%`;
/** Whole crossing, when a piece is the hardest. `the` is "car", "trucks", …. */
export const wholeCrossing = (the: string, share: number, support = false) =>
  `Each piece at its hardest moment as the ${the} ${the === 'trucks' ? 'drive' : 'drives'} across. Hardest of all: ` +
  (support ? `a soft ground support, at ${pct(share)} of what it can hold. ` : `${pct(share)} of its limit. `) +
  `The ${the} ${the === 'trucks' ? 'are' : 'is'} drawn there.`;

/** What no part of Force Analysis says any more (AC-M33-01 to 05). */
export const OLD_WORDS: readonly RegExp[] = [
  /Load case/i,
  /Self-weight/i,
  /Vehicle at position/i,
  /Worst case/i,
  /\bScaled\b/,
  /of capacity/i,
  /its capacity/i,
  /pull-out/i,
  /Free body diagram:/i,
  /Applied load/i,
  /Support reaction/i,
  /Soil anchor/i,
  /overloaded/i,
  /, (compression|tension|slack)\)/,
  /positions\)/,
  /0\.1 m steps/,
  /own worst position/i,
  /most severe/i,
];

/** A soft ground support's label (decision 1). */
export const softLabel = (force: number, capacity: number) => `Soft ground: ${force.toFixed(1)} kN of ${capacity.toFixed(1)} kN (${Math.round((force / capacity) * 100)}%)`;
