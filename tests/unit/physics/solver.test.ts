import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { TrussSystem, solveTruss, staticDisplacements, type TrussModel } from '../../../src/physics/static/solver';

const bar: TrussModel = {
  nodes: [
    { id: 'A', x: 0, y: 0 },
    { id: 'B', x: 2, y: 0 },
  ],
  members: [{ id: 'm', a: 'A', b: 'B', material: 'steel' }],
  supports: [
    { node: 'A', x: true, y: true },
    { node: 'B', x: false, y: true },
  ],
  loads: [{ node: 'B', fx: 10, fy: 0 }],
};

describe('TrussSystem', () => {
  it('a single bar stretches by P·L/EA', () => {
    const sys = new TrussSystem(bar, MATERIALS, new Set(['m']));
    expect(sys.factor()).toBe(true);
    const u = sys.displacements(sys.loadVector(bar.loads));
    expect(sys.nodeDisplacement(u, 'B').x).toBeCloseTo((10 * 2) / MATERIALS.steel.axialStiffness, 15);
    expect(sys.nodeDisplacement(u, 'A')).toEqual({ x: 0, y: 0 });
  });

  it('orders nodes by position so the band stays narrow for a long truss', () => {
    const n = 50;
    const nodes = [];
    const members: TrussModel['members'] = [];
    for (let i = 0; i <= n; i++) nodes.push({ id: `N${i}`, x: i, y: 0 });
    for (let i = 0; i < n; i++) members.push({ id: `m${i}`, a: `N${i}`, b: `N${i + 1}`, material: 'steel' });
    // Shuffle the node list: ordering must not depend on input order.
    nodes.reverse();
    const sys = new TrussSystem({ nodes, members, supports: [{ node: 'N0', x: true, y: true }], loads: [] }, MATERIALS, new Set());
    expect(sys.bandwidth).toBeLessThanOrEqual(3);
  });
});

describe('solveTruss details', () => {
  it('reports zero-force members as tension with zero utilisation', () => {
    const r = solveTruss({ ...bar, loads: [] }, { selfWeight: false });
    expect(r.stable && r.members.m).toMatchObject({ force: 0, state: 'tension', utilisation: 0 });
  });

  it('applies loads at support nodes straight into the reactions', () => {
    const r = solveTruss({ ...bar, loads: [{ node: 'A', fx: 0, fy: -3 }] }, { selfWeight: false });
    if (!r.stable) throw new Error('unstable');
    expect(r.reactions.A.fy).toBeCloseTo(3, 12);
    expect(r.members.m.force).toBeCloseTo(0, 12);
  });

  it('throws on a member referencing an unknown node', () => {
    expect(() => solveTruss({ ...bar, members: [{ id: 'x', a: 'A', b: 'Z', material: 'wood' }] })).toThrow(/unknown node "Z"/);
  });

  it('a structure with no free nodes is trivially stable', () => {
    const r = solveTruss({ ...bar, supports: [{ node: 'A', x: true, y: true }, { node: 'B', x: true, y: true }] }, { selfWeight: true });
    expect(r.stable).toBe(true);
  });

  it('ignores support nodes with no members (an unused roller is not a mechanism)', () => {
    const r = solveTruss({ ...bar, nodes: [...bar.nodes, { id: 'U', x: 9, y: 0 }], supports: [...bar.supports, { node: 'U', x: false, y: true }] });
    expect(r.stable).toBe(true);
    if (r.stable) expect(r.reactions.U).toMatchObject({ fx: 0, fy: 0 });
  });

  it('still treats a joint held only by slack cables as free', () => {
    const r = solveTruss(
      {
        nodes: [
          { id: 'P', x: 0, y: 0 },
          { id: 'Q', x: 2, y: 0 },
          { id: 'J', x: 1, y: 1 },
        ],
        members: [
          { id: 'c1', a: 'P', b: 'J', material: 'cable' },
          { id: 'c2', a: 'J', b: 'Q', material: 'cable' },
        ],
        supports: [
          { node: 'P', x: true, y: true },
          { node: 'Q', x: true, y: true },
        ],
        loads: [{ node: 'J', fx: 0, fy: -10 }], // J sits above P and Q: pushing it down would compress both cables
      },
      { selfWeight: false },
    );
    expect(r.stable).toBe(false);
    if (!r.stable) expect(r.freeNodes).toEqual(['J']);
  });

  it('re-activates a slack cable that the re-solve stretches', () => {
    // Two cables hanging a weight: both are in tension; nothing should go slack.
    const r = solveTruss(
      {
        nodes: [
          { id: 'L', x: 0, y: 2 },
          { id: 'R', x: 4, y: 2 },
          { id: 'W', x: 2, y: 0 },
        ],
        members: [
          { id: 'c1', a: 'L', b: 'W', material: 'cable' },
          { id: 'c2', a: 'W', b: 'R', material: 'cable' },
        ],
        supports: [
          { node: 'L', x: true, y: true },
          { node: 'R', x: true, y: true },
        ],
        loads: [{ node: 'W', fx: 0, fy: -10 }],
      },
      { selfWeight: false },
    );
    expect(r.stable).toBe(true);
    expect(r.slack).toEqual([]);
  });
});

describe('load modifiers and static displacements (M5)', () => {
  it('modifier loads are added at time 0 on the undeformed nodes', () => {
    let seen: { time: number; x: number } | null = null;
    const r = solveTruss(
      { ...bar, loads: [] },
      {
        selfWeight: false,
        modifiers: [
          {
            id: 'pull',
            forces: (nodes, time) => {
              seen = { time, x: nodes.find((n) => n.id === 'B')!.x };
              return [{ node: 'B', fx: 10, fy: 0 }];
            },
          },
        ],
      },
    );
    expect(seen).toEqual({ time: 0, x: 2 });
    if (!r.stable) throw new Error('stable');
    expect(r.members.m.force).toBeCloseTo(10, 9);
  });

  it('staticDisplacements gives each node its displacement, or null for a mechanism', () => {
    const u = staticDisplacements(bar, { selfWeight: false })!;
    expect(u.get('A')).toEqual({ x: 0, y: 0 });
    expect(u.get('B')!.x).toBeCloseTo((10 * 2) / MATERIALS.steel.axialStiffness, 12);
    expect(staticDisplacements({ ...bar, supports: [{ node: 'A', x: true, y: true }] })).toBeNull();
  });
});
