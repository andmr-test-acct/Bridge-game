// M18a1 unit tests for the pack registry's edges that the acceptance tests don't reach (the acceptance tests are in
// tests/acceptance/m18/). Uses the shipped packs: the world pack has no levels yet.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { expandReference, loadLevel } from '../../../src/core/level-schema';
import { ALL_LEVELS, PACKS, levelOpen, packLabelOf, packOf, packOpen, packProgress } from '../../../src/levels/packs';
import { lessonsFor } from '../../../src/validation/lessons';
import { runsFor } from '../../../src/validation/restricted';
import { Progress } from '../../../src/storage/progress';
import { compactLevelJson } from '../../../tools/lib/strip-calibration';
import { loadEntries, packProblems } from '../../../tools/lib/levels';
import { REPO_ROOT } from '../../support/repo';

const fresh = () => new Progress(null, ALL_LEVELS.map((l) => l.id));
const design = { schemaVersion: 1 as const, joints: [], members: [] };

describe('the registry with the shipped packs', () => {
  it('the world pack is registered with its nine levels, so ALL_LEVELS is the ten and then those nine', () => { // M18d2 revision
    expect(PACKS.map((p) => [p.id, p.levels.length])).toEqual([['main', 10], ['world', 9]]); // M18d2 revision
    expect(ALL_LEVELS).toHaveLength(19); // M18d2 revision
    expect(ALL_LEVELS.slice(10).map((l) => l.id)).toEqual(['stone-arch', 'covered-truss', 'stone-viaduct', 'tied-arch', 'railway-truss', 'steel-arch', 'cable-stayed', 'cantilever', 'suspension']); // M18d2 revision
  });

  it('packLabelOf: null for a main level and an unknown ID', () => {
    expect(packLabelOf(ALL_LEVELS[0].id)).toBeNull();
    expect(packLabelOf('no-such-level')).toBeNull();
  });

  it('a level that is in no pack is never open, and a main level follows today’s rule', () => {
    const p = fresh();
    expect(levelOpen('no-such-level', p)).toBe(false);
    expect(levelOpen(ALL_LEVELS[0].id, p)).toBe(true);
    expect(levelOpen(ALL_LEVELS[1].id, p)).toBe(false);
    p.recordResult(ALL_LEVELS[0].id, { stars: 1, cost: 1, design });
    expect(levelOpen(ALL_LEVELS[1].id, p)).toBe(true);
  });

  it('packProgress counts main levels with a star; the main pack is always open with no progress line', () => {
    const p = fresh();
    expect(packProgress(PACKS[0], p)).toBeNull();
    expect(packOpen(PACKS[0], p)).toBe(true);
    expect(packProgress(PACKS[1], p)).toEqual({ have: 0, need: 8 });
    expect(packOpen(PACKS[1], p)).toBe(false);
    expect(packOf(ALL_LEVELS[3].id)?.id).toBe('main');
  });

  it('lessonsFor and runsFor keep the main tables’ rows, and are empty for an unknown level', () => {
    expect(lessonsFor('stronger-stuff')).toHaveLength(1);
    expect(lessonsFor('no-such-level')).toEqual([]);
    expect(runsFor('stronger-stuff')).toEqual(['no-steel']);
    expect(runsFor('no-such-level')).toEqual([]);
  });
});

describe('compactLevelJson and expandReference: edges', () => {
  const level = (reference: unknown) => JSON.stringify({ id: 'x', calibration: { bestCost: 1 }, reference });

  it('a reference the compact form can’t carry stays in the full form (extra keys, an unknown material, a space in an ID)', () => {
    const joint = { id: 'J1', x: 1, y: 2 };
    const member = { id: 'M1', a: 'A1', b: 'J1', material: 'road' };
    for (const ref of [
      { schemaVersion: 1, joints: [joint], members: [member], origin: 'solution' },
      { schemaVersion: 1, joints: [{ ...joint, note: 'x' }], members: [member] },
      { schemaVersion: 1, joints: [joint], members: [{ ...member, material: 'plastic' }] },
      { schemaVersion: 1, joints: [{ ...joint, id: 'J 1' }], members: [member] },
      { schemaVersion: 2, joints: [joint], members: [member] },
    ]) {
      const out = JSON.parse(compactLevelJson(level(ref))) as { reference: unknown; calibration?: unknown };
      expect(out.reference).toEqual(ref);
      expect(out).not.toHaveProperty('calibration');
    }
  });

  it('a level with no reference, or text that isn’t a JSON object, passes through (after the calibration strip)', () => {
    expect(JSON.parse(compactLevelJson(JSON.stringify({ id: 'x', calibration: 1 })))).toEqual({ id: 'x' });
    expect(compactLevelJson('{ nope')).toBe('{ nope');
    expect(compactLevelJson('[1]')).toBe('[1]');
  });

  it('expandReference returns anything that isn’t a compact reference as it came', () => {
    for (const raw of [null, 3, [], { id: 'x' }, { reference: 4 }, { reference: { joints: [], members: [] } }, { reference: { j: 1, m: [] } }]) expect(expandReference(raw)).toBe(raw);
  });

  it('a pier list and a joint-less member survive the round trip', () => {
    const ref = { schemaVersion: 1, joints: [{ id: 'J1', x: 1, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'P2', material: 'steel' }, { id: 'M2', a: 'J1', b: 'P2', material: 'wood' }], piers: ['P2'] };
    const back = (expandReference(JSON.parse(compactLevelJson(level(ref)))) as { reference: unknown }).reference;
    expect(back).toEqual(ref);
  });
});

describe('packProblems and loadEntries', () => {
  it('the shipped packs have no problems', () => expect(packProblems()).toEqual([]));

  it('a level with no `pack` field in a pack other than main is a mismatch (the default is "main")', () => {
    const raw = { id: 'a-level' };
    const pack = { ...PACKS[1], raw: [raw], levels: [] };
    expect(packProblems([PACKS[0], pack])).toEqual([`a-level: pack: "main" doesn't match the pack it's listed in ("world")`]);
  });

  it('a level listed twice in one pack names that pack twice', () => {
    const raw = { id: 'a-level', pack: 'world' };
    const pack = { ...PACKS[1], raw: [raw, raw], levels: [] };
    expect(packProblems([pack]).some((p) => p.includes('is used in more than one pack (world, world)'))).toBe(true);
  });

  it('loadEntries({ pack: "world" }) finds the nine world levels; an unknown pack is refused', () => { // M18d2 revision
    expect(loadEntries({ pack: 'world' }).map((e) => (e.raw as { id: string }).id)).toEqual(['stone-arch', 'covered-truss', 'stone-viaduct', 'tied-arch', 'railway-truss', 'steel-arch', 'cable-stayed', 'cantilever', 'suspension']); // M18d2 revision
    expect(() => loadEntries({ pack: 'nowhere' })).toThrow('no pack with the id');
  });

  it('level files are found in sub-folders of src/levels (so a pack’s folder is covered)', async () => {
    const dir = path.join(REPO_ROOT, 'src/levels/zz-unit-test-pack');
    fs.mkdirSync(dir, { recursive: true });
    const raw = { ...(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l01.json'), 'utf8')) as object), id: 'zz-sub-level', pack: 'world' };
    try {
      fs.writeFileSync(path.join(dir, 'zz-sub-level.json'), JSON.stringify(raw));
      (globalThis as { __bridgePackOverrides?: unknown }).__bridgePackOverrides = { world: [raw] };
      vi.resetModules();
      const tools = await import('../../../tools/lib/levels');
      const [entry] = tools.loadEntries({ pack: 'world' });
      expect(entry.index).toBe(1);
      expect(entry.file).toBe(path.join(dir, 'zz-sub-level.json'));
      expect(entry.text).toBe(JSON.stringify(raw));
    } finally {
      delete (globalThis as { __bridgePackOverrides?: unknown }).__bridgePackOverrides;
      vi.resetModules();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('loadLevel reads a compact reference', () => {
    const text = fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l01.json'), 'utf8');
    const full = loadLevel(JSON.parse(text));
    const compact = loadLevel(JSON.parse(compactLevelJson(text)));
    expect(compact.reference).toEqual(full.reference);
  });
});
