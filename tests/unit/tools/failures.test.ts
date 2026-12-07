import { describe, expect, it } from 'vitest';
import { failedMilestones, failingTests, failureReport } from '../../../tools/lib/failures';

const LOG = [
  '  ✓   2 [acceptance] › tests/acceptance/m07/opening.spec.ts:35:1 › AC-M7-09: passes (2.8s)',
  ' FAIL  tests/acceptance/m07/performance.test.ts > AC-M7-14: seeking is quick > AC-M7-14: seek under 0.5 s',
  '  1) [acceptance] › tests/acceptance/m13/cards.spec.ts:56:1 › AC-M13-21: text can be selected ',
  '\u001b[31m  2) [acceptance] › tests/acceptance/m13/cards.spec.ts:65:1 › AC-M13-21: hints can be selected\u001b[39m',
  '    Retry #1 ──',
  '  1) [acceptance] › tests/acceptance/m13/cards.spec.ts:56:1 › AC-M13-21: text can be selected ',
  'Acceptance summary:',
  '  M7: failed (blocking)',
  '  M8: passed',
  '  M13: failed (non-blocking)',
].join('\n');

describe('failingTests', () => {
  it('names each failing Playwright and Vitest test once, in order, without colour codes', () => {
    expect(failingTests(LOG)).toEqual([
      'tests/acceptance/m07/performance.test.ts > AC-M7-14: seeking is quick > AC-M7-14: seek under 0.5 s',
      'tests/acceptance/m13/cards.spec.ts › AC-M13-21: text can be selected',
      'tests/acceptance/m13/cards.spec.ts › AC-M13-21: hints can be selected',
    ]);
  });
});

describe('failedMilestones / failureReport', () => {
  it('lists the milestones that failed', () => {
    expect(failedMilestones(LOG)).toEqual(['M7: failed (blocking)', 'M13: failed (non-blocking)']);
  });
  it('makes a Markdown list, or says none were found', () => {
    expect(failureReport(LOG)).toMatch(/^### Failing tests \(3\)\n\n- \*\*M7: failed \(blocking\)\*\*/);
    expect(failureReport('all fine')).toMatch(/None found/);
  });
});
