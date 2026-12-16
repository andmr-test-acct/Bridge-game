// Revised 2026-12-16 for M16 (AC-M11-04): Heavy river's reference is all wood, with no cable, so level 8 is exempt from "hint 3 shows the key material"; its hint 3 shows the piers instead (AC-M16-14, M16b).
// M11 acceptance: ten levels in the planned order (AC-M11-01), materials (AC-M11-02), vehicles (AC-M11-03), every level
// complete (AC-M11-04), each "Why this works" names its lesson (AC-M11-19), and `pack` and `tags` (AC-M11-20).
//
// Contract (docs/acceptance/M11-levels.md; the plan table is in tests/support/m11.ts):
//   src/levels/index.ts: LEVELS and BUNDLED_LEVEL_JSON hold the ten levels in play order: first-crossing, wider-gap,
//     stronger-stuff, soft-ground, river-crossing, cable-stays, marsh, heavy-river, the-canyon, last-crossing. New
//     files are named by ID (src/levels/wider-gap.json …); l01 to l03 keep their names (decision 2).
//   Level JSON gains `pack?: string` and `tags?: string[]` (decision 5); LEVEL_SCHEMA_VERSION stays 2. validateLevel's
//   errors, word for word:
//     'pack: must be a lower-case name such as "main"'                 (letters, digits, hyphens; starts with a letter)
//     "tags: must be a list of 1 to 4 tags"
//     'tags[1]: must be a lower-case word, such as "truss"'            (letters and hyphens)
//     "tags[2]: 'wood' is listed twice"
//   Every bundled level has pack "main", tags naming its terrain, difficulty, hints, a reference and a why.
//   Hint 3 is partialIds(level) (M8, src/learning/solution.ts): the first third, or `hints.partial`.
// Terrain is checked from the level data, as AC-M11-01 defines it (tests/support/m11.ts, TERRAIN).
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../../src/core/level';
import { LEVEL_SCHEMA_VERSION, loadLevel, validateLevel } from '../../../../src/core/level-schema';
import { firstThirdIds, partialIds } from '../../../../src/learning/solution';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../../src/levels';
import { PLAN, PLAN_IDS, roadLevelAnchors, roadY, span, tenLevels, TERRAIN, totalMass } from '../../../support/m11';
import { starterRaw, type Raw } from '../../../support/validation';

const levels = () => tenLevels(LEVELS) as LevelSpec[];
const raws = () => tenLevels(BUNDLED_LEVEL_JSON as Raw[]) as (Raw & { hints?: { text: string[]; partial?: string[] }; why?: string; tags?: unknown; pack?: unknown; difficulty?: unknown })[];
const materialsOf = (l: LevelSpec) => [...l.materials].sort();

// ---- AC-M11-01 ----

describe('AC-M11-01: ten levels, in the planned order', () => {
  it('AC-M11-01: LEVELS has exactly the ten levels, in the order and with the IDs and names of the table, each in pack "main"', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(PLAN_IDS);
    expect(LEVELS.map((l) => l.name)).toEqual(PLAN.map((p) => p.name));
    expect(BUNDLED_LEVEL_JSON.map((r) => (r as Raw).id)).toEqual(PLAN_IDS);
    for (const r of raws()) expect(r.pack, String(r.id)).toBe('main');
  });

  it('AC-M11-01: each level’s terrain, from its data: rock, soft soil, river or canyon, as in the table', () => {
    const ls = levels();
    PLAN.forEach((p, i) => {
      for (const t of p.terrain) expect(TERRAIN[t](ls[i]), `level ${p.n} (${p.id}) is ${t}`).toBe(true);
    });
  });

  it('AC-M11-01: the spans: 8 m (levels 1 and 4), 12 to 14 m (2 and 3), 16 to 20 m (5 to 8), 24 m or more (9 and 10)', () => {
    const ls = levels();
    PLAN.forEach((p, i) => {
      const s = span(ls[i]);
      expect(s, `level ${p.n} (${p.id}): ${s} m`).toBeGreaterThanOrEqual(p.span.min - 1e-9);
      expect(s, `level ${p.n} (${p.id}): ${s} m`).toBeLessThanOrEqual(p.span.max + 1e-9);
    });
  });

  it('AC-M11-01: every level has a pinned anchor and a roller at road level, one on each bank', () => {
    for (const l of levels()) {
      const at = (x: number) => roadLevelAnchors(l).filter((a) => Math.abs(a.x - x) <= 1e-6);
      const [near, far] = [at(l.road!.start.x), at(l.road!.end.x)];
      expect(near.length, `${l.id}: an anchor where the road meets the near bank`).toBe(1);
      expect(far.length, `${l.id}: and the far bank`).toBe(1);
      expect([near[0].support ?? 'pin', far[0].support ?? 'pin'].sort(), `${l.id}: a pin and a roller`).toEqual(['pin', 'roller']);
      expect(near[0].y).toBeCloseTo(roadY(l), 9);
    }
  });
});

// ---- AC-M11-02 ----

describe('AC-M11-02: materials arrive in order and stay', () => {
  it('AC-M11-02: levels 1 and 2 allow road and wood; 3 to 5 add steel; 6 to 10 add cable', () => {
    const ls = levels();
    PLAN.forEach((p, i) => expect(materialsOf(ls[i]), `level ${p.n} (${p.id})`).toEqual([...p.materials].sort()));
  });

  it('AC-M11-02: once a material is allowed, every later level allows it', () => {
    const ls = levels();
    for (let i = 1; i < ls.length; i++) for (const m of ls[i - 1].materials) expect(ls[i].materials, `${ls[i].id} keeps ${m}`).toContain(m);
  });
});

// ---- AC-M11-03 ----

describe('AC-M11-03: vehicles get heavier', () => {
  it('AC-M11-03: the car on 1 to 3, the truck on 4 to 7, the heavy truck on 8 and 9, and two trucks on 10', () => {
    const ls = levels();
    PLAN.forEach((p, i) => expect(ls[i].vehicles, `level ${p.n} (${p.id})`).toEqual(p.vehicles));
  });

  it('AC-M11-03: the total vehicle mass never goes down; no bundled level has vehicleChoice', () => {
    const ls = levels();
    for (let i = 1; i < ls.length; i++) expect(totalMass(ls[i].vehicles ?? []), `${ls[i - 1].id} → ${ls[i].id}`).toBeGreaterThanOrEqual(totalMass(ls[i - 1].vehicles ?? []));
    for (const l of ls) expect(l.vehicleChoice ?? false, l.id).toBe(false);
  });
});

// ---- AC-M11-04 ----

describe('AC-M11-04: every level is complete', () => {
  it('AC-M11-04: two text hints, a reference, a why, a difficulty and tags', () => {
    for (const r of raws()) {
      const id = String(r.id);
      expect(r.hints?.text, `${id}: two text hints`).toHaveLength(2);
      for (const t of r.hints!.text) expect(t.trim().length, `${id}: a text hint isn't blank`).toBeGreaterThan(0);
      expect(r.reference, `${id}: a reference (hint 4)`).toBeTruthy();
      expect(typeof r.why === 'string' && r.why.trim().length > 0 && r.why.length <= 600, `${id}: a why (AC-M9-20)`).toBe(true);
      expect(Number.isInteger(r.difficulty), `${id}: a difficulty`).toBe(true);
      expect(Array.isArray(r.tags) && (r.tags as unknown[]).length >= 1 && (r.tags as unknown[]).length <= 4, `${id}: 1 to 4 tags`).toBe(true);
      for (const t of r.tags as unknown[]) expect(t, `${id}: a lower-case word`).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(validateLevel(r), id).toEqual([]);
    }
  });

  it('AC-M11-04: hint 3 is the first third, or an override listing fewer than half the reference’s members', () => {
    const ls = levels();
    raws().forEach((r, i) => {
      const l = ls[i];
      const refMembers = (r.reference as { members: unknown[] }).members.length;
      const shown = partialIds(l);
      expect(shown, `${l.id}: hint 3`).not.toBeNull();
      if (r.hints!.partial) expect(r.hints!.partial.length, `${l.id}: the override lists fewer than half of ${refMembers}`).toBeLessThan(refMembers / 2);
      else expect(shown, `${l.id}: the first third`).toEqual(firstThirdIds(l));
      expect(shown!.length, `${l.id}: hint 3 shows something`).toBeGreaterThan(0);
    });
  });

  it('AC-M11-04: hint 3 shows the key material: a steel member on level 3, a cable on levels 6 to 10; River crossing keeps the first third', () => {
    const ls = levels();
    PLAN.forEach((p, i) => {
      const key = p.n === 3 ? 'steel' : p.n >= 6 ? 'cable' : null;
      if (!key) return;
      if (p.id === 'heavy-river') return; // exempt (M16): its hint 3 shows the piers instead
      const ref = (BUNDLED_LEVEL_JSON[i] as { reference: { members: { id: string; material: string }[] } }).reference;
      const shown = new Set(partialIds(ls[i]) ?? []);
      expect(ref.members.some((m) => shown.has(m.id) && m.material === key), `level ${p.n} (${p.id}): hint 3 shows ${key}`).toBe(true);
      // Where the first third doesn't, the level has an override.
      const third = new Set(firstThirdIds(ls[i]));
      if (!ref.members.some((m) => third.has(m.id) && m.material === key)) expect((BUNDLED_LEVEL_JSON[i] as Raw & { hints: { partial?: unknown } }).hints.partial, `${p.id}: an override`).toBeDefined();
    });
    // Decision 6: River crossing's hint 3 keeps the automatic first third.
    const river = raws()[4];
    expect(river.id).toBe('river-crossing');
    expect(river.hints!.partial, 'River crossing has no override').toBeUndefined();
  });
});

// ---- AC-M11-19 ----

describe('AC-M11-19: each "Why this works" fits its level', () => {
  it('AC-M11-19: each why names its level’s lesson word: triangle, deep, steel, light, pier, cable, rock, steel, hang, rock', () => {
    expect(PLAN.map((p) => p.lesson)).toEqual(['triangle', 'deep', 'steel', 'light', 'pier', 'cable', 'rock', 'steel', 'hang', 'rock']);
    raws().forEach((r, i) => expect(String(r.why).toLowerCase(), `level ${i + 1} (${String(r.id)})`).toContain(PLAN[i].lesson));
  });
});

// ---- AC-M11-20 ----

describe('AC-M11-20: pack and tags in the level JSON', () => {
  const base = () => {
    const raw = starterRaw(1);
    delete raw.pack;
    delete raw.tags;
    return raw;
  };

  it('AC-M11-20: (fixture check) both are optional: a level without them loads; LEVEL_SCHEMA_VERSION stays 2', () => {
    expect(validateLevel(base())).toEqual([]);
    expect(loadLevel(base()).id).toBe('first-crossing');
    expect(LEVEL_SCHEMA_VERSION).toBe(2);
  });

  it('AC-M11-20: valid values pass: pack "main" or "pack-2", tags of 1 to 4 lower-case words', () => {
    for (const pack of ['main', 'pack-2', 'a']) expect(validateLevel({ ...base(), pack }), pack).toEqual([]);
    for (const tags of [['truss'], ['truss', 'wood'], ['rock', 'truss', 'wood', 'soft-soil']]) expect(validateLevel({ ...base(), tags }), tags.join()).toEqual([]);
  });

  for (const pack of ['Main', '2main', 'my pack', 'main_1', '', 5, null]) {
    it(`AC-M11-20: pack ${JSON.stringify(pack)}: 'pack: must be a lower-case name such as "main"'`, () => {
      expect(validateLevel({ ...base(), pack })).toEqual(['pack: must be a lower-case name such as "main"']);
      expect(() => loadLevel({ ...base(), pack })).toThrow('pack: must be a lower-case name such as "main"');
    });
  }

  for (const tags of [[], ['a', 'b', 'c', 'd', 'e'], 'truss', null]) {
    it(`AC-M11-20: tags ${JSON.stringify(tags)}: "tags: must be a list of 1 to 4 tags"`, () => {
      expect(validateLevel({ ...base(), tags })).toEqual(['tags: must be a list of 1 to 4 tags']);
    });
  }

  for (const bad of ['Wood', 'steel2', 'two words', '', 7]) {
    it(`AC-M11-20: a tag ${JSON.stringify(bad)}: 'tags[1]: must be a lower-case word, such as "truss"'`, () => {
      expect(validateLevel({ ...base(), tags: ['truss', bad] })).toEqual(['tags[1]: must be a lower-case word, such as "truss"']);
    });
  }

  it("AC-M11-20: a repeated tag: \"tags[2]: 'wood' is listed twice\"", () => {
    expect(validateLevel({ ...base(), tags: ['wood', 'rock', 'wood'] })).toEqual(["tags[2]: 'wood' is listed twice"]);
  });

  it('AC-M11-20: among the bundled levels, pack is "main" and tags include the terrain: rock, soil, river or canyon', () => {
    raws().forEach((r, i) => {
      expect(r.pack, String(r.id)).toBe('main');
      const tags = r.tags as string[];
      expect(tags, `${String(r.id)} names its terrain`).toContain(PLAN[i].tag);
      expect(tags.filter((t) => ['rock', 'soil', 'river', 'canyon'].includes(t)).length, String(r.id)).toBeGreaterThanOrEqual(1);
    });
  });
});
