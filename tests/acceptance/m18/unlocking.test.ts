// M18a1 acceptance: the second pack opens after 8 stars in the first; unlocking inside a pack; older saves (AC-M18-02).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a1)):
//   src/levels/packs.ts: packOpen(pack, progress), levelOpen(levelId, progress), packProgress(pack, progress) -> { have, need } | null.
//   src/storage/progress.ts: Progress#unlockedIn(order, id) (today's rule over `order`); unlocked(id) is unlockedIn(levelIds, id).
//   The save is unchanged (key 'bridge-game.progress', version 1). Saves are tests/fixtures/progress/m18-*.json, one per table row.
//   The fixture pack `world` (world-fixture-1, world-fixture-2) comes from globalThis.__bridgePackOverrides (tests/support/m18-node.ts).
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { clearPackOverrides, memoryStorage, withFixturePack } from './support/m18-node';
import { savedProgress } from '../../support/m18-packs';
import { PLAN_IDS } from '../../support/m11';
import { REPO_ROOT } from '../../support/repo';

afterEach(() => clearPackOverrides());

const text = (name: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/progress', `${name}.json`), 'utf8');

/** Today's rule for the main ten, worked out here from the stars alone (AC-M6, AC-M11-15). */
const expectedMainOpen = (stars: (id: string) => number, i: number): boolean => i === 0 || stars(PLAN_IDS[i - 1]) >= 1 || stars(PLAN_IDS[i]) >= 1;

// Revised 2026-12-19 (a test-defect fix, the user agreed): `load` takes a save's NAME and reads its text; it passed the name to the storage.
async function load(save: string | null) {
  const m = await withFixturePack();
  const progress = new m.progress.Progress(memoryStorage(save === null ? undefined : text(save)), m.packs.ALL_LEVELS.map((l) => l.id));
  const [main, world] = m.packs.PACKS;
  return { ...m, p: progress, main, world };
}

const ROWS: { name: string; save: string | null; open: boolean; have: number; world2Open: boolean }[] = [
  { name: 'none (fresh)', save: null, open: false, have: 0, world2Open: false },
  { name: 'stars on main levels 1 to 7', save: 'm18-stars-1-to-7', open: false, have: 7, world2Open: false },
  { name: 'stars on main levels 1 to 8', save: 'm18-stars-1-to-8', open: true, have: 8, world2Open: false },
  { name: 'stars on main levels 3 to 10 (8 levels, not 1 or 2)', save: 'm18-stars-3-to-10', open: true, have: 8, world2Open: false },
  { name: 'stars on 7 main levels and on world-fixture-2', save: 'm18-stars-7-and-world-2', open: false, have: 7, world2Open: true },
  { name: 'a save made before M18 with all ten starred', save: 'm18-before-m18-all-ten', open: true, have: 10, world2Open: false },
];

describe('AC-M18-02: the second pack opens after 8 stars in the first', () => {
  it('AC-M18-02: fixture check: the saves hold what their names say', () => {
    const stars = (n: string) =>
      Object.entries(savedProgress(n).levels)
        .filter(([, r]) => Number(r.stars) >= 1)
        .map(([id]) => id);
    expect(stars('m18-stars-1-to-7')).toEqual(PLAN_IDS.slice(0, 7));
    expect(stars('m18-stars-1-to-8')).toEqual(PLAN_IDS.slice(0, 8));
    expect(stars('m18-stars-3-to-10')).toEqual(PLAN_IDS.slice(2, 10));
    expect(stars('m18-stars-7-and-world-2')).toEqual([...PLAN_IDS.slice(0, 7), 'world-fixture-2']);
    expect(stars('m18-before-m18-all-ten')).toEqual(PLAN_IDS);
    expect(stars('m18-fresh')).toEqual([]);
  });

  for (const row of ROWS) {
    it(`AC-M18-02: ${row.name}: world is ${row.open ? 'open' : 'closed'} and have is ${row.have}, need 8`, async () => {
      const { packs, p, main, world } = await load(row.save);
      expect(world.levels.map((l) => l.id), 'fixture check: the world pack has the two fixture levels').toEqual(['world-fixture-1', 'world-fixture-2']);
      expect(packs.packOpen(main, p), 'a pack with opensWhen null is always open').toBe(true);
      expect(packs.packOpen(world, p)).toBe(row.open);
      expect(packs.packProgress(world, p)).toEqual({ have: row.have, need: 8 });
      expect(packs.packProgress(main, p), 'null for an always-open pack').toBeNull();
      // Inside the pack: the first level is open with the pack; a level with stars of its own is always open.
      expect(packs.levelOpen('world-fixture-1', p), 'first level of the pack').toBe(row.open);
      expect(packs.levelOpen('world-fixture-2', p), 'second level, needs a star on the first (or its own)').toBe(row.world2Open);
    });
  }

  it('AC-M18-02: the main pack’s unlocking is exactly today’s for every row: unlocked(id) and levelOpen(id) agree with the old rule', async () => {
    for (const row of ROWS) {
      const { packs, p } = await load(row.save);
      PLAN_IDS.forEach((id, i) => {
        const today = expectedMainOpen((x) => p.stars(x), i);
        expect(p.unlocked(id), `${row.name}: unlocked(${id})`).toBe(today);
        expect(packs.levelOpen(id, p), `${row.name}: levelOpen(${id})`).toBe(today);
      });
    }
  });

  it('AC-M18-02: any eight count, with or without help; levels 9 and 10 count if starred but are never needed', async () => {
    const { packs, world, progress } = await load(null);
    const p = new progress.Progress(memoryStorage(), packs.ALL_LEVELS.map((l) => l.id));
    const design = { schemaVersion: 1 as const, joints: [], members: [] };
    // Seven levels starred with help, the eighth on its own: the pack opens only at the eighth.
    PLAN_IDS.slice(0, 7).forEach((id) => p.recordResult(id, { stars: 1, cost: 1, design: design as never, assisted: true }));
    expect(packs.packOpen(world, p)).toBe(false);
    expect(packs.packProgress(world, p)).toEqual({ have: 7, need: 8 });
    p.recordResult(PLAN_IDS[9], { stars: 2, cost: 1, design: design as never }); // Last crossing, though level 8 and 9 have none
    expect(packs.packProgress(world, p)).toEqual({ have: 8, need: 8 });
    expect(packs.packOpen(world, p), 'with help counts, and level 10 counts').toBe(true);
    p.recordResult(PLAN_IDS[8], { stars: 1, cost: 1, design: design as never });
    expect(packs.packProgress(world, p)).toEqual({ have: 9, need: 8 });
  });

  it('AC-M18-02: inside an open pack, a star on the first level opens the second; stars of its own keep a level open when the pack is closed', async () => {
    const { packs, p, world, progress } = await load('m18-stars-1-to-8');
    expect(packs.levelOpen('world-fixture-2', p)).toBe(false);
    p.recordResult('world-fixture-1', { stars: 1, cost: 1, design: { schemaVersion: 1, joints: [], members: [] } as never });
    expect(packs.levelOpen('world-fixture-2', p)).toBe(true);
    // Own stars with a closed pack (AC-M11-15's rule, carried over to every pack).
    const closed = new progress.Progress(memoryStorage(text('m18-stars-7-and-world-2')), packs.ALL_LEVELS.map((l) => l.id));
    expect(packs.packOpen(world, closed)).toBe(false);
    expect(packs.levelOpen('world-fixture-2', closed)).toBe(true);
    expect(packs.levelOpen('world-fixture-1', closed)).toBe(false);
  });

  it('AC-M18-02: Progress#unlockedIn applies today’s rule to the order it is given', async () => {
    const { p } = await load('m18-stars-1-to-7');
    const order = ['b', 'a', 'c'];
    expect(p.unlockedIn(order, 'b'), 'the first of the order is open').toBe(true);
    expect(p.unlockedIn(order, 'a'), 'needs a star on b').toBe(false);
    expect(p.unlockedIn(['first-crossing', 'wider-gap', 'x'], 'x'), 'wider-gap has a star in this save').toBe(true);
    expect(p.unlockedIn(['x', 'y', 'cable-stays', 'z'], 'z'), 'the one before (cable-stays) has a star').toBe(true);
    expect(p.unlockedIn(['x', 'y', 'the-canyon', 'z'], 'z'), 'the-canyon has none').toBe(false);
    expect(p.unlockedIn(['x', 'y'], 'unknown-id')).toBe(false);
  });
});

describe('AC-M18-02: older saves', () => {
  it('AC-M18-02: a save written before M18 loads with every star, hint count, best and last design unchanged', async () => {
    const raw = text('m11-before-m11'); // M11's profile, also written before M18 (read here to compare; `load` takes the save's name)
    const saved = JSON.parse(raw) as { levels: Record<string, { stars: number; ownStars: number; assistedStars: number; hints: number; best: unknown; last: unknown }> };
    const { p } = await load('m11-before-m11');
    const ids = Object.keys(saved.levels);
    expect(ids.length, 'fixture check: the save has records').toBeGreaterThan(0);
    for (const id of ids) {
      const r = saved.levels[id];
      expect(p.stars(id), `${id} stars`).toBe(r.stars);
      expect(p.ownStars(id), `${id} ownStars`).toBe(r.ownStars ?? r.stars);
      expect(p.assistedStars(id), `${id} assistedStars`).toBe(r.assistedStars ?? 0);
      expect(p.hintsRevealed(id), `${id} hints`).toBe(r.hints ?? 0);
      expect(p.best(id), `${id} best`).toEqual(r.best ?? null);
      expect(p.last(id), `${id} last`).toEqual(r.last ?? null);
    }
  });

  it('AC-M18-02: records for IDs the game doesn’t know are kept, and saving adds no new top-level keys', async () => {
    const base = savedProgress('m18-stars-1-to-7');
    const withUnknown = { ...base, levels: { ...base.levels, 'a-future-level': { stars: 2, ownStars: 2, assistedStars: 0, hints: 1, best: null, last: null } } };
    const store = memoryStorage(JSON.stringify(withUnknown));
    const m = await withFixturePack();
    const p = new m.progress.Progress(store, m.packs.ALL_LEVELS.map((l) => l.id));
    expect(p.stars('a-future-level')).toBe(2);
    p.revealHint('first-crossing'); // any change saves
    const after = JSON.parse(store.data.get('bridge-game.progress')!) as { version: number; levels: Record<string, { stars: number; hints: number }> };
    expect(after.levels['a-future-level']).toMatchObject({ stars: 2, hints: 1 });
    expect(Object.keys(after).sort()).toEqual(['levels', 'version']);
    expect(after.version).toBe(1);
  });
});
