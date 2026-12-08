// M14e1 acceptance, the hint button's labels (AC-M14-35's [Logic] part). docs/acceptance/M14-visual-polish.md, "Conventions (M14e)".
//
// Contract (src/learning/hints.ts): hintButtonLabel(revealed, hidden = false) and hintButtonTitle(revealed, hidden = false).
// With one argument both behave as before (tests/unit/learning/hints.test.ts); "Show hints" is for revealed === 4 and hidden.
import { describe, expect, it } from 'vitest';
import { hintButtonLabel, hintButtonTitle } from '../../../src/learning/hints';

describe('AC-M14-35: a way back to hidden hints (labels)', () => {
  it('AC-M14-35: with all four revealed and the hints hidden, the button reads "Show hints", titled "Show your hints again"', () => {
    expect(hintButtonLabel(4, true)).toBe('Show hints');
    expect(hintButtonTitle(4, true)).toBe('Show your hints again');
  });

  it('AC-M14-35: with one argument, or hidden false, the labels are as today for 0 to 4 revealed', () => {
    const today = ['Hint (4 left)', 'Hint (3 left)', 'Hint (2 left)', 'Hint (1 left)', 'No more hints'];
    expect([0, 1, 2, 3, 4].map((n) => hintButtonLabel(n))).toEqual(today);
    expect([0, 1, 2, 3, 4].map((n) => hintButtonLabel(n, false))).toEqual(today);
    expect(hintButtonTitle(0, false)).toBe('Next: Getting started');
    expect(hintButtonTitle(3)).toBe('Next: The full solution');
    expect(hintButtonTitle(4, false)).toBe('All four hints are revealed');
    expect(hintButtonTitle(4)).toBe('All four hints are revealed');
  });

  it('AC-M14-35: with fewer than four revealed, hidden makes no difference', () => {
    for (const n of [0, 1, 2, 3]) {
      expect(hintButtonLabel(n, true), `label at ${n}`).toBe(hintButtonLabel(n));
      expect(hintButtonTitle(n, true), `title at ${n}`).toBe(hintButtonTitle(n));
    }
  });
});
