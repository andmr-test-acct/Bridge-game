// M5 acceptance: nothing passes through rock (AC-M5-25).
//
// Contract: SimOptions.ground = terrain polygons (closed, in world metres); createSimulation passes the level's
// terrain banks. Joints that start outside the rock never end a frame more than 1 mm inside it; joints that start
// inside are left alone. A vehicle falling off the road is a rigid body: no wheel more than 1 cm inside the rock, and
// no rock corner inside its body: between its axles, from its underside (0.3 m above the wheel line, as drawn and as
// in AC-M5-23's hanging) up to its roof (1 m). A corner reaching the underside of a driving vehicle takes it off the road.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { MATERIALS, type MaterialTable } from '../../../src/core/materials';
import { VEHICLES } from '../../../src/core/vehicles';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import type { TrussModel } from '../../../src/physics/static/solver';
import { REPO_ROOT } from '../../support/repo';

type P = { x: number; y: number };
const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');

/** How far p is inside the polygon (0 when outside or on its edge). */
function depthInside(p: P, poly: P[]): number {
  let inside = false;
  let nearest = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[j];
    const b = poly[i];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
    nearest = Math.min(nearest, Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy));
  }
  return inside ? nearest : 0;
}

describe('AC-M5-25: bridge joints stop against the rock', () => {
  const level = parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles: ['truck'] });
  const wood = parseDesign(read('designs/balance-warren.json'), { anchorIds: ['A1', 'A2'] });
  const ids = ['A1', 'A2', ...wood.joints.map((j) => j.id)];
  const banks = level.terrain.banks.map((b) => b.polygon);
  const deepest = (sim: Simulation) => Math.max(...ids.flatMap((id) => banks.map((poly) => depthInside(sim.position(id), poly))));

  it('AC-M5-25: (fixture check) without the terrain, the collapsing wood truss swings into the bank', () => {
    const sim = createSimulation(level, wood, { ground: [] });
    let worst = 0;
    while (sim.time < 8) {
      sim.step();
      worst = Math.max(worst, deepest(sim));
    }
    expect(worst).toBeGreaterThan(0.5);
  });

  it('AC-M5-25: with the terrain, no joint goes more than 1 mm into the rock, at any frame', () => {
    const sim = createSimulation(level, wood);
    while (sim.time < 8) {
      sim.step();
      const d = deepest(sim);
      if (d > 0.001) throw new Error(`t = ${sim.time.toFixed(2)}: a joint is ${(d * 1000).toFixed(1)} mm inside the rock`);
    }
    expect(sim.result().broken.length).toBeGreaterThan(0);
  });

  const box: P[] = [
    { x: -5, y: 0 },
    { x: 5, y: 0 },
    { x: 5, y: -5 },
    { x: -5, y: -5 },
  ];

  it('AC-M5-25: a dropped bar lands on the rock and stays there', () => {
    const bar: TrussModel = {
      nodes: [
        { id: 'A', x: 0, y: 1 },
        { id: 'B', x: 1, y: 1 },
      ],
      members: [{ id: 'm', a: 'A', b: 'B', material: 'steel' }],
      supports: [],
      loads: [],
    };
    const sim = new Simulation(bar, { ground: [box] });
    sim.run(3);
    for (const id of ['A', 'B']) {
      expect(sim.position(id).y).toBeGreaterThan(-0.001);
      expect(sim.position(id).y).toBeLessThan(0.01);
      expect(Math.hypot(sim.velocity(id).x, sim.velocity(id).y)).toBeLessThan(0.05);
    }
  });

  it('AC-M5-25: a joint built into the rock is left where it is', () => {
    const anchored: TrussModel = {
      nodes: [
        { id: 'A', x: 0, y: 0 },
        { id: 'B', x: 0, y: -1 },
      ],
      members: [{ id: 'm', a: 'A', b: 'B', material: 'steel' }],
      supports: [{ node: 'A', x: true, y: true }],
      loads: [],
    };
    const sim = new Simulation(anchored, { ground: [box] });
    sim.run(2);
    expect(sim.position('B').x).toBeCloseTo(0, 6);
    expect(sim.position('B').y).toBeCloseTo(-1, 3);
  });
});

describe('AC-M5-25: a falling vehicle tips over the edge instead of sinking through the bank', () => {
  it('AC-M5-25: a truck whose deck gives way with its rear wheel over the bank falls into the gap; no wheel or corner passes through rock', () => {
    // Road N0–N1–N2 from the bank edge at x = 0; N1 is held, N2 hangs from T by a weak cable that the truck snaps.
    const weak: MaterialTable = { ...MATERIALS, cable: { ...MATERIALS.cable, tensionCapacity: 5 } };
    const bank: P[] = [
      { x: -20, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: -30 },
      { x: -20, y: -30 },
    ];
    const model: TrussModel = {
      nodes: [
        { id: 'N0', x: 0, y: 0 },
        { id: 'N1', x: 2, y: 0 },
        { id: 'N2', x: 4, y: 0 },
        { id: 'T', x: 4, y: 3 },
      ],
      members: [
        { id: 'd1', a: 'N0', b: 'N1', material: 'road' },
        { id: 'd2', a: 'N1', b: 'N2', material: 'road' },
        { id: 'tie', a: 'T', b: 'N2', material: 'cable' },
      ],
      supports: ['N0', 'N1', 'T'].map((node) => ({ node, x: true, y: true })),
      loads: [],
    };
    const sim = new Simulation(model, { vehicles: [{ vehicle: VEHICLES.truck }], road: { start: { x: 0, y: 0 }, end: { x: 6, y: 0 } }, ground: [bank], materials: weak });
    let rearOverBank: boolean | null = null;
    while (sim.time < 6) {
      sim.step();
      const v = sim.vehicles[0];
      const [front, , ] = v.wheels;
      const rear = v.wheels[v.wheels.length - 1];
      if (v.state === 'falling' && rearOverBank === null) rearOverBank = rear.x < 0;
      for (const w of v.wheels) {
        const d = depthInside(w, bank);
        if (d > 0.01) throw new Error(`t = ${sim.time.toFixed(2)}: a wheel is ${(d * 100).toFixed(1)} cm inside the rock`);
      }
      // The bank's corner must not be inside the truck's body.
      const len = Math.hypot(front.x - rear.x, front.y - rear.y);
      const ux = (front.x - rear.x) / len;
      const uy = (front.y - rear.y) / len;
      const s = (0 - rear.x) * ux + (0 - rear.y) * uy;
      const h = -(0 - rear.x) * uy + (0 - rear.y) * ux;
      if (s > 0.01 && s < len - 0.01 && h > 0.31 && h < 1) throw new Error(`t = ${sim.time.toFixed(2)}: the bank's corner is inside the truck (${h.toFixed(3)} m up)`);
    }
    expect(rearOverBank, 'fixture check: it left the road with its rear wheel over the bank').toBe(true);
    const v = sim.vehicles[0];
    expect(v.state).toBe('falling');
    for (const w of v.wheels) {
      expect(w.x, 'in the gap').toBeGreaterThan(0);
      expect(w.y, 'well below the bank top').toBeLessThan(-3);
    }
  });
});
