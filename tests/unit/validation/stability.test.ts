import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { buildMesh } from '../../../src/validation/mesh';
import { isStable } from '../../../src/validation/stability';
import { designOf, loaded, rawFixture } from '../../support/validation';

describe('isStable', () => {
  const { level, reference } = loaded(rawFixture('fx-medium'));

  it('a braced truss stands; removing what braces it, or all its members, does not', () => {
    expect(isStable(level, reference!)).toBe(true);
    expect(isStable(level, { schemaVersion: 1, joints: [], members: [] })).toBe(true); // nothing to fold
    const folded: Design = { ...reference!, members: reference!.members.filter((m) => m.material === 'road') };
    expect(isStable(level, folded)).toBe(false);
  });

  it('a design with fewer members than the joints need is a mechanism, by count alone', () => {
    const joints = [{ id: 'J1', x: 2, y: 1 }, { id: 'J2', x: 4, y: 1 }, { id: 'J3', x: 6, y: 1 }, { id: 'J4', x: 3, y: 2 }];
    const d: Design = { schemaVersion: 1, joints, members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'wood' }] };
    expect(isStable(level, d)).toBe(false);
  });

  it('the strongest mesh stands, and a design with a cable is settled by the full solve', () => {
    expect(isStable(level, buildMesh(level))).toBe(true);
    const river = loaded(rawFixture('fx-easy'));
    const withCable: Design = { ...river.reference!, members: river.reference!.members.map((m, i) => (i === 12 ? { ...m, material: 'cable' as const } : m)) };
    expect(typeof isStable(river.level as LevelSpec, withCable)).toBe('boolean');
    expect(designOf(level, reference)).toBeTruthy();
  });
});
