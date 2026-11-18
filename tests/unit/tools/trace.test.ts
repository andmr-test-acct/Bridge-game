import { describe, expect, it } from 'vitest';
import { findReferencedIds, parseCriteria, traceReport } from '../../../tools/lib/trace';

const DOC = `
# M7: Example
- **AC-M7-01** \`[Logic]\` (§5). A list-form criterion.
- **AC-M7-02** \`[Manual]\` (§5). Manual one.
| **AC-M7-03** \`[Browser]\` | table form |
Mentioning AC-M7-04 without bold or a level is not a criterion.
`;

describe('parseCriteria', () => {
  it('finds list- and table-form criteria with their level', () => {
    expect(parseCriteria(DOC, 'M07.md')).toEqual([
      { id: 'AC-M7-01', milestone: 'M7', level: 'Logic', file: 'M07.md' },
      { id: 'AC-M7-02', milestone: 'M7', level: 'Manual', file: 'M07.md' },
      { id: 'AC-M7-03', milestone: 'M7', level: 'Browser', file: 'M07.md' },
    ]);
  });
});

describe('findReferencedIds', () => {
  it('collects every criterion ID in source text', () => {
    const src = "it('AC-M7-01: x', ...); test(`AC-M7-03 thing`); // AC-M10-12";
    expect([...findReferencedIds(src)].sort()).toEqual(['AC-M10-12', 'AC-M7-01', 'AC-M7-03']);
  });

  it('does not confuse AC-M1-01 with AC-M10-01', () => {
    expect([...findReferencedIds('AC-M10-01')]).toEqual(['AC-M10-01']);
  });
});

describe('traceReport', () => {
  const criteria = parseCriteria(DOC, 'M07.md');

  it('lists uncovered non-manual criteria for active milestones', () => {
    const r = traceReport(criteria, new Set(['AC-M7-01']), { M7: 'in-progress' });
    expect(r.missing.map((c) => c.id)).toEqual(['AC-M7-03']);
    expect(r.rows).toEqual([
      { milestone: 'M7', status: 'in-progress', automated: 2, manual: 1, covered: 1, missing: ['AC-M7-03'] },
    ]);
  });

  it('ignores planned milestones and milestones missing from the status file', () => {
    expect(traceReport(criteria, new Set(), { M7: 'planned' }).missing).toEqual([]);
    expect(traceReport(criteria, new Set(), {}).missing).toEqual([]);
  });
});
