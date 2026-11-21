// Unit: the dynamic simulation's integrator, springs, breaking, cables, anchors and SimResult.
import { describe, expect, it } from 'vitest';
import { MATERIALS, type MaterialTable } from '../../../src/core/materials';
import { GRAVITY } from '../../../src/physics/constants';
import { ROLLER_TRAVEL, Simulation, type SimModel } from '../../../src/physics/dynamic/simulation';

const bar = (material: 'steel' | 'wood' | 'cable' = 'steel', supports: SimModel['supports'] = [{ node: 'P', x: true, y: true }]): SimModel => ({
  nodes: [
    { id: 'P', x: 0, y: 1 },
    { id: 'Q', x: 0, y: 0 },
  ],
  members: [{ id: 'bar', a: 'P', b: 'Q', material }],
  supports,
  loads: [],
});

describe('Simulation: time and integration', () => {
  it('advances exactly one 1/60 s frame per step, and run() counts frames', () => {
    const sim = new Simulation(bar());
    expect(sim.dt).toBe(1 / 60);
    sim.step();
    expect(sim.time).toBe(1 / 60);
    sim.run(0.5);
    expect(sim.time).toBeCloseTo(31 / 60, 12);
  });

  it('semi-implicit Euler: a free body after n substeps of h has v = −g·n·h and y = −g·h²·n(n+1)/2', () => {
    const sim = new Simulation({ ...bar(), supports: [] }, { damping: 0 });
    sim.step();
    const n = sim.substepsPerFrame;
    const h = sim.dt / n;
    expect(sim.velocity('Q').y).toBeCloseTo(-GRAVITY * n * h, 10);
    expect(sim.position('Q').y).toBeCloseTo(-GRAVITY * h * h * ((n * (n + 1)) / 2), 10);
  });

  it('damping slows a falling body (terminal speed g / damping)', () => {
    const sim = new Simulation({ ...bar(), supports: [] }, { damping: 2 });
    sim.run(10);
    expect(sim.velocity('Q').y).toBeCloseTo(-GRAVITY / 2, 2);
  });

  it('picks enough substeps for the stiffest spring, and fewer for softer members', () => {
    const steel = new Simulation(bar('steel')).substepsPerFrame;
    const wood = new Simulation(bar('wood')).substepsPerFrame;
    expect(steel).toBeGreaterThan(1);
    expect(wood).toBeLessThan(steel);
    expect(steel).toBeLessThanOrEqual(200);
  });
});

describe('Simulation: springs and supports', () => {
  it('starts from the static solution: a hanging bar carries its lower half-weight straight away', () => {
    const sim = new Simulation(bar());
    sim.step();
    const half = (MATERIALS.steel.massPerMetre * GRAVITY) / 1000 / 2;
    expect(sim.member('bar').force).toBeCloseTo(half, 4);
    expect(sim.reaction('P').fy).toBeCloseTo(2 * half, 4);
  });

  it('a stretched spring pulls its ends back together (distance correction)', () => {
    const model = bar('steel', [{ node: 'P', x: true, y: true }]);
    const sim = new Simulation({ ...model, loads: [{ node: 'Q', fx: 0, fy: -10, ramp: 0.5 }] });
    sim.run(3);
    const len = Math.hypot(sim.position('Q').x - sim.position('P').x, sim.position('Q').y - sim.position('P').y);
    const expected = 10 + (MATERIALS.steel.massPerMetre * GRAVITY) / 1000 / 2;
    expect(sim.member('bar').force).toBeCloseTo(expected, 1);
    expect(len - 1).toBeCloseTo((expected * 1) / MATERIALS.steel.axialStiffness, 6);
  });

  it('a roller restrains only y: no x reaction, exactly 0 (not −0)', () => {
    const sim = new Simulation(bar('steel', [{ node: 'P', x: false, y: true }]));
    sim.step();
    expect(Object.is(sim.reaction('P').fx, 0)).toBe(true);
    expect(sim.reaction('Q')).toEqual({ fx: 0, fy: 0 });
    expect(sim.position('P').y).toBe(1);
  });

  it(`a roller that slides more than ${ROLLER_TRAVEL} m runs off its bearing and drops, without counting as a failure`, () => {
    const sim = new Simulation({ ...bar('steel', [{ node: 'P', x: false, y: true }]), supports: [{ node: 'P', x: false, y: true }], loads: [{ node: 'Q', fx: -0.5, fy: 0, ramp: 0.1 }] }, { damping: 1 });
    sim.run(0.2);
    expect(sim.released('P')).toBe(false);
    sim.run(2);
    expect(sim.released('P')).toBe(true);
    expect(sim.reaction('P')).toEqual({ fx: 0, fy: 0 });
    expect(sim.position('P').y).toBeLessThan(1);
    expect(sim.result().broken).toEqual([]);
  });

  it('throws for unknown joints and members', () => {
    const sim = new Simulation(bar());
    expect(() => sim.position('nope')).toThrow(/Unknown node/);
    expect(() => sim.member('nope')).toThrow(/Unknown member/);
  });
});

describe('Simulation: breaking', () => {
  it('records tension breaks with time and mode; a broken member carries nothing', () => {
    const sim = new Simulation({ ...bar(), loads: [{ node: 'Q', fx: 0, fy: -500, ramp: 1 }] });
    sim.run(2);
    expect(sim.member('bar')).toEqual({ force: 0, state: 'slack', utilisation: 0, broken: true });
    const r = sim.result();
    expect(r.broken).toHaveLength(1);
    expect(r.broken[0]).toMatchObject({ member: 'bar', mode: 'tension' });
    // 250 kN of 500 kN: about halfway up the ramp.
    expect(r.broken[0].time).toBeGreaterThan(0.45);
    expect(r.broken[0].time).toBeLessThan(0.55);
    expect(r.failure).toMatchObject({ memberId: 'bar', anchorId: null, material: 'steel', mode: 'tension', loadCase: 'self-weight', vehicleXRatio: null, neighbourForces: [] });
    expect(r.peakUtilisation.bar).toBeGreaterThan(1);
  });

  it('uses the materials table it is given', () => {
    const weak: MaterialTable = { ...MATERIALS, steel: { ...MATERIALS.steel, tensionCapacity: 5 } };
    const sim = new Simulation({ ...bar(), loads: [{ node: 'Q', fx: 0, fy: -10, ramp: 0.5 }] }, { materials: weak });
    sim.run(1);
    expect(sim.member('bar').broken).toBe(true);
  });

  it('a cable never pushes: compressed, it is slack with exactly zero force', () => {
    const sim = new Simulation(
      { ...bar('cable', [{ node: 'P', x: true, y: true }, { node: 'Q', x: true, y: false }]), loads: [{ node: 'Q', fx: 0, fy: 0.1, ramp: 0.2 }] },
      { damping: 5 },
    );
    sim.run(0.3); // pushed up toward P, but not past it
    expect(sim.member('bar')).toMatchObject({ force: 0, state: 'slack', broken: false });
    expect(sim.position('Q').y).toBeGreaterThan(0.01);
    expect(sim.position('Q').y).toBeLessThan(1);
  });

  it('a soil anchor lets go past its capacity: reaction zero, joint free, failure recorded', () => {
    const sim = new Simulation({
      ...bar('steel', [{ node: 'P', x: true, y: true, type: 'soil', capacity: 5 }]),
      loads: [{ node: 'Q', fx: 0, fy: -10, ramp: 1 }],
    });
    sim.run(1.5);
    expect(sim.released('P')).toBe(true);
    expect(sim.reaction('P')).toEqual({ fx: 0, fy: 0 });
    expect(sim.position('P').y).toBeLessThan(1);
    expect(sim.result().failure).toMatchObject({ memberId: null, anchorId: 'P', material: null, mode: 'anchor_pullout', capacity: 5 });
    expect(sim.result().failure!.neighbourForces.map((n) => n.memberId)).toEqual(['bar']);
  });
});

describe('Simulation: results', () => {
  it('result() has no outcome while running, and freezes at the outcome', () => {
    const sim = new Simulation(bar(), { timeLimit: 0.5 });
    expect(sim.result()).toMatchObject({ outcome: null, reason: null, duration: 0, broken: [], failure: null, maxDeflection: 0 });
    const done = sim.runUntilDone();
    expect(done).toMatchObject({ outcome: 'lose', reason: 'timeout' });
    sim.run(1);
    expect(sim.result().duration).toBe(done.duration);
  });

  it('runUntilDone stops at its limit without an outcome', () => {
    const sim = new Simulation(bar());
    expect(sim.runUntilDone(0.5).outcome).toBeNull();
    expect(sim.time).toBeCloseTo(0.5, 9);
  });

  it('no vehicles never counts as a win', () => {
    const sim = new Simulation(bar(), { vehicles: [] });
    sim.run(1);
    expect(sim.outcome).toBeNull();
  });
});
