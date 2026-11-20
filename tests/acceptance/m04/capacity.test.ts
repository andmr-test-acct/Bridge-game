// M4 acceptance: member capacities and buckling (docs/acceptance/M04-force-analysis.md).
//
// Contract: src/physics/static/capacity.ts exports
//   tensionCapacity(material: Material): number                    (kN)
//   eulerLoad(material: Material, length: number): number           π²·EI / L²  (kN)
//   compressionCapacity(material: Material, length: number): number min(crushing, Euler); 0 for cable
import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { compressionCapacity, eulerLoad, tensionCapacity } from '../../../src/physics/static/capacity';

describe('AC-M4-05: compression capacity = min(crushing, buckling)', () => {
  it('AC-M4-05: short members are limited by crushing', () => {
    for (const id of ['road', 'wood', 'steel'] as const) {
      const m = MATERIALS[id];
      expect(compressionCapacity(m, 0.5)).toBe(m.compressionCapacity);
    }
  });

  it('AC-M4-05: Euler load is π²EI/L²', () => {
    const m = MATERIALS.wood;
    expect(eulerLoad(m, 5)).toBeCloseTo((Math.PI ** 2 * m.bucklingStiffness) / 25, 12);
  });

  it('AC-M4-05: when buckling governs, doubling the length quarters the capacity', () => {
    for (const id of ['road', 'wood', 'steel'] as const) {
      const m = MATERIALS[id];
      // Find a length where Euler governs, then double it.
      let L = 1;
      while (eulerLoad(m, L) >= m.compressionCapacity) L *= 1.5;
      const c1 = compressionCapacity(m, L);
      const c2 = compressionCapacity(m, 2 * L);
      expect(c1).toBeCloseTo(eulerLoad(m, L), 12);
      expect(Math.abs(c2 - c1 / 4)).toBeLessThanOrEqual(1e-9 * c1);
    }
  });

  it('AC-M4-05: tension capacity does not depend on length; cables have no compression capacity', () => {
    for (const id of ['road', 'wood', 'steel', 'cable'] as const) {
      expect(tensionCapacity(MATERIALS[id])).toBe(MATERIALS[id].tensionCapacity);
    }
    expect(compressionCapacity(MATERIALS.cable, 0.1)).toBe(0);
    expect(compressionCapacity(MATERIALS.cable, 10)).toBe(0);
  });
});
