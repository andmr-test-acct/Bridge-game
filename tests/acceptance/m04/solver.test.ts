// M4 acceptance: the static truss solver (docs/acceptance/M04-force-analysis.md).
//
// Contract: src/physics/static/solver.ts exports
//   solveTruss(model: TrussModel, opts?: { selfWeight?: boolean (default true); materials?: MaterialTable }): StaticResult
//   TrussModel = {
//     nodes:    { id, x, y }[]                                  (metres, y up)
//     members:  { id, a, b, material }[]                        (axial stiffness EA from materials[material].axialStiffness)
//     supports: { node, x: boolean, y: boolean, type?: 'rock'|'soil', capacity?: number }[]   (x/y = restrained direction; pin = both)
//     loads:    { node, fx, fy }[]                              (kN, y up: gravity is negative fy)
//   }
//   StaticResult =
//     | { stable: true; members: Record<id, MemberForce>; reactions: Record<node, Reaction>;
//         appliedLoads: Record<node, { fx, fy }>  (all loads incl. self-weight, by node; nodes with no load may be omitted);
//         slack: string[] }
//     | { stable: false; freeNodes: string[]; slack: string[] }
//   MemberForce = { force (kN, + tension / − compression); state: 'tension'|'compression'|'slack'; capacity (kN); utilisation }
//   Reaction    = { fx, fy, capacity: number | null; utilisation: number | null }   (capacity only for soil anchors; utilisation = |R| / capacity)
//   Self-weight: each member weighs massPerMetre × length × GRAVITY / 1000 kN (GRAVITY = 9.81 m/s², src/physics/constants.ts),
//   applied half at each end.
import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { GRAVITY } from '../../../src/physics/constants';
import { solveTruss, type TrussModel } from '../../../src/physics/static/solver';
import { loadTruss, nodeResiduals } from '../../support/trusses';

const rel = (actual: number, expected: number, tol: number) =>
  expect(Math.abs(actual - expected), `${actual} vs ${expected}`).toBeLessThanOrEqual(tol * Math.max(Math.abs(expected), 1e-9) + 1e-9);

function stable(model: TrussModel, opts?: Parameters<typeof solveTruss>[1]) {
  const r = solveTruss(model, opts);
  if (!r.stable) throw new Error(`expected a stable structure, free nodes: ${r.freeNodes.join(', ')}`);
  return r;
}

describe('AC-M4-01: tri-apex matches the hand calculation', () => {
  const f = loadTruss('tri-apex');
  it('AC-M4-01: member forces and reactions within 0.5%', () => {
    const r = stable(f.model, { selfWeight: false });
    for (const [id, expected] of Object.entries(f.expected.members!)) rel(r.members[id].force, expected, 0.005);
    expect(r.members.left.state).toBe('compression');
    expect(r.members.base.state).toBe('tension');
    for (const [id, e] of Object.entries(f.expected.reactions!)) {
      rel(r.reactions[id].fy, e.fy, 0.005);
      expect(Math.abs(r.reactions[id].fx)).toBeLessThanOrEqual(1e-6);
    }
  });
});

describe('AC-M4-02: warren-6 matches the hand calculation', () => {
  const f = loadTruss('warren-6');
  it('AC-M4-02: every member force within 1% of the reference', () => {
    const r = stable(f.model, { selfWeight: false });
    for (const [id, expected] of Object.entries(f.expected.members!)) rel(r.members[id].force, expected, 0.01);
  });
});

describe('AC-M4-03: mechanisms are detected', () => {
  it('AC-M4-03: square-unbraced is a mechanism with its two top joints free', () => {
    const r = solveTruss(loadTruss('square-unbraced').model, { selfWeight: false });
    expect(r.stable).toBe(false);
    if (!r.stable) expect([...r.freeNodes].sort()).toEqual(['TL', 'TR']);
  });

  it('AC-M4-03: square-braced is stable', () => {
    expect(solveTruss(loadTruss('square-braced').model, { selfWeight: false }).stable).toBe(true);
  });

  it('AC-M4-03: a joint held by a single member is free', () => {
    const r = solveTruss({
      nodes: [
        { id: 'P', x: 0, y: 0 },
        { id: 'Q', x: 1, y: 1 },
      ],
      members: [{ id: 'm', a: 'P', b: 'Q', material: 'wood' }],
      supports: [{ node: 'P', x: true, y: true }],
      loads: [],
    });
    expect(r.stable).toBe(false);
    if (!r.stable) expect(r.freeNodes).toEqual(['Q']);
  });
});

describe('AC-M4-04: equilibrium', () => {
  for (const name of ['tri-apex', 'warren-6', 'square-braced', 'cable-square']) {
    it(`AC-M4-04: ${name} balances at every free joint and overall`, () => {
      const { model } = loadTruss(name);
      for (const selfWeight of [false, true]) {
        const r = stable(model, { selfWeight });
        const forces = Object.fromEntries(Object.entries(r.members).map(([id, m]) => [id, m.force]));
        const totalLoad = Object.values(r.appliedLoads).reduce((s, l) => s + Math.hypot(l.fx, l.fy), 0);
        expect(totalLoad).toBeGreaterThan(0);
        const residual = nodeResiduals(model, forces, r.appliedLoads, r.reactions);
        for (const [id, net] of residual) {
          expect(Math.abs(net.fx), `ΣFx at ${id}`).toBeLessThanOrEqual(1e-6 * totalLoad);
          expect(Math.abs(net.fy), `ΣFy at ${id}`).toBeLessThanOrEqual(1e-6 * totalLoad);
        }
        const sum = (xs: { fx: number; fy: number }[]) => xs.reduce((s, v) => ({ fx: s.fx + v.fx, fy: s.fy + v.fy }), { fx: 0, fy: 0 });
        const loads = sum(Object.values(r.appliedLoads));
        const reactions = sum(Object.values(r.reactions));
        expect(Math.abs(loads.fx + reactions.fx)).toBeLessThanOrEqual(1e-6 * totalLoad);
        expect(Math.abs(loads.fy + reactions.fy)).toBeLessThanOrEqual(1e-6 * totalLoad);
      }
    });
  }
});

describe('AC-M4-06: cables carry no compression', () => {
  it('AC-M4-06: a compressed cable goes slack and the rest is re-solved', () => {
    const f = loadTruss('cable-square');
    const r = stable(f.model, { selfWeight: false });
    expect(r.slack).toEqual(['BC']);
    expect(r.members.BC.state).toBe('slack');
    expect(r.members.BC.force).toBe(0);
    for (const [id, expected] of Object.entries(f.expected.members!)) rel(r.members[id].force, expected, 0.005);
  });

  it('AC-M4-06: if losing the slack cable makes the structure unstable, that is reported', () => {
    const f = loadTruss('cable-square');
    const model = { ...f.model, members: f.model.members.filter((m) => m.id !== 'AD') };
    const r = solveTruss(model, { selfWeight: false });
    expect(r.stable).toBe(false);
    expect(r.slack).toEqual(['BC']);
    if (!r.stable) expect([...r.freeNodes].sort()).toEqual(['C', 'D']);
  });

  it('AC-M4-06: a cable in tension carries load normally', () => {
    const f = loadTruss('cable-square');
    const pushLeft = { ...f.model, loads: [{ node: 'D', fx: -10, fy: 0 }] }; // racking the other way stretches B–C
    const r = stable(pushLeft, { selfWeight: false });
    expect(r.slack).toEqual([]);
    expect(r.members.BC.state).toBe('tension');
    expect(r.members.BC.force).toBeGreaterThan(0);
  });
});

describe('AC-M4-07: self-weight', () => {
  it('AC-M4-07: each member weight is split equally between its ends, and reactions carry the total', () => {
    const { model } = loadTruss('square-braced');
    const unloaded = { ...model, loads: [] };
    const r = stable(unloaded, { selfWeight: true });
    const pos = new Map(model.nodes.map((n) => [n.id, n]));
    const expectedNode = new Map(model.nodes.map((n) => [n.id, 0]));
    let total = 0;
    for (const m of model.members) {
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      const w = (MATERIALS[m.material].massPerMetre * Math.hypot(b.x - a.x, b.y - a.y) * GRAVITY) / 1000;
      total += w;
      expectedNode.set(m.a, expectedNode.get(m.a)! + w / 2);
      expectedNode.set(m.b, expectedNode.get(m.b)! + w / 2);
    }
    for (const [id, w] of expectedNode) {
      rel(-(r.appliedLoads[id]?.fy ?? 0), w, 1e-9);
      expect(r.appliedLoads[id]?.fx ?? 0).toBe(0);
    }
    const reactionY = Object.values(r.reactions).reduce((s, v) => s + v.fy, 0);
    rel(reactionY, total, 1e-9);
    expect(GRAVITY).toBe(9.81);
  });
});

describe('AC-M4-10: soil anchors', () => {
  it('AC-M4-10: soil anchors report reaction, capacity and utilisation; rock anchors have no capacity', () => {
    const { model } = loadTruss('tri-apex');
    const soil: TrussModel = {
      ...model,
      supports: [
        { node: 'P', x: true, y: true, type: 'rock' },
        { node: 'R', x: false, y: true, type: 'soil', capacity: 20 },
      ],
    };
    const r = stable(soil, { selfWeight: false });
    expect(r.reactions.R.capacity).toBe(20);
    rel(r.reactions.R.utilisation!, Math.hypot(r.reactions.R.fx, r.reactions.R.fy) / 20, 1e-9);
    rel(r.reactions.R.utilisation!, 0.25, 0.005); // 5 kN of 20 kN
    expect(r.reactions.P.capacity).toBeNull();
    expect(r.reactions.P.utilisation).toBeNull();
  });
});

describe('member capacity and utilisation in results', () => {
  it('AC-M4-01: utilisation is |force| / capacity in the member’s direction', () => {
    const r = stable(loadTruss('tri-apex').model, { selfWeight: false });
    rel(r.members.base.utilisation, 5 / r.members.base.capacity, 1e-9);
    expect(r.members.base.capacity).toBe(MATERIALS.steel.tensionCapacity);
    rel(r.members.left.utilisation, 7.0711 / r.members.left.capacity, 1e-4);
  });
});
