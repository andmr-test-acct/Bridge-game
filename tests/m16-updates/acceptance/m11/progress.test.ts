// Revised 2026-12-16 for M16 (AC-M11-16, AC-M16-07): River crossing keeps its terrain, road, build area, anchors and P1 (same ID and place), but gains slots P2 and P3 and an optimiser-made reference, so its slots beyond P1 and its reference IDs aren't compared.
// M11 acceptance: re-ordered levels stay open (AC-M11-15), and re-set thresholds don't re-score saved stars
// (AC-M11-16).
//
// Contract (docs/acceptance/M11-levels.md): src/storage/progress.ts's Progress.unlocked(id) is true for the first
// level, a level after one with at least ★ (M6), or a level that has saved stars itself, own or with help (new).
// Saved data keeps its shape (PROGRESS_VERSION 1); nothing is re-scored. The starter levels' geometry, anchor IDs
// and reference IDs don't change in M11, apart from Soft ground's 40 kN (M10, AC-M10-17); they're compared here
// with copies taken before M11 (tests/fixtures/levels/m11-before/l0n.json). The profile saved before M11 is
// tests/fixtures/progress/m11-before-m11.json.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../../src/core/design';
import { Editor } from '../../../../src/core/editor';
import type { LevelSpec } from '../../../../src/core/level';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../../src/levels';
import { Progress, PROGRESS_KEY, type StorageLike } from '../../../../src/storage/progress';
import { byId, STARTER_LEVEL_IDS } from '../../../support/level-ids';
import { PLAN_IDS, tenLevels } from '../../../support/m11';
import { REPO_ROOT } from '../../../support/repo';

const memory = (init: Record<string, string> = {}): StorageLike => {
  const data = new Map(Object.entries(init));
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
};
const profile = (levels: Record<string, unknown>) => memory({ [PROGRESS_KEY]: JSON.stringify({ version: 1, levels }) });
const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
type Rec = { stars: number; ownStars: number; assistedStars: number; hints: number; best: { stars: number; cost: number; design: Design } | null; last: Design | null };
const OLD_TEXT = read('tests/fixtures/progress/m11-before-m11.json');
const OLD = JSON.parse(OLD_TEXT) as { version: number; levels: Record<string, Rec> };
const before = (n: 1 | 2 | 3) => JSON.parse(read(`tests/fixtures/levels/m11-before/l0${n}.json`)) as LevelSpec & { reference: Design };
const ids = () => tenLevels(LEVELS).map((l) => l.id);

// ---- AC-M11-15 ----

describe('AC-M11-15: re-ordered levels stay open', () => {
  it('AC-M11-15: a level with saved stars of its own is open even when the level before it has none', () => {
    const p = new Progress(profile({ c: { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null } }), ['a', 'b', 'c', 'd']);
    expect(['a', 'b', 'c', 'd'].map((id) => p.unlocked(id)), 'a (first), b locked, c (its own stars), d (after c)').toEqual([true, false, true, true]);
  });

  it('AC-M11-15: stars earned with help count too', () => {
    const p = new Progress(profile({ c: { stars: 2, ownStars: 0, assistedStars: 2, hints: 4, best: null, last: null } }), ['a', 'b', 'c']);
    expect([p.unlocked('b'), p.unlocked('c')]).toEqual([false, true]);
  });

  it('AC-M11-15: (M6 still holds) a fresh profile opens only level 1, and ★ on a level opens the next', () => {
    const fresh = new Progress(memory(), ids());
    expect(ids().map((id) => fresh.unlocked(id))).toEqual(PLAN_IDS.map((_, i) => i === 0));
    const one = new Progress(profile({ 'first-crossing': { stars: 1, best: null, last: null } }), ids());
    expect([one.unlocked('wider-gap'), one.unlocked('stronger-stuff')]).toEqual([true, false]);
  });

  it('AC-M11-15: a player who passed Soft ground and River crossing as levels 2 and 3 finds them open as 4 and 5; Stronger stuff stays locked', () => {
    const p = new Progress(memory({ [PROGRESS_KEY]: OLD_TEXT }), ids());
    expect(ids().indexOf('soft-ground'), 'fixture check: Soft ground is level 4').toBe(3);
    expect(ids().indexOf('river-crossing'), 'fixture check: River crossing is level 5').toBe(4);
    expect(p.unlocked('first-crossing')).toBe(true);
    expect(p.unlocked('wider-gap'), 'level 2: after First crossing’s ★').toBe(true);
    expect(p.unlocked('stronger-stuff'), 'level 3: locked until Wider gap is passed').toBe(false);
    expect(p.unlocked('soft-ground'), 'level 4: its own saved stars').toBe(true);
    expect(p.unlocked('river-crossing'), 'level 5: its own saved stars (with help)').toBe(true);

    const passed = new Progress(profile({ ...OLD.levels, 'wider-gap': { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null } }), ids());
    expect(passed.unlocked('stronger-stuff'), 'passing Wider gap opens Stronger stuff').toBe(true);
  });
});

// ---- AC-M11-16 ----

describe('AC-M11-16: re-set thresholds don’t re-score saved stars', () => {
  it('AC-M11-16: (fixture check) the profile is from before M11: version 1, with stars and best designs on the starter levels; the starter levels are now re-calibrated', () => {
    expect(OLD.version).toBe(1);
    expect(Object.keys(OLD.levels)).toEqual([...STARTER_LEVEL_IDS]);
    for (const id of STARTER_LEVEL_IDS) {
      const raw = byId(BUNDLED_LEVEL_JSON as { id: string; calibration?: unknown }[], id);
      expect(raw.calibration, `${id} is re-calibrated (AC-M11-05)`).toBeDefined();
    }
  });

  it('AC-M11-16: ownStars, assistedStars, stars and best are unchanged after loading, and the profile isn’t rewritten', () => {
    tenLevels(LEVELS);
    for (const id of STARTER_LEVEL_IDS) expect(byId(BUNDLED_LEVEL_JSON as { id: string; calibration?: unknown }[], id).calibration, `fixture check: ${id} re-calibrated`).toBeDefined();
    const store = memory({ [PROGRESS_KEY]: OLD_TEXT });
    const p = new Progress(store, ids());
    for (const [id, rec] of Object.entries(OLD.levels)) {
      expect([p.ownStars(id), p.assistedStars(id), p.stars(id)], `${id}: stars`).toEqual([rec.ownStars, rec.assistedStars, rec.stars]);
      expect(p.best(id), `${id}: best`).toEqual(rec.best);
      expect(p.last(id), `${id}: last`).toEqual(rec.last);
    }
    expect(JSON.parse(store.getItem(PROGRESS_KEY)!), 'nothing is re-scored or rewritten').toEqual(OLD);
  });

  it('AC-M11-16: the starter levels keep their geometry, anchor IDs and reference IDs; only Soft ground’s anchors change, to 40 kN', () => {
    tenLevels(LEVELS);
    STARTER_LEVEL_IDS.forEach((id, i) => {
      const was = before((i + 1) as 1 | 2 | 3);
      const now = byId(BUNDLED_LEVEL_JSON as (LevelSpec & { reference: Design })[], id);
      const places = (l: { pierSlots?: { id: string; x: number; y: number }[] }) => (l.pierSlots ?? []).filter((s) => id !== 'river-crossing' || s.id === 'P1').map((s) => [s.id, s.x, s.y]);
      expect([now.terrain, now.road, now.buildArea, now.gridSpacing, places(now)], `${id}: geometry`).toEqual([was.terrain, was.road, was.buildArea, was.gridSpacing, places(was)]);
      const anchor = (a: LevelSpec['anchors'][number]) => ({ ...a, capacity: undefined });
      // Revised 2026-12-16 (M15): Soft ground gains A3 and A4 and goes to 32 kN, and its reference gains members. The old
      // anchors and reference IDs are kept (they come first), so saved designs still load.
      expect(now.anchors.slice(0, was.anchors.length).map(anchor), `${id}: anchors`).toEqual(was.anchors.map(anchor));
      for (const a of now.anchors) if (a.type === 'soil') expect(a.capacity, `${id} ${a.id}`).toBe(id === 'soft-ground' ? 32 : 40);
      if (id === 'river-crossing') return; // the reference is the optimiser's (M16)
      expect(now.reference.joints.map((j) => j.id).slice(0, was.reference.joints.length), `${id}: reference joint IDs`).toEqual(was.reference.joints.map((j) => j.id));
      expect(now.reference.members.map((m) => m.id).slice(0, was.reference.members.length), `${id}: reference member IDs`).toEqual(was.reference.members.map((m) => m.id));
    });
  });

  it('AC-M11-16: every saved last and best design still loads on its level (AC-M6-15)', () => {
    tenLevels(LEVELS);
    for (const [id, rec] of Object.entries(OLD.levels)) {
      const level = byId(LEVELS, id);
      for (const [what, d] of [
        ['last', rec.last],
        ['best', rec.best?.design ?? null],
      ] as const) {
        if (!d) continue;
        const e = new Editor(level);
        expect(() => e.loadDesign(JSON.stringify(d)), `${id}: the ${what} design loads`).not.toThrow();
        expect(e.design.members.map((m) => m.id), `${id}: the ${what} design, as saved`).toEqual(d.members.map((m) => m.id));
      }
    }
  });
});
