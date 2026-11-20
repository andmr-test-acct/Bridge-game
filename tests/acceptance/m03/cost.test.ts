// M3 acceptance: design cost (docs/acceptance/M03-builder.md).
//
// Contract: src/core/design.ts exports
//   parseDesign(json: string, opts: { anchorIds: string[] }): Design
//   designCost(design: Design, anchors: { id, x, y }[], materials = MATERIALS): number  (whole $)
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { designCost, parseDesign } from '../../../src/core/design';
import { MATERIALS } from '../../../src/core/materials';
import { REPO_ROOT } from '../../support/repo';

const fixtureLevel = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m3-builder.json'), 'utf8'));
const anchors = fixtureLevel.anchors as { id: string; x: number; y: number }[];
const design = parseDesign(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs/m3-cost.json'), 'utf8'), {
  anchorIds: anchors.map((a) => a.id),
});

// Fixture by hand:
//   road: A1(0,-2)→J1(2,-2) = 2 m, J1→J2(4,-2) = 2 m           → 4 m of road
//   wood: A1(0,-2)→J3(1,-1) = √2 m, J3→J1(2,-2) = √2 m          → 2√2 = 2.828427 m of wood
describe('AC-M3-10: design cost', () => {
  it('AC-M3-10: matches a hand calculation with known prices ($10/m road, $3/m wood → $48)', () => {
    const prices = {
      ...MATERIALS,
      road: { ...MATERIALS.road, costPerMetre: 10 },
      wood: { ...MATERIALS.wood, costPerMetre: 3 },
    };
    // 4 × 10 + 2.828427 × 3 = 40 + 8.485 = 48.485 → $48
    expect(designCost(design, anchors, prices)).toBe(48);
  });

  it('AC-M3-10: uses the real material prices', () => {
    const expected = Math.round(4 * MATERIALS.road.costPerMetre + 2 * Math.SQRT2 * MATERIALS.wood.costPerMetre);
    expect(designCost(design, anchors)).toBe(expected);
  });

  it('AC-M3-10: rounds to the nearest dollar (x.5 rounds up)', () => {
    const prices = { ...MATERIALS, road: { ...MATERIALS.road, costPerMetre: 1.125 }, wood: { ...MATERIALS.wood, costPerMetre: 0 } };
    // 4 × 1.125 = 4.5 → $5
    expect(designCost(design, anchors, prices)).toBe(5);
  });

  it('AC-M3-10: an empty design costs $0', () => {
    expect(designCost({ schemaVersion: 1, joints: [], members: [] }, anchors)).toBe(0);
  });
});
