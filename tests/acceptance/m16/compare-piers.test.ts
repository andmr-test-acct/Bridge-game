// M16b acceptance, AC-M16-13: the compare line says how the piers differ.
//
// Contract (docs/acceptance/M16-pier-placement.md, AC-M16-13; src/learning/compare.ts materialComparison(level, mine, solution).line):
//   On a level with more than one slot, the pier clause comes between the materials sentence and the cost sentence, as AC-M13-18's does:
//     different numbers of piers:  "The solution uses 2 piers; you use 1."  ("no pier", "1 pier", "N piers" on either side)
//     one each, different slots:   "The solution's pier is in shallower water (1.5 m, not 4 m)." / "...in deeper water (4 m, not 1.5 m)."
//                                  same depth: "The solution's pier is in the same depth of water (1.5 m), in another place."
//     two or more each, not the same set: "The solution's piers are in 1 m and 1 m of water; yours are in 1 m and 2.5 m." (in order of x)
//     the same set: no clause.
//   Depths are the slots' `water`, as plain decimals ("4", "1.5"). Levels with one slot keep AC-M13-18's two sentences (frozen copy, m13/analysis.spec.ts).
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { emptyDesign } from '../../../src/core/design';
import { materialComparison } from '../../../src/learning/compare';
import { referenceOf } from '../../../src/learning/solution';
import type { LevelSpec } from '../../../src/core/level';
import { frozenLevel } from '../../support/m16-frozen';
import { river } from './support/m16b';

const on = (...piers: string[]): Design => ({ ...emptyDesign(), ...(piers.length ? { piers } : {}) });
const line = (level: LevelSpec, mine: Design, solution: Design) => materialComparison(level, mine, solution).line;
const COST = / Your design costs (\$[\d,]+ (more|less)|the same as the solution)\.$/;

describe('AC-M16-13: the pier clause, on levels with several slots', () => {
  it('AC-M16-13: Heavy river’s reference against a design on P3 only: "The solution uses 2 piers; you use 1."', () => {
    const level = river('heavy-river');
    const ref = referenceOf(level)!;
    expect(ref.piers, 'fixture check: the reference buys P2 and P5').toEqual(['P2', 'P5']);
    const l = line(level, on('P3'), ref);
    // The criterion quotes "The solution uses 2 piers; you use 1." but also says "1 pier" is the form on either side ("you use 1 pier."):
    // both are accepted here (question 3 in the report); the counts test below holds the "1 pier" form.
    expect(l).toMatch(/ The solution uses 2 piers; you use 1( pier)?\. Your design costs /);
    expect(l, 'the clause comes before the cost sentence, which ends the line').toMatch(COST);
    expect(l).not.toMatch(/buys the pier|bought the pier/);
  });

  it('AC-M16-13: River crossing’s reference against a design on P1 only: "The solution’s pier is in shallower water (1.5 m, not 4 m)."', () => {
    const level = river('river-crossing');
    const ref = referenceOf(level)!;
    expect(ref.piers, 'fixture check: the reference buys P2').toEqual(['P2']);
    const l = line(level, on('P1'), ref);
    expect(l).toContain(" The solution's pier is in shallower water (1.5 m, not 4 m). Your design costs ");
    expect(l).toMatch(COST);
  });

  it('AC-M16-13: the counts: "no pier", "1 pier", "N piers" on either side', () => {
    const level = river('river-crossing');
    const cases: [Design, Design, string][] = [
      [on(), on('P2'), 'The solution uses 1 pier; you use no pier.'],
      [on('P2'), on(), 'The solution uses no pier; you use 1 pier.'],
      [on('P2'), on('P1', 'P3'), 'The solution uses 2 piers; you use 1 pier.'],
      [on('P1', 'P2', 'P3'), on('P2'), 'The solution uses 1 pier; you use 3 piers.'],
    ];
    for (const [mine, solution, clause] of cases) expect(line(level, mine, solution), clause).toContain(` ${clause} Your design costs `);
    const heavy = river('heavy-river');
    expect(line(heavy, on('P2', 'P5'), on('P3')), 'one pier against two on Heavy river').toContain(' The solution uses 1 pier; you use 2 piers. Your design costs ');
  });

  it('AC-M16-13: one pier each, in different slots: shallower, deeper, and the same depth in another place', () => {
    const level = river('river-crossing');
    expect(line(level, on('P1'), on('P2'))).toContain(" The solution's pier is in shallower water (1.5 m, not 4 m). ");
    expect(line(level, on('P2'), on('P1'))).toContain(" The solution's pier is in deeper water (4 m, not 1.5 m). ");
    expect(line(level, on('P3'), on('P2'))).toContain(" The solution's pier is in the same depth of water (1.5 m), in another place. ");
    const heavy = river('heavy-river');
    expect(line(heavy, on('P3'), on('P2')), 'Heavy river: P2 is 1 m, P3 is 2.5 m').toContain(" The solution's pier is in shallower water (1 m, not 2.5 m). ");
    expect(line(heavy, on('P3'), on('P4')), 'P3 and P4 are both 2.5 m').toContain(" The solution's pier is in the same depth of water (2.5 m), in another place. ");
  });

  it('AC-M16-13: two or more each, not the same set: both lists of depths, in order of x', () => {
    const heavy = river('heavy-river');
    const l = line(heavy, on('P2', 'P3'), on('P2', 'P5'));
    expect(l).toContain(" The solution's piers are in 1 m and 1 m of water; yours are in 1 m and 2.5 m. Your design costs ");
    // In order of x, not of the order you bought them or the slots are listed: P3 (x = 8) comes before P1 (x = 10).
    expect(line(heavy, on('P1', 'P3'), on('P5', 'P2'))).toContain(" The solution's piers are in 1 m and 1 m of water; yours are in 2.5 m and 4 m. ");
    expect(line(heavy, on('P2', 'P3', 'P5'), on('P2', 'P5'))).toContain(' The solution uses 2 piers; you use 3 piers. ');
  });

  it('AC-M16-13: the same set, in any order: no pier clause at all, the two sentences of AC-M13-18 as before', () => {
    const heavy = river('heavy-river');
    for (const [mine, solution] of [
      [on('P2', 'P5'), on('P5', 'P2')],
      [on(), on()],
    ] as const) {
      const l = line(heavy, mine, solution);
      expect(l).not.toMatch(/pier|water/i);
      expect(l, 'ends with the cost sentence').toMatch(COST);
    }
    const level = river('river-crossing');
    expect(line(level, on('P2'), on('P2'))).not.toMatch(/pier/i);
  });

  it('AC-M16-13: the clause names depths from the level’s slots, so a custom level with its own costs and no riverbed keeps the old two sentences', () => {
    // Levels with one slot keep AC-M13-18's wording (the frozen River crossing: one slot, no riverbed).
    const frozen = frozenLevel('river-crossing');
    expect(frozen.pierSlots?.length, 'fixture check: one slot').toBe(1);
    expect(line(frozen, on(), on('P1'))).toContain(" The solution buys the pier; you haven't. Your design costs ");
    expect(line(frozen, on('P1'), on())).toContain(" You've bought the pier; the solution doesn't. Your design costs ");
  });
});
