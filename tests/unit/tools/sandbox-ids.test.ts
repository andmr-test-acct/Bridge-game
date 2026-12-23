// The sandbox team's milestones use an S prefix (S1 has criteria named AC-S1-nn and tests in tests/acceptance/s01). The examples below use S9, so the trace never
// counts a real sandbox criterion as covered by this file, beside the main M milestones
// (docs/sandbox/decisions.md, 2026-12-23). The gate, the trace and the failure summary treat both alike.
import { describe, expect, it } from 'vitest';
import { milestoneDir, parseBuilt, parseMilestones, selectIds, selectMilestones, sortMilestoneIds } from '../../../tools/lib/gate';
import { findReferencedIds, parseCriteria, traceReport } from '../../../tools/lib/trace';
import { failedMilestones } from '../../../tools/lib/failures';

describe('sandbox milestone IDs (S<number>)', () => {
  it('are valid milestone IDs; other prefixes still are not', () => {
    expect(parseMilestones({ milestones: { M2: 'done', S1: 'planned' } })).toEqual({ M2: 'done', S1: 'planned' });
    expect(() => parseMilestones({ milestones: { MS1: 'done' } })).toThrow(/MS1/);
    expect(() => parseMilestones({ milestones: { SB1: 'done' } })).toThrow(/SB1/);
  });

  it('have their own test folder, never shared with an M milestone of the same number', () => {
    expect(milestoneDir('S1')).toBe('s01');
    expect(milestoneDir('M1')).toBe('m01');
    expect(milestoneDir('S12')).toBe('s12');
  });

  it('sort after every M milestone, each prefix by number', () => {
    expect(sortMilestoneIds(['S2', 'M20', 'S1', 'M3'])).toEqual(['M3', 'M20', 'S1', 'S2']);
    expect(selectMilestones(['M2', 'S1', 'M3'], 'S1,M2')).toEqual(['M2', 'S1']);
  });

  it('take built lists and --ids of their own criteria only', () => {
    const statuses = parseMilestones({ milestones: { M1: 'in-progress', S9: 'in-progress' } });
    expect(parseBuilt({ built: { S9: ['AC-S9-01'] } }, statuses)).toEqual({ S9: ['AC-S9-01'] });
    expect(() => parseBuilt({ built: { S9: ['AC-M1-01'] } }, statuses)).toThrow(/AC-M1-01/);
    expect(() => parseBuilt({ built: { M1: ['AC-S9-01'] } }, statuses)).toThrow(/AC-S9-01/);
    const picked = selectIds('AC-S9-02,AC-M1-03', statuses, { S9: ['AC-S9-01'] });
    expect(picked.byMilestone).toEqual({ M1: ['AC-M1-03'] });
    expect(picked.skipped).toEqual([{ id: 'AC-S9-02', reason: "S9 is in progress and AC-S9-02 isn't on its built list" }]);
  });

  it('are traced like M criteria', () => {
    const md = '- **AC-S9-01** `[Logic]` Saves.\n- **AC-S9-02** `[Manual]` Looks right.\n- **AC-M2-01** `[Logic]` Old.';
    const criteria = parseCriteria(md, 'S9-example.md');
    expect(criteria.map((c) => [c.id, c.milestone])).toEqual([['AC-S9-01', 'S9'], ['AC-S9-02', 'S9'], ['AC-M2-01', 'M2']]);
    expect(findReferencedIds("it('AC-S9-01: saves', …); // AC-M2-01")).toEqual(new Set(['AC-S9-01', 'AC-M2-01']));
    const { rows, missing } = traceReport(criteria, new Set(['AC-M2-01']), { M2: 'done', S9: 'in-progress' });
    expect(rows.map((r) => r.milestone)).toEqual(['M2', 'S9']);
    expect(missing.map((c) => c.id)).toEqual(['AC-S9-01']);
  });

  it('appear in the CI failure summary', () => {
    expect(failedMilestones('M7: passed\nS1: failed (blocking)\nM9: failed (non-blocking)')).toEqual(['S1: failed (blocking)', 'M9: failed (non-blocking)']);
  });
});
