// M5 acceptance: load modifiers in both solvers (AC-M5-14) and frame time (AC-M5-18).
//
// Contract: src/physics/loads/modifiers.ts exports
//   interface LoadModifier { id: string; forces(nodes: readonly { id: string; x: number; y: number }[], time: number): Load[] }
//   The static solver takes them as solveTruss(model, { modifiers }) and applies them at time 0 to the
//   undeformed nodes; the simulation (SimOptions.modifiers) applies them at every substep.
import { describe, expect, it } from 'vitest';
import { VEHICLES } from '../../../src/core/vehicles';
import { Simulation } from '../../../src/physics/dynamic/simulation';
import type { LoadModifier } from '../../../src/physics/loads/modifiers';
import { solveTruss } from '../../../src/physics/static/solver';
import { loadTruss, median, standingWarren } from '../../support/trusses';

describe('AC-M5-14: load modifiers apply to both solvers', () => {
  it('AC-M5-14: a constant sideways force gives matching reactions (direction, and size within 10%)', () => {
    const wind: LoadModifier = { id: 'test-sideways', forces: (nodes) => nodes.filter((n) => n.id === 'TL').map((n) => ({ node: n.id, fx: 10, fy: 0 })) };
    const { model } = loadTruss('square-braced');
    const plain = { ...model, loads: [] };
    const stat = solveTruss(plain, { selfWeight: true, modifiers: [wind] });
    if (!stat.stable) throw new Error('fixture should be stable');
    const without = solveTruss(plain, { selfWeight: true });
    if (!without.stable) throw new Error('fixture should be stable');
    expect(stat.reactions.BL.fx, 'the modifier changes the static result').not.toBeCloseTo(without.reactions.BL.fx, 3);

    const sim = new Simulation(plain, { modifiers: [wind] });
    sim.run(10);
    for (const node of ['BL', 'BR']) {
      for (const k of ['fx', 'fy'] as const) {
        const s = stat.reactions[node][k];
        const d = sim.reaction(node)[k];
        if (Math.abs(s) < 0.5) continue;
        expect(Math.sign(d), `${node}.${k} direction`).toBe(Math.sign(s));
        expect(Math.abs(d - s), `${node}.${k}: dynamic ${d.toFixed(2)} vs static ${s.toFixed(2)}`).toBeLessThanOrEqual(0.1 * Math.abs(s));
      }
    }
  });
});

describe('AC-M5-18: frame time', () => {
  it('AC-M5-18: a 200-member bridge with a car computes each 1/60 s frame in under 8 ms (median)', () => {
    // A 199-member Warren truss that stands under its own weight and the car (warren(50) alone collapses at once).
    const model = standingWarren();
    expect(model.members.length).toBeGreaterThanOrEqual(199);
    const sim = new Simulation(model, { vehicles: [{ vehicle: VEHICLES.car }] });
    for (let i = 0; i < 30; i++) sim.step(); // warm-up
    const times: number[] = [];
    for (let i = 0; i < 120; i++) {
      const t = performance.now();
      sim.step();
      times.push(performance.now() - t);
    }
    const ms = median(times);
    expect(ms, `median frame ${ms.toFixed(2)} ms`).toBeLessThan(8);
  });
});
