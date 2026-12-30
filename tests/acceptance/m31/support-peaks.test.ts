// M31, how close each soft-ground support came (docs/acceptance/M31-support-peaks.md). Logic only; the size is size.spec.ts.
//
// Contract for the build (src/physics/dynamic/simulation.ts):
//   Simulation gains  get supportPeaks(): Record<string, number>
//     One key per soft-ground support (type 'soil' with a capacity), by its anchor ID; no key for a firm support.
//     The value is the highest push / capacity (a share, as in SimResult.peakUtilisation: 1 is 100%) read at the END of
//     each frame (its last substep), and also the push that released it, in whichever substep, so one that gave way is
//     above 1. Not every substep: that gives Marsh 85.6%, which rounds to 86%, not AC-M31-02's 85%.
//     The same frames as the result's peakUtilisation: once the outcome is decided, the record no longer changes.
//   SimResult does not change.
//
// tests/fixtures/m31/results.json: every level's reference and wrong attempt, recorded from unchanged code (main 65d916d).
// It holds for M31's build. A later, agreed change to a level, a design or the physics retires or re-records its rows.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { createSimulation, FRAME_SECONDS, type Simulation } from '../../../src/physics/dynamic/simulation';
import { designFor, inputDigest, resultDigest, type RunKind } from '../../support/m31-runs';
import { REPO_ROOT } from '../../support/repo';

interface Row {
  level: string;
  kind: RunKind;
  input: string;
  result: ReturnType<typeof resultDigest>;
}
const rows = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m31/results.json'), 'utf8')) as Row[];

/** The hardest support on each reference, rounded to whole percent (AC-M31-02). */
const HARDEST: Record<string, number> = { 'soft-ground': 89, marsh: 85, 'last-crossing': 79, 'tied-arch': 86 };
const SOFT = Object.keys(HARDEST);
const KINDS: RunKind[] = ['reference', 'wrong'];

const levelOf = (id: string): LevelSpec => {
  const level = ALL_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`no level "${id}"`);
  return level;
};
const start = (id: string, kind: RunKind): Simulation => createSimulation(levelOf(id), designFor(levelOf(id), kind));
const peaks = (sim: Simulation): Record<string, number> => {
  const record = (sim as unknown as { supportPeaks?: Record<string, number> }).supportPeaks;
  expect(record, 'Simulation.supportPeaks').toBeDefined();
  return { ...record! };
};
const softIds = (id: string) => {
  const level = levelOf(id);
  return level.anchors.filter((a) => a.type === 'soil' && typeof a.capacity === 'number').map((a) => a.id).sort();
};
const run = (id: string, kind: RunKind) => {
  const sim = start(id, kind);
  const result = sim.runUntilDone();
  expect(result.outcome, `${id} ${kind}: the run finished`).not.toBeNull();
  return { sim, result };
};

describe('AC-M31-01: the record', () => {
  it('AC-M31-01: fixture check: the soft-ground levels are these four, each with a soft and a firm support or only soft ones', () => {
    expect(ALL_LEVELS.filter((l) => softIds(l.id).length).map((l) => l.id).sort()).toEqual([...SOFT].sort());
    expect(SOFT.some((id) => levelOf(id).anchors.some((a) => a.type !== 'soil'))).toBe(true);
  });

  it.each(SOFT)('AC-M31-01: %s: one entry per soft-ground support and none for a firm one, between 0 and 100%% on the reference', (id) => {
    const { sim, result } = run(id, 'reference');
    expect(result.broken, 'fixture check: nothing gives way').toEqual([]);
    const record = peaks(sim);
    expect(Object.keys(record).sort()).toEqual(softIds(id));
    // A support the bridge doesn't use (two of Tied arch's ledges) may stay at 0.
    for (const value of Object.values(record)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
    expect(Math.max(...Object.values(record))).toBeGreaterThan(0);
  });

  it('AC-M31-01: a level with only firm supports has no record', () => {
    expect(softIds('first-crossing'), 'fixture check').toEqual([]);
    expect(peaks(run('first-crossing', 'reference').sim)).toEqual({});
  });

  it('AC-M31-01: a support that gives way on the first frame counts the push that broke it (Last crossing\'s wrong attempt)', () => {
    const sim = start('last-crossing', 'wrong');
    sim.step();
    const failure = sim.result().failure;
    expect(failure?.anchorId, 'fixture check: a support gave way').toBe('A1');
    expect(failure!.time, 'fixture check: in the first frame').toBeLessThan(FRAME_SECONDS);
    expect(peaks(sim).A1).toBeGreaterThan(1);
    expect(peaks(sim).A1).toBe(failure!.utilisation);
  });

  it.each(SOFT)('AC-M31-01: %s, wrong attempt: every support that gave way shows above 100%%', (id) => {
    const { sim, result } = run(id, 'wrong');
    const gone = result.broken.flatMap((b) => ('anchor' in b && b.anchor ? [b.anchor] : []));
    expect(gone.length, 'fixture check: a support gave way').toBeGreaterThan(0);
    const record = peaks(sim);
    for (const anchor of gone) expect(record[anchor], anchor).toBeGreaterThan(1);
    if (result.failure?.anchorId) expect(record[result.failure.anchorId]).toBe(result.failure.utilisation);
  });

  it.each(SOFT)('AC-M31-01: %s: the record is a highest value over the run\'s frames, and stops with the result as the pieces\' peaks do', (id) => {
    for (const kind of KINDS) {
      const sim = start(id, kind);
      let last: Record<string, number> = {};
      for (let frame = 0; frame < 3600 && sim.result().outcome === null; frame++) {
        sim.step();
        const now = peaks(sim);
        for (const [anchor, value] of Object.entries(last)) expect(now[anchor]).toBeGreaterThanOrEqual(value);
        last = now;
      }
      expect(sim.result().outcome, `${kind}: the run finished`).not.toBeNull();
      const pieces = sim.result().peakUtilisation;
      sim.run(3);
      expect(sim.result().peakUtilisation).toEqual(pieces);
      expect(peaks(sim), kind).toEqual(last);
    }
  });
});

describe('AC-M31-02: the hardest support on each reference bridge', () => {
  it.each(Object.entries(HARDEST))('AC-M31-02: %s reaches %i%%', (id, percent) => {
    const { sim, result } = run(id, 'reference');
    expect(result.outcome, 'fixture check: the reference passes').toBe('win');
    expect(Math.round(Math.max(...Object.values(peaks(sim))) * 100)).toBe(percent);
  });
});

describe('AC-M31-03: nothing else changes', () => {
  it('AC-M31-03: fixture check: a reference and a wrong attempt for each of the nineteen levels', () => {
    expect(rows.length).toBe(38);
    expect(new Set(rows.map((r) => `${r.level} ${r.kind}`)).size).toBe(38);
  });

  it.each(rows)('AC-M31-03: $level $kind: the same result as before, field for field', ({ level, kind, input, result }) => {
    expect(inputDigest(levelOf(level), designFor(levelOf(level), kind)), 'fixture check: the level and design are as recorded').toBe(input);
    expect(resultDigest(run(level, kind).result)).toEqual(result);
  });

  it.each(SOFT)('AC-M31-03: %s: the same bridge gives the same record every time, and reading it changes nothing', (id) => {
    for (const kind of KINDS) {
      const first = peaks(run(id, kind).sim);
      const sim = start(id, kind);
      for (let frame = 0; frame < 3600 && sim.result().outcome === null; frame++) {
        sim.step();
        peaks(sim);
      }
      expect(peaks(sim), kind).toStrictEqual(first);
      expect(resultDigest(sim.result()), kind).toEqual(rows.find((r) => r.level === id && r.kind === kind)!.result);
    }
  });
});
