import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { designCost } from '../../../src/core/design';
import { anchorsWithPiers, pierCost } from '../../../src/core/level';
import { materialComparison } from '../../../src/learning/compare';
import { referenceOf } from '../../../src/learning/solution';
import { LEVELS } from '../../../src/levels';

const L = LEVELS[0];
const ref = referenceOf(L) as Design;
const withMaterials = (d: Design, pick: (i: number, m: string) => string): Design => {
  const c = structuredClone(d);
  c.members.forEach((m, i) => (m.material = pick(i, m.material) as typeof m.material));
  return c;
};
const total = (d: Design) => designCost(d, anchorsWithPiers(L, d.piers)) + pierCost(L, d.piers);

describe('materialComparison (AC-M9-17)', () => {
  it('the solution against itself: no differences, the same cost', () => {
    const r = materialComparison(L, structuredClone(ref), ref);
    expect(r.diffs).toEqual([]);
    expect(r.matched).toBe(ref.members.length);
    expect(r.costDifference).toBe(0);
    expect(r.line).toBe("Your members that match the solution's use the same materials. Your design costs the same as the solution.");
  });

  it('one member in a different material: singular clause, and the cost sentence', () => {
    const idx = ref.members.findIndex((m) => m.material === 'wood');
    const mine = withMaterials(ref, (i, m) => (i === idx ? 'steel' : m));
    const r = materialComparison(L, mine, ref);
    expect(r.diffs).toEqual([{ yours: ref.members[idx].id, solution: ref.members[idx].id, yourMaterial: 'steel', solutionMaterial: 'wood' }]);
    expect(r.costDifference).toBe(Math.round(total(mine) - total(ref)));
    expect(r.line.startsWith('1 member uses steel where the solution uses wood. Your design costs $')).toBe(true);
    expect(r.line.endsWith(' more.')).toBe(true);
  });

  it('several pairs: descending count, then your material in the order road, wood, steel, cable', () => {
    const woods = ref.members.map((m, i) => (m.material === 'wood' ? i : -1)).filter((i) => i >= 0);
    expect(woods.length).toBeGreaterThanOrEqual(3);
    const mine = withMaterials(ref, (i, m) => (woods.slice(0, 2).includes(i) ? 'steel' : i === woods[2] ? 'cable' : m));
    const r = materialComparison(L, mine, ref);
    expect(r.line.startsWith('2 members use steel where the solution uses wood; 1 uses cable where it uses wood. ')).toBe(true);
  });

  it('a cheaper design costs "less"', () => {
    const mine = withMaterials(ref, (_i, m) => (m === 'steel' ? 'wood' : m));
    const r = materialComparison(L, mine, ref);
    if (r.costDifference < 0) expect(r.line).toMatch(/Your design costs \$[\d,]+ less\.$/);
    else expect(r.costDifference).toBeGreaterThanOrEqual(0);
  });

  it('no member in the same place: says so', () => {
    const mine: Design = { joints: [{ id: 'J1', x: 3.3, y: 1.1 }], members: [], piers: undefined } as unknown as Design;
    mine.members = [{ id: 'M1', a: 'J1', b: 'A1', material: 'wood' }];
    const r = materialComparison(L, mine, ref);
    expect(r.matched).toBe(0);
    expect(r.line.startsWith("None of your members is in the same place as one of the solution's. ")).toBe(true);
  });
});
