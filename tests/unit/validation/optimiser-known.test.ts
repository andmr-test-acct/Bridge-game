// M18a2: considerStart keeps a passing start only if it is cheaper than the best so far (it used to take the last passing one).
import { describe, expect, it, vi } from 'vitest';
import type { Design } from '../../../src/core/design';
import { PACKS } from '../../../src/levels/packs';
import { optimiseLevel } from '../../../src/validation/optimiser';
import { costOf, knownDesigns } from '../../acceptance/m18/support/m18-stone';
import { stoneArch } from '../../acceptance/m18/support/m18-stone';

vi.setConfig({ testTimeout: 120_000 });

describe('the optimiser and known designs', () => {
  it('two passing known designs, the cheaper first: the best stays the cheaper (and the reverse order gives the same)', () => {
    const level = stoneArch();
    expect(PACKS.find((p) => p.id === 'world')!.levels).toContain(level);
    const byCost = knownDesigns(level).sort((a, b) => a.cost - b.cost);
    const cheap = byCost[0];
    const dear = byCost[3];
    expect(dear.cost, 'fixture check: the second is dearer').toBeGreaterThan(cheap.cost);
    for (const known of [[cheap.design, dear.design], [dear.design, cheap.design]] as Design[][]) {
      const r = optimiseLevel(level, { steps: 1, start: 'reference', known });
      expect(r.best).not.toBeNull();
      expect(r.best!.cost, 'never worse than the cheapest known design').toBeLessThanOrEqual(cheap.cost);
      expect(r.best!.cost).toBe(costOf(level, r.best!.design));
    }
  });
});
