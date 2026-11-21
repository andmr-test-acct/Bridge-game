// M5 acceptance: core dynamics (docs/acceptance/M05-simulation.md).
//
// Contract: src/physics/dynamic/simulation.ts exports
//   class Simulation {
//     constructor(model: SimModel, opts?: SimOptions)
//     readonly dt: number                 seconds per frame, 1/60
//     readonly time: number               simulated seconds so far
//     step(): void                        advance one frame (with internal substeps)
//     run(seconds: number): void          step until `seconds` more simulated time has passed
//     runUntilDone(limit?: number): SimResult   step until there is an outcome, or `limit` seconds (default 120)
//     position(node: string): Vec2        current position (m)
//     velocity(node: string): Vec2        current velocity (m/s)
//     member(id: string): { force: number; state: 'tension' | 'compression' | 'slack'; utilisation: number; broken: boolean }
//     reaction(node: string): { fx: number; fy: number }   support reaction (kN); zero once released
//     released(node: string): boolean     soil anchor came loose
//     readonly vehicles: { frontX: number; wheels: Vec2[]; finished: boolean; fallen: boolean }[]
//     readonly outcome: null | { outcome: 'win' | 'lose'; reason: 'reached_goal' | 'vehicle_fell' | 'stalled' | 'timeout' }
//     result(): SimResult                 (see vehicles.test.ts)
//   }
//   SimModel = TrussModel (src/physics/static/solver.ts), where loads may add `ramp?: number`
//              (seconds to rise linearly from 0 to full; default 0). Member masses come from the materials
//              table (massPerMetre × length, half at each end); gravity acts on them.
//   SimOptions = { damping?: number (1/s; 0 disables; default > 0), vehicles?: { vehicle: Vehicle; speed?: number }[],
//                  stallSeconds?: number (5), timeLimit?: number (60), modifiers?: LoadModifier[], materials?: MaterialTable }
//   createSimulation(level: LevelSpec, design: Design, opts?: SimOptions): Simulation
//     anchors become supports (pin, or roller restrained in y only; soil anchors carry their capacity);
//     vehicles default to the level's vehicles.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { solveTruss } from '../../../src/physics/static/solver';
import { REPO_ROOT } from '../../support/repo';
import { loadTruss } from '../../support/trusses';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');

describe('AC-M5-01: determinism', () => {
  it('AC-M5-01: the same design run twice gives bit-identical joint positions every frame for 30 s', () => {
    const level = parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles: ['truck'] });
    const wood = parseDesign(read('designs/balance-warren.json'), { anchorIds: ['A1', 'A2'] });
    const design = { ...wood, members: wood.members.map((m) => (m.material === 'wood' ? { ...m, material: 'steel' as const } : m)) };
    const ids = ['A1', 'A2', ...design.joints.map((j) => j.id)];
    const record = () => {
      const sim = createSimulation(level, design);
      const frames: number[][] = [];
      while (sim.time < 30) {
        sim.step();
        frames.push(ids.flatMap((id) => [sim.position(id).x, sim.position(id).y]));
      }
      return frames;
    };
    const a = record();
    const b = record();
    expect(a.length).toBeGreaterThanOrEqual(1800);
    for (let i = 0; i < a.length; i++) {
      if (a[i].some((v, k) => !Object.is(v, b[i][k]))) throw new Error(`frame ${i} differs`);
    }
  });
});

describe('AC-M5-02: settles to the static solution', () => {
  it('AC-M5-02: warren-6 under self-weight matches the static forces within 10% after 10 s', () => {
    const { model } = loadTruss('warren-6');
    const selfWeightOnly = { ...model, loads: [] };
    const sim = new Simulation(selfWeightOnly);
    sim.run(10);
    const stat = solveTruss(selfWeightOnly, { selfWeight: true });
    if (!stat.stable) throw new Error('fixture should be stable');
    const max = Math.max(...Object.values(stat.members).map((m) => Math.abs(m.force)));
    let compared = 0;
    for (const [id, m] of Object.entries(stat.members)) {
      if (Math.abs(m.force) <= 0.05 * max) continue;
      compared++;
      const dyn = sim.member(id).force;
      expect(Math.abs(dyn - m.force), `${id}: dynamic ${dyn.toFixed(3)} vs static ${m.force.toFixed(3)}`).toBeLessThanOrEqual(0.1 * Math.abs(m.force));
    }
    expect(compared).toBeGreaterThan(10);
  });
});

describe('AC-M5-03: gravity', () => {
  it('AC-M5-03: with damping off an unsupported body falls 4.905 m in 1.0 s (±2%)', () => {
    const sim = new Simulation(
      {
        nodes: [
          { id: 'A', x: 0, y: 0 },
          { id: 'B', x: 1, y: 0 },
        ],
        members: [{ id: 'm', a: 'A', b: 'B', material: 'steel' }],
        supports: [],
        loads: [],
      },
      { damping: 0 },
    );
    sim.run(1.0);
    expect(sim.time).toBeCloseTo(1.0, 9);
    const drop = -sim.position('A').y;
    expect(Math.abs(drop - 4.905) / 4.905).toBeLessThanOrEqual(0.02);
  });
});

describe('AC-M5-04: stability at rest', () => {
  it('AC-M5-04: a stable fixture at rest for 60 s stays finite and comes to rest', () => {
    const { model } = loadTruss('square-braced');
    const sim = new Simulation({ ...model, loads: [] });
    sim.run(60);
    for (const n of model.nodes) {
      const p = sim.position(n.id);
      const v = sim.velocity(n.id);
      expect(Number.isFinite(p.x) && Number.isFinite(p.y), `${n.id} position`).toBe(true);
      expect(Math.hypot(v.x, v.y), `${n.id} speed`).toBeLessThan(0.01);
    }
  });
});

describe('AC-M5-19: roller anchors in the simulation', () => {
  it('AC-M5-19: a king post on a pin and a roller agrees with the static solver; the deck is in tension and the roller slides out', () => {
    const raw = JSON.parse(read('levels/m4-analysis.json'));
    raw.anchors[1] = { ...raw.anchors[1], support: 'roller' };
    const level = parseLevelSpec(raw);
    const design = parseDesign(read('designs/m4-king-post.json'), { anchorIds: ['A1', 'A2'] });
    const sim = createSimulation(level, design, { vehicles: [] });
    sim.run(10);
    const stat = analyseDesign(level, design, { loadCase: 'self-weight' });
    const max = Math.max(...Object.values(stat.members).map((m) => Math.abs(m.force)));
    for (const [id, m] of Object.entries(stat.members)) {
      if (Math.abs(m.force) <= 0.05 * max) continue;
      expect(Math.abs(sim.member(id).force - m.force), id).toBeLessThanOrEqual(0.1 * Math.abs(m.force));
    }
    expect(sim.member('M1').state).toBe('tension');
    expect(sim.reaction('A2').fx).toBe(0);
    const slide = sim.position('A2').x - 4;
    expect(slide, 'roller slides outward').toBeGreaterThan(0);
    expect(slide, 'but only a little').toBeLessThan(0.05);
    expect(sim.position('A2').y).toBe(0);
  });
});
