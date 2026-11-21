// M5 acceptance: members breaking, cables going slack, anchors pulling out.
// Contract: see core.test.ts. Failure modes come from SimResult.broken (see vehicles.test.ts).
import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { GRAVITY } from '../../../src/physics/constants';
import { Simulation } from '../../../src/physics/dynamic/simulation';
import { compressionCapacity, eulerLoad } from '../../../src/physics/static/capacity';
import type { TrussModel } from '../../../src/physics/static/solver';

const RAMP = 1; // seconds; loads rise gradually so they don't overshoot

/** Half the member's own weight sits at each end (kN). */
const halfWeight = (material: keyof typeof MATERIALS, length: number) => (MATERIALS[material].massPerMetre * length * GRAVITY) / 1000 / 2;

/** A 1 m steel bar hanging from P, pulled down at Q so its tension is `tension` kN. */
function hanging(tension: number, anchor: TrussModel['supports'][number]['type'] = 'rock', capacity?: number): TrussModel {
  return {
    nodes: [
      { id: 'P', x: 0, y: 1 },
      { id: 'Q', x: 0, y: 0 },
    ],
    members: [{ id: 'bar', a: 'P', b: 'Q', material: 'steel' }],
    supports: [{ node: 'P', x: true, y: true, type: anchor, ...(capacity ? { capacity } : {}) }],
    loads: [{ node: 'Q', fx: 0, fy: -(tension - halfWeight('steel', 1)), ramp: RAMP } as TrussModel['loads'][number]],
  };
}

/** A vertical strut of `length` m: pinned at the bottom, held sideways at the top, pushed down so its compression is `compression` kN. */
function strut(length: number, compression: number): TrussModel {
  return {
    nodes: [
      { id: 'B', x: 0, y: 0 },
      { id: 'T', x: 0, y: length },
    ],
    members: [{ id: 'strut', a: 'B', b: 'T', material: 'steel' }],
    supports: [
      { node: 'B', x: true, y: true },
      { node: 'T', x: true, y: false },
    ],
    loads: [{ node: 'T', fx: 0, fy: -(compression - halfWeight('steel', length)), ramp: RAMP } as TrussModel['loads'][number]],
  };
}

describe('AC-M5-05: tension failure', () => {
  const cap = MATERIALS.steel.tensionCapacity;

  it('AC-M5-05: at 95% of tension capacity a member holds for 5 s', () => {
    const sim = new Simulation(hanging(0.95 * cap));
    sim.run(RAMP + 5);
    expect(sim.member('bar').broken).toBe(false);
    expect(sim.member('bar').force).toBeCloseTo(0.95 * cap, -1);
    expect(sim.result().broken).toEqual([]);
  });

  it('AC-M5-05: at 105% it breaks, and the time is recorded', () => {
    const sim = new Simulation(hanging(1.05 * cap));
    sim.run(RAMP + 2);
    expect(sim.member('bar').broken).toBe(true);
    const [b] = sim.result().broken;
    expect(b).toMatchObject({ member: 'bar', mode: 'tension' });
    expect(b.time).toBeGreaterThan(0);
    expect(b.time).toBeLessThanOrEqual(RAMP + 0.5);
  });
});

describe('AC-M5-06: compression failure: buckling or crushing', () => {
  const LONG = 4; // steel max length; Euler governs (crossover ≈ 2.8 m)
  const SHORT = 1; // crushing governs

  it('AC-M5-06: the long strut is buckling-limited (fixture check)', () => {
    expect(eulerLoad(MATERIALS.steel, LONG)).toBeLessThan(MATERIALS.steel.compressionCapacity);
    expect(eulerLoad(MATERIALS.steel, SHORT)).toBeGreaterThan(MATERIALS.steel.compressionCapacity);
  });

  it('AC-M5-06: a long strut at 95% of its buckling capacity holds', () => {
    const sim = new Simulation(strut(LONG, 0.95 * compressionCapacity(MATERIALS.steel, LONG)));
    sim.run(RAMP + 3);
    expect(sim.member('strut').broken).toBe(false);
    expect(sim.member('strut').state).toBe('compression');
  });

  it('AC-M5-06: at 105% it breaks with mode "buckling"', () => {
    const sim = new Simulation(strut(LONG, 1.05 * compressionCapacity(MATERIALS.steel, LONG)));
    sim.run(RAMP + 2);
    expect(sim.result().broken[0]).toMatchObject({ member: 'strut', mode: 'buckling' });
  });

  it('AC-M5-06: a short strut crushed past its capacity breaks with mode "compression"', () => {
    const sim = new Simulation(strut(SHORT, 1.05 * compressionCapacity(MATERIALS.steel, SHORT)));
    sim.run(RAMP + 2);
    expect(sim.result().broken[0]).toMatchObject({ member: 'strut', mode: 'compression' });
  });
});

describe('AC-M5-07: cables go slack', () => {
  it('AC-M5-07: a pushed cable carries no force and does not break; pulled tight again, it carries tension', () => {
    // Cable from fixed A to B (2 m); B is held vertically. For 1 s, B is pushed toward A (2 kN at the start,
    // easing off as B nears x = 1.995, so it stays just slack instead of flying off); then it is pulled right,
    // rising to 5 kN over 1 s. (A constant push would send the 8 kg joint tens of metres away and snap the cable
    // taut hard enough to break any real cable.)
    const push = (x: number) => -400 * (x - 1.995); // kN: −2 at x = 2
    const sim = new Simulation(
      {
        nodes: [
          { id: 'A', x: 0, y: 0 },
          { id: 'B', x: 2, y: 0 },
        ],
        members: [{ id: 'c', a: 'A', b: 'B', material: 'cable' }],
        supports: [
          { node: 'A', x: true, y: true },
          { node: 'B', x: false, y: true },
        ],
        loads: [],
      },
      {
        modifiers: [
          {
            id: 'push-then-pull',
            forces: (nodes, t) => {
              const b = nodes.find((n) => n.id === 'B')!;
              return [{ node: 'B', fx: t < 1 ? push(b.x) : 5 * Math.min(1, t - 1), fy: 0 }];
            },
          },
        ],
      },
    );
    for (let i = 0; i < 50; i++) {
      sim.step();
      if (sim.time > 0.1 && sim.time < 1) {
        expect(Math.abs(sim.member('c').force)).toBeLessThanOrEqual(1e-6);
        expect(sim.member('c').state).toBe('slack');
        expect(sim.position('B').x, 'nothing resists the push').toBeLessThan(2);
      }
    }
    expect(sim.member('c').broken).toBe(false);
    sim.run(6);
    expect(sim.member('c').state).toBe('tension');
    expect(sim.member('c').force).toBeCloseTo(5, 0);
    expect(sim.member('c').broken).toBe(false);
  });
});

describe('AC-M5-08: soil anchors pull out; rock anchors never do', () => {
  const capacity = 20; // kN
  const totalWeight = (tension: number) => tension + halfWeight('steel', 1); // reaction at P = bar tension + P's share of weight

  it('AC-M5-08: at 95% of its capacity a soil anchor holds', () => {
    const tension = 0.95 * capacity - halfWeight('steel', 1);
    const sim = new Simulation(hanging(tension, 'soil', capacity));
    sim.run(RAMP + 3);
    expect(sim.released('P')).toBe(false);
    expect(Math.hypot(sim.reaction('P').fx, sim.reaction('P').fy)).toBeCloseTo(totalWeight(tension), 0);
  });

  it('AC-M5-08: at 105% it comes loose with mode "anchor_pullout"', () => {
    const tension = 1.05 * capacity - halfWeight('steel', 1);
    const sim = new Simulation(hanging(tension, 'soil', capacity));
    sim.run(RAMP + 2);
    expect(sim.released('P')).toBe(true);
    expect(sim.result().broken[0]).toMatchObject({ anchor: 'P', mode: 'anchor_pullout' });
    expect(sim.reaction('P')).toEqual({ fx: 0, fy: 0 });
  });

  it('AC-M5-08: a rock anchor holds whatever the load', () => {
    const sim = new Simulation(hanging(0.9 * MATERIALS.steel.tensionCapacity, 'rock'));
    sim.run(RAMP + 3);
    expect(sim.released('P')).toBe(false);
    expect(sim.result().broken).toEqual([]);
  });
});
