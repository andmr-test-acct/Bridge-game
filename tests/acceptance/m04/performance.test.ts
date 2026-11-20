// M4 acceptance: solver speed (docs/acceptance/M04-force-analysis.md, REQUIREMENTS §2.2).
import { describe, expect, it } from 'vitest';
import { VEHICLES } from '../../../src/core/vehicles';
import { envelope } from '../../../src/physics/static/envelope';
import { solveTruss } from '../../../src/physics/static/solver';
import { median, warren, warrenDeck } from '../../support/trusses';

const model = warren(100); // 201 joints, 399 members, 200 m span
const deck = warrenDeck(model);

function timeIt(fn: () => void, runs = 5): number {
  fn(); // warm-up (JIT)
  const times: number[] = [];
  for (let i = 0; i < runs; i++) {
    const t = performance.now();
    fn();
    times.push(performance.now() - t);
  }
  return median(times);
}

describe('AC-M4-11: performance', () => {
  it('AC-M4-11: a 200-joint truss solves in under 50 ms (median of 5)', () => {
    expect(model.nodes.length).toBeGreaterThanOrEqual(200);
    const ms = timeIt(() => {
      const r = solveTruss(model);
      if (!r.stable) throw new Error('unexpected mechanism');
    });
    expect(ms, `median solve time ${ms.toFixed(1)} ms`).toBeLessThan(50);
  });

  it('AC-M4-11: its full envelope finishes in under 1 s (median of 5)', () => {
    const ms = timeIt(() => {
      const e = envelope(model, deck, VEHICLES.car);
      expect(e.positions.length).toBeGreaterThan(2000);
    });
    expect(ms, `median envelope time ${ms.toFixed(0)} ms`).toBeLessThan(1000);
  });
});
