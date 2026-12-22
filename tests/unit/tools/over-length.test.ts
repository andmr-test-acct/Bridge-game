import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { overLengthMembers } from '../../../tools/lib/over-length';

const level: Pick<LevelSpec, 'anchors' | 'pierSlots'> = {
  anchors: [{ id: 'A', x: 0, y: 0, type: 'rock' }],
  pierSlots: [{ id: 'P', x: 5, y: 0, bottomY: -2, cost: 1000 }],
};

function woodDesign(length: number): Design {
  return {
    schemaVersion: 1,
    joints: [{ id: 'J', x: length, y: 0 }],
    members: [{ id: 'wood', a: 'A', b: 'J', material: 'wood' }],
  };
}

describe('overLengthMembers', () => {
  it.each([1.5, 2, 2 + 5e-10])('accepts a wood member of length %s m', (length) => {
    expect(overLengthMembers(level, woodDesign(length))).toEqual([]);
  });

  it('reports the unrounded length just outside the tolerance', () => {
    const length = 2 + 2e-9;
    expect(overLengthMembers(level, woodDesign(length))).toEqual([
      { id: 'wood', material: 'wood', length, maxLength: 2 },
    ]);
  });

  it('uses each material limit and includes pier endpoints in design order', () => {
    const design: Design = {
      ...woodDesign(3),
      piers: ['P'],
      members: [
        { id: 'Z', a: 'A', b: 'P', material: 'steel' },
        { id: 'legal', a: 'A', b: 'J', material: 'steel' },
        { id: 'A2', a: 'A', b: 'J', material: 'wood' },
      ],
    };
    expect(overLengthMembers(level, design)).toEqual([
      { id: 'Z', material: 'steel', length: 5, maxLength: 4 },
      { id: 'A2', material: 'wood', length: 3, maxLength: 2 },
    ]);
  });
});
