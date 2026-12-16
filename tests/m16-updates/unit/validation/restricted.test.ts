// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes. And (AC-M16-04): Heavy river names its five runs, and pier-without is { piers: [] }.
import { describe, expect, it, vi } from 'vitest';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { RESTRICTED_RUNS, runOptions, runRestricted, runsFor } from '../../../../src/validation/restricted';
import { templateStarts } from '../../../../src/validation/templates';
import { survivesMargin } from '../../../../src/validation/robustness';
import { byId } from '../../../support/level-ids';
import { loaded, rawFixture } from '../../../support/validation';

// Whole analyses and simulations: more than vitest's 5 s default on a slow runner.
vi.setConfig({ testTimeout: 60_000 });


describe('the restricted runs', () => {
  it('name the runs for each of the ten levels, and none for a level that isn’t one of them', () => {
    expect(Object.keys(RESTRICTED_RUNS)).toEqual(LEVELS.map((l) => l.id));
    expect(runsFor('heavy-river')).toEqual(['pier-without', 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel']);
    expect(runsFor('first-crossing')).toEqual([]);
    expect(runsFor('somewhere-else')).toEqual([]);
  });

  it('each stands for the options of AC-M10-16: rock anchors, the pier fixed, a material taken away', () => {
    const river = byId(LEVELS, 'river-crossing');
    const canyon = byId(LEVELS, 'the-canyon');
    const stronger = byId(LEVELS, 'stronger-stuff');
    expect(runOptions(river, 'rock-anchors')).toEqual({ rockAnchors: true });
    expect(runOptions(river, 'pier-with')).toEqual({ pier: 'with' });
    expect(runOptions(river, 'pier-without')).toMatchObject({ piers: [] });
    expect(runOptions(canyon, 'no-cable')).toEqual({ materials: ['road', 'wood', 'steel'], start: 'mesh' });
    expect(runOptions(byId(LEVELS, 'cable-stays'), 'no-cable')).toMatchObject({ materials: ['road', 'wood', 'steel'], start: 'template' });
    expect(runOptions(stronger, 'no-steel')).toEqual({ materials: ['road', 'wood'], start: 'mesh' });
  });

  // Two tests, so that neither keeps the worker busy for long under coverage.
  it('a run is the optimiser with those options: the pier fixed as bought is respected', () => {
    const w = runRestricted(byId(LEVELS, 'river-crossing'), 'pier-with', { seed: 1, steps: 5 });
    expect(w.best?.design.piers).toEqual(['P1']);
  }, 120_000);

  it('a run is the optimiser with those options: the pier fixed as not bought is respected', () => {
    const wo = runRestricted(byId(LEVELS, 'river-crossing'), 'pier-without', { seed: 1, steps: 5 });
    if (wo.best) expect(wo.best.design.piers ?? []).toEqual([]);
  }, 120_000);
});

describe('truss templates', () => {
  const { level } = loaded(rawFixture('fx-medium'));

  it('are Warren trusses along the road, above it and as a box, at depths the build area allows, made of the strongest material', () => {
    const t = templateStarts(level, ['road', 'wood', 'steel'], []);
    expect(t.length).toBeGreaterThan(0);
    for (const d of t) {
      expect(d.members.filter((m) => m.material === 'road')).toHaveLength(4);
      expect(d.members.filter((m) => m.material !== 'road').every((m) => m.material === 'steel')).toBe(true);
    }
    expect(Math.max(...t.map((d) => d.joints.length))).toBeGreaterThan(Math.min(...t.map((d) => d.joints.length)));
  });

  it('use a bought pier as a road joint, and make nothing when the road can’t be laid in panels or no material but road is allowed', () => {
    const river = byId(LEVELS, 'river-crossing');
    const t = templateStarts(river, ['road', 'wood', 'steel'], ['P1']);
    expect(t.length).toBeGreaterThan(0);
    expect(t[0].piers).toEqual(['P1']);
    expect(t[0].members.some((m) => m.a === 'P1' || m.b === 'P1')).toBe(true);
    expect(templateStarts(river, ['road'], [])).toEqual([]);
    expect(templateStarts({ ...river, road: { start: { x: 0, y: 0 }, end: { x: 15, y: 0 } } }, ['road', 'wood'], [])).toEqual([]);
    expect(templateStarts({ ...river, road: { start: { x: 0, y: 0 }, end: { x: 16, y: 2 } } }, ['road', 'wood'], [])).toEqual([]);
  });

  it('at least one is a bridge that passes, on a level they suit', () => {
    const river = byId(LEVELS, 'river-crossing');
    const passing = templateStarts(river, ['road', 'wood', 'steel'], ['P1']).some((d) => survivesMargin({ ...river, budget: 99999 }, d));
    expect(passing).toBe(true);
  }, 60_000);
});
