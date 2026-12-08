// Uses made-up milestones (M97, M99) only: any real criterion ID written here
// would count as "covered" by the real traceability check.
import { describe, expect, it } from 'vitest';
import { findReferencedIds, parseCriteria, traceReport } from '../../../tools/lib/trace';

const DOC = `
# M97: Example
- **AC-M97-01** \`[Logic]\` (§5). A list-form criterion.
- **AC-M97-02** \`[Manual]\` (§5). Manual one.
| **AC-M97-03** \`[Browser]\` | table form |
Mentioning AC-M97-04 without bold or a level is not a criterion.
`;

describe('parseCriteria', () => {
  it('finds list- and table-form criteria with their level', () => {
    expect(parseCriteria(DOC, 'M97.md')).toEqual([
      { id: 'AC-M97-01', milestone: 'M97', level: 'Logic', file: 'M97.md' },
      { id: 'AC-M97-02', milestone: 'M97', level: 'Manual', file: 'M97.md' },
      { id: 'AC-M97-03', milestone: 'M97', level: 'Browser', file: 'M97.md' },
    ]);
  });
});

describe('findReferencedIds', () => {
  it('collects every criterion ID in source text', () => {
    const src = "it('AC-M97-01: x', ...); test(`AC-M97-03 thing`); // AC-M99-12";
    expect([...findReferencedIds(src)].sort()).toEqual(['AC-M97-01', 'AC-M97-03', 'AC-M99-12']);
  });

  it('reads a two-digit milestone number whole, not as a shorter one', () => {
    expect([...findReferencedIds('see AC-M99-01 here')]).toEqual(['AC-M99-01']);
  });
});

describe('traceReport', () => {
  const criteria = parseCriteria(DOC, 'M97.md');

  it('lists uncovered non-manual criteria for active milestones', () => {
    const r = traceReport(criteria, new Set(['AC-M97-01']), { M97: 'in-progress' });
    expect(r.missing.map((c) => c.id)).toEqual(['AC-M97-03']);
    expect(r.rows).toEqual([
      { milestone: 'M97', status: 'in-progress', automated: 2, manual: 1, covered: 1, missing: ['AC-M97-03'] },
    ]);
  });

  it('ignores planned milestones and milestones missing from the status file', () => {
    expect(traceReport(criteria, new Set(), { M97: 'planned' }).missing).toEqual([]);
    expect(traceReport(criteria, new Set(), {}).missing).toEqual([]);
  });

  it('with a built list, fails only for a built criterion without a test; the rest warn (in-progress)', () => {
    const built = { M97: ['AC-M97-01'] };
    const failing = traceReport(criteria, new Set(), { M97: 'in-progress' }, built);
    expect(failing.missing.map((c) => c.id)).toEqual(['AC-M97-01']);
    expect(failing.warnings.map((c) => c.id)).toEqual(['AC-M97-03']);
    const passing = traceReport(criteria, new Set(['AC-M97-01']), { M97: 'in-progress' }, built);
    expect(passing.missing).toEqual([]);
    expect(passing.warnings.map((c) => c.id)).toEqual(['AC-M97-03']);
  });

  it('a done milestone, or an in-progress one with no built list, keeps the strict rule', () => {
    expect(traceReport(criteria, new Set(), { M97: 'done' }, { M97: ['AC-M97-01'] }).missing.map((c) => c.id)).toEqual(['AC-M97-01', 'AC-M97-03']);
    const open = traceReport(criteria, new Set(), { M97: 'in-progress' }, {});
    expect(open.missing.map((c) => c.id)).toEqual(['AC-M97-01', 'AC-M97-03']);
    expect(open.warnings).toEqual([]);
  });
});
