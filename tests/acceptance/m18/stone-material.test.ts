// M18a2 acceptance: stone as a material (AC-M18-09). Logic only; needs no pack code (it uses main levels for "refused").
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a2) and AC-M18-09), src/core/materials.ts:
//   MATERIAL_IDS = ['road', 'wood', 'steel', 'cable', 'masonry'] (appended); MAIN_MATERIAL_IDS = ['road', 'wood', 'steel', 'cable'];
//   MATERIALS.masonry = { id: 'masonry', name: 'Stone', tensionCapacity: 20 (a target, ±5 kN), compressionCapacity: 200,
//     bucklingStiffness: 80, axialStiffness: 300_000, massPerMetre: 150, costPerMetre: 70, maxLength: 2, colour: '#aca69c', deck: false }. // M18a2 revision
//   Capacities come from src/physics/static/capacity.ts as for every material. A design with a masonry member parses; the
//   editor refuses one on a level that doesn't list it with its existing message "Stone is locked on this level".
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../src/core/level';
import { isMaterialId, MAIN_MATERIAL_IDS, MATERIAL_IDS, MATERIALS } from '../../../src/core/materials';
import { LEVELS } from '../../../src/levels';
import { compressionCapacity, tensionCapacity } from '../../../src/physics/static/capacity';
import { byId } from '../../support/level-ids';

const stone = () => MATERIALS.masonry;

describe('AC-M18-09: stone in the material table', () => {
  it('AC-M18-09: MATERIAL_IDS gains masonry (appended); MAIN_MATERIAL_IDS stays the four; isMaterialId knows it', () => {
    expect([...MATERIAL_IDS]).toEqual(['road', 'wood', 'steel', 'cable', 'masonry']);
    expect([...MAIN_MATERIAL_IDS]).toEqual(['road', 'wood', 'steel', 'cable']);
    expect(isMaterialId('masonry')).toBe(true);
    expect(isMaterialId('stone'), 'the ID is masonry; Stone is its name').toBe(false);
    expect(Object.keys(MATERIALS).sort()).toEqual([...MATERIAL_IDS].sort());
  });

  it('AC-M18-09: MATERIALS.masonry holds the entry in Conventions (name "Stone"; a pull strength of 20 kN, ±5)', () => {
    const { tensionCapacity: pull, ...rest } = stone();
    expect(rest).toEqual({ id: 'masonry', name: 'Stone', compressionCapacity: 200, bucklingStiffness: 80, axialStiffness: 300_000, massPerMetre: 150, costPerMetre: 70, maxLength: 2, colour: '#aca69c', deck: false }); // M18a2 revision (Direction B: the light tint)
    expect(pull, 'tensionCapacity is a target of 20 kN, ±5').toBeGreaterThanOrEqual(15);
    expect(pull).toBeLessThanOrEqual(25);
    expect(stone().name).toBe('Stone');
  });

  it('AC-M18-09: capacities: the pull is the entry’s value; compression is min(200, π²·80/len²): 200 kN at 1 m, 197.4 kN at 2 m', () => {
    expect(tensionCapacity(stone())).toBe(stone().tensionCapacity);
    expect(compressionCapacity(stone(), 1)).toBeCloseTo(200, 6);
    expect(compressionCapacity(stone(), 2)).toBeCloseTo(197.4, 1);
    expect(compressionCapacity(stone(), 2)).toBeCloseTo((Math.PI ** 2 * 80) / 4, 6);
    expect(compressionCapacity(stone(), 1.9), 'crushing governs up to about 1.99 m').toBeCloseTo(200, 6);
    expect(compressionCapacity(stone(), 1.99)).toBeLessThan(200);
    expect(compressionCapacity(stone(), 1.98)).toBeCloseTo(200, 6);
  });

  it('AC-M18-09: stone pulls clearly less than wood (60 kN) and the road (120 kN): at most 60 and at least 15, and dearer than wood', () => {
    const t = tensionCapacity(stone());
    expect(t).toBeLessThan(60);
    expect(t).toBeGreaterThanOrEqual(15);
    expect(t).toBeLessThan(tensionCapacity(MATERIALS.road));
    expect(MATERIALS.wood.tensionCapacity, 'fixture check: wood is 60').toBe(60);
    expect(stone().costPerMetre, 'above wood’s $50/m').toBeGreaterThan(MATERIALS.wood.costPerMetre);
  });

  it('AC-M18-09: a design with a masonry member parses; a level that doesn’t list stone refuses it with the editor’s message "Stone is locked on this level"', () => {
    const level = byId(LEVELS, 'first-crossing') as LevelSpec;
    expect(level.materials, 'fixture check: First crossing doesn’t list stone').not.toContain('masonry');
    const design = JSON.stringify({ schemaVersion: 1, joints: [{ id: 'J1', x: 1.5, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'masonry' }] });
    const anchorIds = level.anchors.map((a) => a.id);
    const parsed = parseDesign(design, { anchorIds });
    expect(parsed.members[0].material).toBe('masonry');
    const editor = new Editor(level);
    const refused = editor.validateMember({ x: 0, y: 0 }, { x: 1, y: 0 }, 'masonry');
    expect(refused.ok).toBe(false);
    expect(refused.reason).toBe('Stone is locked on this level');
    // The same call with a material the level lists says nothing about locking (the refusal is about the material).
    expect(editor.validateMember({ x: 0, y: 0 }, { x: 1, y: 0 }, 'wood').reason ?? '').not.toMatch(/locked/);
  });

  it('AC-M18-09: the main levels and the sandbox are unchanged: none lists stone; the sandbox has the four materials', () => {
    for (const l of LEVELS) expect(l.materials, l.id).not.toContain('masonry');
    expect([...DEFAULT_LEVEL.materials].sort()).toEqual([...MAIN_MATERIAL_IDS].sort());
    expect(DEFAULT_LEVEL.materials).not.toContain('masonry');
  });
});
