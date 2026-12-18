// Revised 2026-12-18 for M18a2 (AC-M15-01): tests/fixtures/known-designs/ gets stone-arch.json, a second-pack level's file, which the main-pack checks below don't cover. Changed lines end with "M18a2 revision". Nothing new is needed in src/ to compile it.
// M15 acceptance: known designs are stored and re-checked (AC-M15-01), and calibration and restricted runs start from
// them (AC-M15-02). docs/acceptance/M15-lessons.md, decision 3: tests/fixtures/known-designs/<level-id>.json holds
// { designs: [{ name, by, found, cost, design }] }.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../../src/levels';
import { validateLevel } from '../../../../src/core/level-schema';
import type { LevelSpec } from '../../../../src/core/level';
import { optimiseLevel } from '../../../../src/validation/optimiser';
import { runOptions, runsFor } from '../../../../src/validation/restricted';
import { knownDesignCost } from '../../../../src/validation/lessons';
import { knownStartsFor } from '../../../../tools/lib/known';
import { byId } from '../../../support/level-ids';
import { REPO_ROOT } from '../../../support/repo';
import { costOf, designOf, npmScript, rawFixture, starterRaw, tempDir, writeLevels } from '../../../support/validation';

const DIR = path.join(REPO_ROOT, 'tests/fixtures/known-designs');
interface Known { name: string; by: string; found: string; cost: number; design: unknown }
const read = (id: string): Known[] => (JSON.parse(fs.readFileSync(path.join(DIR, `${id}.json`), 'utf8')) as { designs: Known[] }).designs;
const files = () => (fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.json') && LEVELS.some((l) => l.id === f.replace(/\.json$/, ''))) : []); // M18a2 revision: the folder also holds the second pack's files (stone-arch.json), tested in tests/acceptance/m18/stone-arch-level.test.ts; earlier tests don't import the pack (AC-M18-01)

describe('AC-M15-01: known designs are stored and re-checked', () => {
  it('AC-M15-01: the folder holds a file for Cable stays and Soft ground, each named for a bundled level, in the agreed shape', () => {
    const ids = files().map((f) => f.replace(/\.json$/, ''));
    expect(ids).toEqual(expect.arrayContaining(['cable-stays', 'soft-ground']));
    for (const id of ids) {
      expect(LEVELS.map((l) => l.id), `${id} is a bundled level`).toContain(id);
      for (const k of read(id)) {
        expect(Object.keys(k).sort(), `${id}: ${k.name}`).toEqual(['by', 'cost', 'design', 'found', 'name']);
        expect(k.found).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(typeof k.name === 'string' && typeof k.by === 'string' && k.name.length > 0).toBe(true);
      }
    }
  });

  it('AC-M15-01: each known design loads, costs exactly its stored cost, and passes the margin on its level or one of its restricted runs', () => {
    for (const f of files()) {
      const id = f.replace(/\.json$/, '');
      const level = byId(LEVELS, id) as LevelSpec;
      for (const k of read(id)) {
        const d = designOf(level, k.design);
        expect(costOf(level, d), `${id}: ${k.name} cost`).toBe(k.cost);
        const where = (['level', ...runsFor(id)] as const).filter((ref) => knownDesignCost(level, ref, d) !== null);
        expect(where.length, `${id}: ${k.name} passes somewhere`).toBeGreaterThan(0);
      }
    }
  });

  it('AC-M15-01: Cable stays has the play-test wood truss: $5,604, no cables, passing on the level and without cables', () => {
    const level = byId(LEVELS, 'cable-stays') as LevelSpec;
    const truss = read('cable-stays').find((k) => k.cost === 5604)!;
    expect(truss, 'the $5,604 truss').toBeDefined();
    const d = designOf(level, truss.design);
    expect(d.members.length).toBe(51);
    expect(d.members.some((m) => m.material === 'cable')).toBe(false);
    expect(knownDesignCost(level, 'level', d)).toBe(5604);
    expect(knownDesignCost(level, 'no-cable', d)).toBe(5604);
  });

  it('AC-M15-01: Soft ground has the reference ($2,245) and the old two-anchor wood truss ($1,821), which passes only on rock anchors', () => {
    const level = byId(LEVELS, 'soft-ground') as LevelSpec;
    const ks = read('soft-ground');
    const old = ks.find((k) => k.cost === 1821)!;
    expect(old, 'the old truss').toBeDefined();
    expect(old.design).toEqual(rawFixture('fragile').reference);
    const d = designOf(level, old.design);
    expect(knownDesignCost(level, 'level', d)).toBeNull();
    expect(knownDesignCost(level, 'rock-anchors', d)).toBe(1821);
    const ref = ks.find((k) => k.cost === 2245)!;
    expect(ref, 'the reference').toBeDefined();
    expect(ref.design).toEqual(starterRaw(2).reference);
  });
});

describe('AC-M15-02: calibration and restricted runs start from known designs', () => {
  it('AC-M15-02: Cable stays without cables, started from the wood truss, finds a checked design at or under $5,604', () => {
    const level = byId(LEVELS, 'cable-stays') as LevelSpec;
    const known = read('cable-stays').map((k) => designOf(level, k.design));
    const r = optimiseLevel(level, { ...runOptions(level, 'no-cable'), seed: 1, steps: 5, known });
    expect(r.best, 'a checked design').not.toBeNull();
    expect(r.best!.cost).toBeLessThanOrEqual(5604);
    expect(r.best!.design.members.some((m) => m.material === 'cable')).toBe(false);
  });

  it('AC-M15-02: with no known designs the optimiser gives exactly what it gave before', () => {
    const level = byId(LEVELS, 'first-crossing') as LevelSpec;
    const a = optimiseLevel(level, { seed: 3, steps: 20 });
    const b = optimiseLevel(level, { seed: 3, steps: 20, known: [] });
    expect(b).toEqual(a);
  });

  it('AC-M15-02: calibrate-check passes known designs only to results stored with fromKnown: true', () => {
    expect(knownStartsFor('cable-stays', {})).toEqual([]);
    expect(knownStartsFor('cable-stays', { fromKnown: false })).toEqual([]);
    expect(knownStartsFor('cable-stays', { fromKnown: true }).length).toBeGreaterThan(0);
    expect(knownStartsFor('first-crossing', { fromKnown: true })).toEqual([]);
  });

  it('AC-M15-02: optimize-level --write --restricted stores fromKnown: true on calibration and on each restricted result', () => {
    const dir = tempDir('m15-');
    const raw = JSON.parse(JSON.stringify(starterRaw(2)));
    writeLevels(dir, { 'soft-ground.json': raw });
    const w = npmScript('optimize-level', ['soft-ground', '--dir', dir, '--steps', '5', '--write', '--restricted'], 120_000);
    expect(w.status, w.stderr).toBe(0);
    const written = JSON.parse(fs.readFileSync(path.join(dir, 'soft-ground.json'), 'utf8'));
    expect(written.calibration.fromKnown).toBe(true);
    for (const v of Object.values(written.calibration.restricted)) expect((v as { fromKnown?: boolean }).fromKnown).toBe(true);
  });

  it('AC-M15-02: the schema accepts a boolean fromKnown, with the exact errors otherwise', () => {
    const raw = rawFixture('fx-medium') as Record<string, unknown> & { calibration: Record<string, unknown> };
    raw.calibration = { bestCost: 1821, design: raw.reference, seed: 1, steps: 30, optimiser: 1 };
    const cal = { ...raw.calibration, fromKnown: true };
    expect(validateLevel({ ...raw, calibration: cal })).toEqual([]);
    expect(validateLevel({ ...raw, calibration: { ...raw.calibration, fromKnown: 'yes' } })).toEqual(['calibration.fromKnown: must be true or false']);
    const run = { bestCost: null, design: null, seed: 1, steps: 5 };
    expect(validateLevel({ ...raw, calibration: { ...raw.calibration, restricted: { 'no-cable': { ...run, fromKnown: true } } } })).toEqual([]);
    expect(validateLevel({ ...raw, calibration: { ...raw.calibration, restricted: { 'no-cable': { ...run, fromKnown: 1 } } } })).toEqual(['calibration.restricted.no-cable.fromKnown: must be true or false']);
  });
});
