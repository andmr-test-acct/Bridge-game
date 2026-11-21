// Integration: level + design → simulation → vehicles → SimResult, with the
// materials table, the static solver and load modifiers.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../src/core/design';
import { parseLevelSpec } from '../../src/core/level';
import { MATERIALS, type MaterialTable } from '../../src/core/materials';
import { VEHICLES } from '../../src/core/vehicles';
import { createSimulation, Simulation } from '../../src/physics/dynamic/simulation';
import type { LoadModifier } from '../../src/physics/loads/modifiers';
import { analyseDesign, modelFromDesign } from '../../src/physics/static/analyse';
import { solveTruss } from '../../src/physics/static/solver';
import { REPO_ROOT } from '../support/repo';
import { loadTruss } from '../support/trusses';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const balance = (vehicle: string) => parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles: [vehicle] });
const warren = (material: 'wood' | 'steel'): Design => {
  const d = parseDesign(read('designs/balance-warren.json'), { anchorIds: ['A1', 'A2'] });
  return { ...d, members: d.members.map((m) => (m.material === 'wood' ? { ...m, material } : m)) };
};

describe('design → simulation → SimResult', () => {
  it('the peak utilisation in a crossing matches the static worst case within 10%', () => {
    for (const [material, vehicle] of [
      ['wood', 'car'],
      ['steel', 'truck'],
    ] as const) {
      const level = balance(vehicle);
      const design = warren(material);
      const result = createSimulation(level, design).runUntilDone(60);
      expect(result.outcome, `${material} + ${vehicle}`).toBe('win');
      const env = analyseDesign(level, design, { loadCase: 'envelope' });
      const staticPeak = Math.max(...Object.values(env.members).map((m) => m.utilisation));
      const dynamicPeak = Math.max(...Object.values(result.peakUtilisation));
      expect(Math.abs(dynamicPeak - staticPeak) / staticPeak, `${material} + ${vehicle}: ${dynamicPeak} vs ${staticPeak}`).toBeLessThanOrEqual(0.1);
    }
  });

  it('a design the static analysis says is overloaded fails when tested', () => {
    const result = createSimulation(balance('heavy-truck'), warren('steel')).runUntilDone(60);
    expect(result.outcome).toBe('lose');
    expect(result.failure?.loadCase).toBe('vehicle');
  });

  it('the materials table feeds breaking: weaker wood breaks under the car', () => {
    const weak: MaterialTable = { ...MATERIALS, wood: { ...MATERIALS.wood, tensionCapacity: 20, compressionCapacity: 20 } };
    const result = createSimulation(balance('car'), warren('wood'), { materials: weak }).runUntilDone(60);
    expect(result.outcome).toBe('lose');
    expect(result.failure?.material).toBe('wood');
  });

  it('the level’s vehicles cross as a convoy by default', () => {
    const sim = createSimulation(parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles: ['car', 'truck'] }), warren('steel'));
    expect(sim.vehicles.map((v) => v.id)).toEqual(['car', 'truck']);
    expect(sim.runUntilDone(60).outcome).toBe('win');
  });

  it('a road that stops short of the far bank drops the vehicle', () => {
    const design = parseDesign(read('designs/m4-king-post.json'), { anchorIds: ['A1', 'A2'] });
    const short = { ...design, members: design.members.filter((m) => m.id !== 'M2') };
    const result = createSimulation(parseLevelSpec(JSON.parse(read('levels/m4-analysis.json'))), short).runUntilDone(30);
    expect(result).toMatchObject({ outcome: 'lose', reason: 'vehicle_fell' });
  });
});

describe('static and dynamic solvers agree', () => {
  it('square-braced with its constant load: member forces within 5%', () => {
    const { model } = loadTruss('square-braced');
    const stat = solveTruss(model);
    if (!stat.stable) throw new Error('stable');
    const sim = new Simulation(model);
    sim.run(5);
    for (const [id, m] of Object.entries(stat.members)) {
      if (Math.abs(m.force) < 0.1) continue;
      expect(Math.abs(sim.member(id).force - m.force), id).toBeLessThanOrEqual(0.05 * Math.abs(m.force));
    }
  });

  it('a load modifier gives the same forces in both solvers as the same load written into the model', () => {
    const level = parseLevelSpec(JSON.parse(read('levels/m4-analysis.json')));
    const design = parseDesign(read('designs/m4-king-post.json'), { anchorIds: ['A1', 'A2'] });
    const model = modelFromDesign(level, design);
    const press: LoadModifier = { id: 'press', forces: () => [{ node: 'J1', fx: 0, fy: -20 }] };
    const viaModifier = solveTruss(model, { modifiers: [press] });
    const viaLoad = solveTruss({ ...model, loads: [{ node: 'J1', fx: 0, fy: -20 }] });
    if (!viaModifier.stable || !viaLoad.stable) throw new Error('stable');
    const sim = createSimulation(level, design, { vehicles: [], modifiers: [press] });
    sim.run(5);
    for (const id of Object.keys(viaLoad.members)) {
      expect(viaModifier.members[id].force).toBeCloseTo(viaLoad.members[id].force, 9);
      expect(sim.member(id).force).toBeCloseTo(viaLoad.members[id].force, 1);
    }
  });

  it('an unstable design collapses rather than standing', () => {
    const level = parseLevelSpec(JSON.parse(read('levels/m4-analysis.json')));
    const deckOnly = parseDesign(JSON.stringify({ schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }, { id: 'M2', a: 'J1', b: 'A2', material: 'road' }] }), { anchorIds: ['A1', 'A2'] });
    const sim = createSimulation(level, deckOnly, { vehicles: [{ vehicle: VEHICLES.car }] });
    sim.run(2);
    expect(sim.position('J1').y).toBeLessThan(-0.05);
  });
});
