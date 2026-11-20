// M5 acceptance: configurable stress bands (AC-M5-15) and level-set stall and time limits (AC-M5-11).
//
// Contract:
//   src/render/stress-colours.ts: STRESS_THRESHOLDS = { warn: 0.6, danger: 0.9 };
//     stressBand(utilisation, thresholds = STRESS_THRESHOLDS): 'ok' | 'warn' | 'danger'
//     (danger above `danger`, warn from `warn` up to `danger`, ok below `warn`).
//   Level JSON: optional `stallSeconds` (default 5) and `timeLimit` (default 60), used by createSimulation
//   unless the options override them.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { VEHICLES } from '../../../src/core/vehicles';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import type { TrussModel } from '../../../src/physics/static/solver';
import { STRESS_THRESHOLDS, stressBand } from '../../../src/render/stress-colours';
import { REPO_ROOT } from '../../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');

describe('AC-M5-15: stress bands come from config', () => {
  it('AC-M5-15: default thresholds are 60% and 90%', () => {
    expect(STRESS_THRESHOLDS).toEqual({ warn: 0.6, danger: 0.9 });
    expect([0, 0.59, 0.6, 0.9, 0.91, 2].map((u) => stressBand(u))).toEqual(['ok', 'ok', 'warn', 'warn', 'danger', 'danger']);
  });

  it('AC-M5-15: other thresholds can be supplied', () => {
    const t = { warn: 0.5, danger: 0.65 };
    expect([0.49, 0.5, 0.7].map((u) => stressBand(u, t))).toEqual(['ok', 'warn', 'danger']);
  });
});

describe('AC-M5-11: stall time and time limit are set by the level', () => {
  const ramp: TrussModel = {
    nodes: [
      { id: 'R0', x: 0, y: 0 },
      { id: 'R1', x: 1, y: 1 },
    ],
    members: [{ id: 'a', a: 'R0', b: 'R1', material: 'road' }],
    supports: [
      { node: 'R0', x: true, y: true },
      { node: 'R1', x: true, y: true },
    ],
    loads: [],
  };

  it('AC-M5-11: with no setting, a vehicle stalls after 5 s', () => {
    const result = new Simulation(ramp, { vehicles: [{ vehicle: VEHICLES.car }] }).runUntilDone(30);
    expect(result.reason).toBe('stalled');
    expect(result.duration).toBeGreaterThanOrEqual(5);
    expect(result.duration).toBeLessThan(5 + 1 / 0.25 + 1); // reaching the ramp + 5 s, with margin
  });

  it('AC-M5-11: a level’s timeLimit is used by createSimulation', () => {
    const level = parseLevelSpec({ ...JSON.parse(read('levels/m4-analysis.json')), timeLimit: 1 });
    expect(level.timeLimit).toBe(1);
    const design = parseDesign(read('designs/m4-king-post.json'), { anchorIds: ['A1', 'A2'] });
    const result = createSimulation(level, design).runUntilDone(30);
    expect(result).toMatchObject({ outcome: 'lose', reason: 'timeout' });
    expect(result.duration).toBeCloseTo(1, 1);
  });

  it('AC-M5-11: a level’s stallSeconds is accepted and invalid values are rejected', () => {
    const raw = JSON.parse(read('levels/m4-analysis.json'));
    expect(parseLevelSpec({ ...raw, stallSeconds: 2 }).stallSeconds).toBe(2);
    expect(() => parseLevelSpec({ ...raw, stallSeconds: 0 })).toThrow(/stallSeconds/);
    expect(() => parseLevelSpec({ ...raw, timeLimit: -1 })).toThrow(/timeLimit/);
  });
});
