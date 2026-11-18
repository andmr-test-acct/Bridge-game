// M3 acceptance: the material table (docs/acceptance/M03-builder.md, REQUIREMENTS §6).
//
// Contract: src/core/materials.ts exports
//   MATERIAL_IDS: readonly ['road', 'wood', 'steel', 'cable']
//   MATERIALS: Record<MaterialId, Material>, where Material = {
//     id, name, tensionCapacity (kN), compressionCapacity (kN), bucklingStiffness (EI, kN·m²),
//     massPerMetre (kg/m), costPerMetre ($/m), maxLength (m), colour ('#rrggbb'), deck (boolean) }
import { describe, expect, it } from 'vitest';
import { MATERIAL_IDS, MATERIALS } from '../../../src/core/materials';

const positive = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0;

describe('AC-M3-08: material table', () => {
  it('AC-M3-08: has road, wood, steel and cable', () => {
    expect([...MATERIAL_IDS].sort()).toEqual(['cable', 'road', 'steel', 'wood']);
    expect(Object.keys(MATERIALS).sort()).toEqual(['cable', 'road', 'steel', 'wood']);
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
