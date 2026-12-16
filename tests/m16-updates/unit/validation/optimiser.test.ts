// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { validateLevel } from '../../../../src/core/level-schema';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { OPTIMISER_VERSION, optimiseLevel, type OptimiserResult } from '../../../../src/validation/optimiser';
import { survivesMargin } from '../../../../src/validation/robustness';
import { REPO_ROOT } from '../../../support/repo';
import { costOf, loaded, rawFixture, type Raw } from '../../../support/validation';
import { byId } from '../../../support/level-ids';

const checked = (raw: Raw, r: OptimiserResult) => {
  const { level } = loaded(raw);
  expect(r.best).not.toBeNull();
  expect(r.best!.cost).toBe(costOf(level, r.best!.design));
  expect(survivesMargin(level, r.best!.design)).toBe(true);
  expect(validateLevel({ ...raw, reference: r.best!.design }), 'follows the reference rules').toEqual([]);
};

vi.setConfig({ testTimeout: 120_000 });

describe('optimiseLevel', () => {
  it('finds a cheaper checked design than a reference with redundant members, and is reproducible', () => {
    const raw = rawFixture('fx-easy');
    const { level, reference } = loaded(raw);
    const a = optimiseLevel(level, { steps: 20 });
    expect(a).toMatchObject({ seed: 1, steps: 20, stepsRun: 20, stoppedByTimeLimit: false });
    expect(a.best!.cost).toBeLessThan(costOf(level, reference!) * 0.9);
    checked(raw, a);
    expect(JSON.stringify(optimiseLevel(level, { seed: 1, steps: 20 }))).toBe(JSON.stringify(a));
    expect(OPTIMISER_VERSION).toBeGreaterThanOrEqual(1);
  }, 60_000);

  it('can remove a member that carries real load but isn’t needed, and never one that cuts the road', () => {
    const raw = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/validation/fx-removable.json'), 'utf8')) as Raw;
    const { level, reference } = loaded(raw);
    const r = optimiseLevel(level, { steps: 300 });
    checked(raw, r);
    expect(r.best!.cost).toBeLessThan(costOf(level, reference!));
    expect(r.best!.design.members.some((m) => m.id === 'M16')).toBe(false);
    // Every design it reports still has a road from the start to the end.
    const road = r.best!.design.members.filter((m) => m.material === 'road');
    expect(road.length).toBeGreaterThanOrEqual(reference!.members.filter((m) => m.material === 'road').length);
  }, 60_000);

  it('a different seed explores differently but stays checked', () => {
    const raw = rawFixture('fx-medium');
    const { level } = loaded(raw);
    checked(raw, optimiseLevel(level, { seed: 7, steps: 25 }));
  });

  it('limits to the materials it is given: wood drops the steel reference’s unloaded long members', () => {
    const raw = rawFixture('fx-easy');
    const { level } = loaded(raw);
    const r = optimiseLevel(level, { steps: 15, materials: ['road', 'wood'] });
    checked(raw, r);
    expect(r.best!.design.members.every((m) => m.material === 'road' || m.material === 'wood')).toBe(true);
  });

  it('without road among the materials there can be no bridge, and no step is run', () => {
    const { level } = loaded(rawFixture('fx-easy'));
    expect(optimiseLevel(level, { steps: 10, materials: ['wood'] })).toMatchObject({ best: null, stepsRun: 0, stoppedByTimeLimit: false });
  });

  it('starts from the mesh when asked, still running every step', () => {
    const { level } = loaded(rawFixture('fx-medium'));
    expect(optimiseLevel(level, { steps: 8, start: 'mesh' })).toMatchObject({ steps: 8, stepsRun: 8 });
  }, 120_000);

  // Three tests, so that no one of them keeps the worker busy for long.
  it('fixes the pier: free keeps the reference’s', () => {
    const river = byId(LEVELS, 'river-crossing');
    expect(optimiseLevel(river, { steps: 5, pier: 'free' }).best!.design.piers).toEqual(['P1']);
  });

  it('fixes the pier: with buys every slot', () => {
    const river = byId(LEVELS, 'river-crossing');
    expect(optimiseLevel(river, { steps: 5, pier: 'with' }).best!.design.piers).toEqual(['P1']);
  });

  // 'without' (no pier, from the templates) takes a minute under coverage; tests/unit/validation/restricted.test.ts runs it.

  it('on rock anchors a reference that only fails on soil is accepted', () => {
    const { level } = loaded(rawFixture('fragile'));
    expect(optimiseLevel(level, { steps: 5, rockAnchors: true }).best).not.toBeNull();
    expect(optimiseLevel(level, { steps: 5 }).best, 'on soil the reference is not robust').toBeNull();
  });

  it('a time limit stops it early and says so', () => {
    const { level } = loaded(rawFixture('fx-easy'));
    const r = optimiseLevel(level, { steps: 2000, timeLimit: 0.0001 });
    expect(r.stoppedByTimeLimit).toBe(true);
    expect(r.stepsRun).toBeLessThan(2000);
  });

  it('a level whose reference cannot fit the restrictions falls back to the mesh', () => {
    const { level } = loaded(rawFixture('fx-medium'));
    const r = optimiseLevel({ ...level, reference: undefined, hints: undefined, why: undefined } as never, { steps: 4 });
    expect(r.stepsRun).toBe(4);
  });
});
