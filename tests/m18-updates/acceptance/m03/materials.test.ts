// Revised 2026-12-18 for M18a2 (AC-M3-08): the table has a fifth material, stone, tested in tests/acceptance/m18/stone-material.test.ts; this file checks the four main ones. Changed lines end with "M18a2 revision". Needs MAIN_MATERIAL_IDS in src/core/materials.ts.
// M3 acceptance: the material table (docs/acceptance/M03-builder.md, REQUIREMENTS §6).
//
// Contract: src/core/materials.ts exports
//   MATERIAL_IDS: readonly ['road', 'wood', 'steel', 'cable', 'masonry'] (M18a2); MAIN_MATERIAL_IDS: the first four // M18a2 revision
//   MATERIALS: Record<MaterialId, Material>, where Material = {
//     id, name, tensionCapacity (kN), compressionCapacity (kN), bucklingStiffness (EI, kN·m²),
//     massPerMetre (kg/m), costPerMetre ($/m), maxLength (m), colour ('#rrggbb'), deck (boolean) }
import { describe, expect, it } from 'vitest';
import { MAIN_MATERIAL_IDS, MATERIAL_IDS, MATERIALS } from '../../../../src/core/materials'; // M18a2 revision

const positive = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0;

describe('AC-M3-08: material table', () => {
  it('AC-M3-08: has road, wood, steel and cable', () => {
    expect([...MAIN_MATERIAL_IDS].sort()).toEqual(['cable', 'road', 'steel', 'wood']); // M18a2 revision
    expect([...MATERIAL_IDS]).toEqual(expect.arrayContaining([...MAIN_MATERIAL_IDS])); // M18a2 revision: the table also holds stone, which has its own test (AC-M18-09)
    expect(Object.keys(MATERIALS)).toEqual(expect.arrayContaining([...MAIN_MATERIAL_IDS])); // M18a2 revision
  });

  it.each(['road', 'wood', 'steel', 'cable'] as const)('AC-M3-08: %s passes the material schema', (id) => {
    const m = MATERIALS[id];
    expect(m.id).toBe(id);
    expect(typeof m.name).toBe('string');
    expect(positive(m.tensionCapacity), 'tensionCapacity > 0').toBe(true);
    if (id === 'cable') {
      expect(m.compressionCapacity, 'cables carry no compression').toBe(0);
      expect(m.bucklingStiffness).toBeGreaterThanOrEqual(0);
    } else {
      expect(positive(m.compressionCapacity), 'compressionCapacity > 0').toBe(true);
      expect(positive(m.bucklingStiffness), 'bucklingStiffness (EI) > 0').toBe(true);
    }
    expect(positive(m.massPerMetre), 'massPerMetre > 0').toBe(true);
    expect(positive(m.costPerMetre), 'costPerMetre > 0').toBe(true);
    expect(positive(m.maxLength), 'maxLength > 0').toBe(true);
    expect(m.colour).toMatch(/^#[0-9a-f]{6}$/i);
    expect(m.deck).toBe(id === 'road');
  });

  it('AC-M3-08: maximum lengths match REQUIREMENTS §6', () => {
    expect(MATERIALS.road.maxLength).toBe(2);
    expect(MATERIALS.wood.maxLength).toBe(2);
    expect(MATERIALS.steel.maxLength).toBe(4);
    expect(MATERIALS.cable.maxLength).toBe(10);
  });
});
