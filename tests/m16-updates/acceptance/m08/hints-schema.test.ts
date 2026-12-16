// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
// M8 acceptance: where hints live in level JSON and how they're checked (AC-M8-10), the starter levels' hints
// (AC-M8-11), and the four tiers' titles and the Hint button's label (AC-M8-01, as pure functions).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   Level JSON gains `hints?: { text: [string, string]; partial?: string[] }`: text[0] is hint 1, text[1] hint 2;
//   `partial`, if given, overrides hint 3; without it hint 3 is the first third of the span (decision 12): every
//   reference member whose midpoint x (pier tops included) lies from a = road.start.x to a + (b − a) / 3
//   (b = road.end.x), both ends included, within 1e-9 m. Hint 4 is the whole reference. LevelSpec gains `hints?`.
//   LEVEL_SCHEMA_VERSION stays 2. A level with hints must have a reference.
//   src/core/level-schema.ts validateLevel(raw) reports, word for word (numbers to at most 2 decimal places):
//     hints isn't an object      'hints: must be { "text": [hint 1, hint 2], "partial"?: [reference member IDs] }'
//     no reference               "hints: hints 3 and 4 need a reference design"
//     text not a list of 2       "hints.text: must be a list of exactly 2 hints"
//     a blank or non-string text "hints.text[i]: must be a non-empty string"
//     a text over 240 characters "hints.text[i]: is N characters long (at most 240)"
//     no partial, empty third    "hints: the first third of the span (x 0 to 2.67) has no reference members; list them in hints.partial"
//     no partial, all in third   "hints: the first third of the span (x 0 to 2.67) takes in every reference member; list a smaller part in hints.partial"
//     partial not a non-empty list "hints.partial: must be a non-empty list of reference member IDs (or left out, for the first third of the span)"
//     not a reference member     "hints.partial[i]: 'M99' is not a member of the reference"
//     listed twice               "hints.partial[i]: 'M4' is listed twice"   (i: the second listing)
//     half or more               "hints.partial: must list fewer than half of the reference members (it lists 8 of 15)"
//   loadLevel(raw) keeps `hints` as written; levels without hints (and v1 levels) load as before, with none.
//   src/learning/hints.ts (DOM-free): HINT_COUNT = 4; HINT_TITLES = ['Getting started', 'The core idea',
//     'Part of the solution', 'The full solution']; hintButtonLabel(revealed): "Hint (N left)", then "No more hints".
//   src/learning/solution.ts: firstThirdIds(level): string[] (reference order); partialIds(level): string[] | null.
// Fixture levels/m8-help.json: First crossing's gap (road x 0 to 8) and 15-member reference, with two text hints and
// no override, so hint 3 is M1, M5, M6, M7 and M13.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../../src/core/level';
import { LEVEL_SCHEMA_VERSION, loadLevel, migrateLevel, validateLevel } from '../../../../src/core/level-schema';
import { HINT_COUNT, HINT_TITLES, hintButtonLabel } from '../../../../src/learning/hints';
import { firstThirdIds, partialIds } from '../../../../src/learning/solution';
import { LEVELS_FROZEN as LEVELS, BUNDLED_JSON_FROZEN as BUNDLED_LEVEL_JSON } from '../../../support/m16-frozen';
import { REPO_ROOT } from '../../../support/repo';
import { byId, starterLevelsOf } from '../../../support/level-ids';

type Ref = { schemaVersion: 1; joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[] };
type LevelJson = Record<string, unknown> & { hints?: unknown; reference?: Ref };
type LevelM8 = LevelSpec & { hints?: { text: [string, string]; partial?: string[] } };

const fixture = (name: string): LevelJson => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels', name), 'utf8'));
const help = () => fixture('m8-help.json');
const TEXT_OK = ['One.', 'Two.'];
const withHints = (hints: unknown, l = help()): LevelJson => ({ ...l, hints });
/** The help level with only some of its reference members (and every joint, so none is left dangling). */
const keeping = (ids: string[]): LevelJson => {
  const l = help();
  l.reference = { ...l.reference!, members: l.reference!.members.filter((m) => ids.includes(m.id)) };
  return l;
};
const ALL_15 = Array.from({ length: 15 }, (_, i) => `M${i + 1}`);
const FIRST_THIRD = ['M1', 'M5', 'M6', 'M7', 'M13'];

describe('AC-M8-10: hints in level JSON', () => {
  it('AC-M8-10: (fixture check) the help level is valid, with 15 reference members, two texts and no override', () => {
    expect(validateLevel(help())).toEqual([]);
    expect(help().reference!.members.map((m) => m.id)).toEqual(ALL_15);
    expect(Object.keys(help().hints as object)).toEqual(['text']);
  });

  it('AC-M8-10: without an override, hint 3 is the first third of the span: members whose midpoint is from x 0 to 2.67', () => {
    const level = loadLevel(help());
    expect(firstThirdIds(level)).toEqual(FIRST_THIRD);
    expect(partialIds(level)).toEqual(FIRST_THIRD);
  });

  it('AC-M8-10: the first third includes a midpoint exactly at a third, but not one just past it, nor one left of the road’s start', () => {
    const l = help();
    const ref = l.reference!;
    ref.joints.push({ id: 'X1', x: 8 / 3 + 2 / 3, y: 1 }, { id: 'X2', x: 2.6667 * 2 - 2, y: -1 }, { id: 'X3', x: -1, y: -1 });
    ref.members.push(
      { id: 'E1', a: 'J1', b: 'X1', material: 'wood' }, // midpoint x = 8/3: at the end of the first third
      { id: 'E2', a: 'J1', b: 'X2', material: 'wood' }, // midpoint x = 2.6667: just past it
      { id: 'E3', a: 'A3', b: 'X3', material: 'wood' }, // midpoint x = −0.5: on the near bank
    );
    expect(validateLevel(l), 'fixture check: still a valid level').toEqual([]);
    const ids = firstThirdIds(loadLevel(l));
    expect(ids).toEqual([...FIRST_THIRD, 'E1']);
  });

  it('AC-M8-10: hints are optional; texts of exactly 240 characters pass; an override of fewer than half the members passes', () => {
    const { hints: _h, ...without } = help();
    void _h;
    expect(validateLevel(without)).toEqual([]);
    expect(validateLevel(withHints({ text: ['x'.repeat(240), 'y'.repeat(240)] }))).toEqual([]);
    expect(validateLevel(withHints({ text: TEXT_OK, partial: ['M3'] }))).toEqual([]);
    expect(validateLevel(withHints({ text: TEXT_OK, partial: ALL_15.slice(0, 7) })), '7 of 15 is fewer than half').toEqual([]);
    const over = loadLevel(withHints({ text: TEXT_OK, partial: ['M4', 'M2'] }));
    expect(partialIds(over), 'the override, as written').toEqual(['M4', 'M2']);
  });

  it('AC-M8-10: with an override, the first third isn’t checked', () => {
    const l = keeping(['M3', 'M4', 'M8', 'M9', 'M10', 'M11', 'M12', 'M14', 'M15']); // nothing left in the first third
    expect(validateLevel(withHints({ text: TEXT_OK, partial: ['M3'] }, l))).toEqual([]);
  });

  const SHAPE = 'hints: must be { "text": [hint 1, hint 2], "partial"?: [reference member IDs] }';
  const TEXT = 'hints.text: must be a list of exactly 2 hints';
  const PARTIAL = 'hints.partial: must be a non-empty list of reference member IDs (or left out, for the first third of the span)';
  const cases: [string, () => LevelJson, string][] = [
    ['hints as a string', () => withHints('Build in triangles.'), SHAPE],
    ['hints as a list', () => withHints(['One.', 'Two.']), SHAPE],
    ['hints as null', () => withHints(null), SHAPE],
    ['text as a string', () => withHints({ text: 'One.' }), TEXT],
    ['text of one hint', () => withHints({ text: ['One.'] }), TEXT],
    ['text of three hints', () => withHints({ text: ['One.', 'Two.', 'Three.'] }), TEXT],
    ['no text', () => withHints({ partial: ['M1'] }), TEXT],
    ['a text that is a number', () => withHints({ text: ['One.', 5] }), 'hints.text[1]: must be a non-empty string'],
    ['a text of only spaces', () => withHints({ text: ['One.', '    '] }), 'hints.text[1]: must be a non-empty string'],
    ['an empty text', () => withHints({ text: ['', 'Two.'] }), 'hints.text[0]: must be a non-empty string'],
    ['a text of 251 characters', () => withHints({ text: ['x'.repeat(251), 'Two.'] }), 'hints.text[0]: is 251 characters long (at most 240)'],
    ['a text of 300 characters', () => withHints({ text: ['One.', 'y'.repeat(300)] }), 'hints.text[1]: is 300 characters long (at most 240)'],
    [
      'no override and an empty first third',
      () => keeping(['M3', 'M4', 'M8', 'M9', 'M10', 'M11', 'M12', 'M14', 'M15']),
      'hints: the first third of the span (x 0 to 2.67) has no reference members; list them in hints.partial',
    ],
    [
      'no override and a first third that takes in every member',
      () => keeping(FIRST_THIRD),
      'hints: the first third of the span (x 0 to 2.67) takes in every reference member; list a smaller part in hints.partial',
    ],
    ['partial as a string', () => withHints({ text: TEXT_OK, partial: 'M1' }), PARTIAL],
    ['an empty partial', () => withHints({ text: TEXT_OK, partial: [] }), PARTIAL],
    ['a partial member not in the reference', () => withHints({ text: TEXT_OK, partial: ['M1', 'M2', 'M99'] }), "hints.partial[2]: 'M99' is not a member of the reference"],
    ['a partial member listed twice', () => withHints({ text: TEXT_OK, partial: ['M1', 'M2', 'M3', 'M4', 'M4'] }), "hints.partial[4]: 'M4' is listed twice"],
    ['a partial of 8 of 15 members', () => withHints({ text: TEXT_OK, partial: ALL_15.slice(0, 8) }), 'hints.partial: must list fewer than half of the reference members (it lists 8 of 15)'],
    ['a partial of every member', () => withHints({ text: TEXT_OK, partial: ALL_15 }), 'hints.partial: must list fewer than half of the reference members (it lists 15 of 15)'],
  ];
  for (const [what, level, message] of cases) {
    it(`AC-M8-10: rejects ${what} with "${message}"`, () => {
      const l = level();
      expect(validateLevel(l)).toEqual([message]);
      expect(() => loadLevel(l)).toThrow(message);
    });
  }

  it('AC-M8-10: the criteria’s example of a duplicate, "hints.partial[3]: \'M4\' is listed twice"', () => {
    expect(validateLevel(withHints({ text: TEXT_OK, partial: ['M1', 'M2', 'M4', 'M4'] }))).toEqual(["hints.partial[3]: 'M4' is listed twice"]);
  });

  it('AC-M8-10: a level with hints but no reference: "hints: hints 3 and 4 need a reference design"', () => {
    const l = help();
    delete l.reference;
    expect(validateLevel(l)).toEqual(['hints: hints 3 and 4 need a reference design']);
    expect(() => loadLevel(l)).toThrow('hints: hints 3 and 4 need a reference design');
  });

  it('AC-M8-10: the span’s numbers are given to at most 2 decimal places, trailing zeros dropped', () => {
    // River crossing's road runs x 0 to 16, so its first third ends at 5.33; with only the right-hand truss left,
    // the first third is empty. Revised 2026-11-29 (M11): River crossing is found by its ID, since it is level 5 now.
    const raw = structuredClone(byId(BUNDLED_LEVEL_JSON as { id: string }[], 'river-crossing')) as unknown as LevelJson;
    raw.hints = { text: TEXT_OK };
    raw.reference = { ...raw.reference!, members: raw.reference!.members.filter((m) => Number(m.id.slice(1)) >= 16) };
    expect(validateLevel(raw)).toEqual(['hints: the first third of the span (x 0 to 5.33) has no reference members; list them in hints.partial']);
  });

  it('AC-M8-10: loadLevel keeps hints as written', () => {
    expect((loadLevel(help()) as LevelM8).hints).toEqual(help().hints);
    const over = withHints({ text: TEXT_OK, partial: ['M2'] });
    expect((loadLevel(over) as LevelM8).hints).toEqual({ text: TEXT_OK, partial: ['M2'] });
  });

  it('AC-M8-10: a level without hints, and a v1 level fixture, still load, with no hints', () => {
    const plain = loadLevel(fixture('m6-valid.json'));
    expect((plain as LevelM8).hints).toBeUndefined();
    expect(partialIds(plain)).toBeNull();
    const v1 = fixture('m4-analysis.json');
    expect(v1.schemaVersion, 'fixture check: a version 1 level').toBe(1);
    const up = loadLevel(v1) as LevelM8;
    expect(up.id).toBe('m4-analysis');
    expect(up.hints).toBeUndefined();
  });

  it('AC-M8-10: the level schema version stays 2', () => {
    expect(LEVEL_SCHEMA_VERSION).toBe(2);
    expect((migrateLevel(help()) as { schemaVersion: number }).schemaVersion).toBe(2);
  });
});

describe('AC-M8-11: the starter levels have their hints', () => {
  // The members the criteria list for hint 3, checked against the reference designs in src/levels/l0N.json.
  const PARTIAL: Record<string, string[]> = {
    'first-crossing': ['M1', 'M5', 'M6', 'M7', 'M13'],
    // Revised 2026-12-16 (M15): the reference gained a braced strut from each lower anchor; the left one is in the first third.
    'soft-ground': ['M1', 'M5', 'M6', 'M7', 'M13', 'M16', 'M17', 'M18'],
    'river-crossing': ['M1', 'M2', 'M3', 'M5', 'M6', 'M7', 'M8', 'M9', 'M13', 'M14'],
  };

  it('AC-M8-11: First crossing, Soft ground and River crossing each have two text hints and no override, and pass the schema', () => {
    const starters = starterLevelsOf(BUNDLED_LEVEL_JSON) as LevelJson[]; // by ID (M11 decision 1)
    expect(starters.map((l) => l.id)).toEqual(['first-crossing', 'soft-ground', 'river-crossing']);
    for (const raw of starters) {
      const id = String(raw.id);
      const h = raw.hints as { text: string[]; partial?: unknown } | undefined;
      expect(h, `${id} has hints`).toBeDefined();
      expect(h!.text, id).toHaveLength(2);
      for (const t of h!.text) {
        expect(typeof t).toBe('string');
        expect(t.trim().length, `${id}: a text hint isn't blank`).toBeGreaterThan(0);
        expect(t.length, `${id}: "${t.slice(0, 30)}…" is at most 240 characters`).toBeLessThanOrEqual(240);
      }
      expect(h!.partial, `${id}: no override, so hint 3 is the first third`).toBeUndefined();
      expect(validateLevel(migrateLevel(raw)), id).toEqual([]);
    }
  });

  it('AC-M8-11: hint 3 on each starter level is the members listed in the criteria', () => {
    for (const level of starterLevelsOf(LEVELS)) {
      expect(firstThirdIds(level), level.id).toEqual(PARTIAL[level.id]);
      expect(partialIds(level), level.id).toEqual(PARTIAL[level.id]);
    }
  });
});

describe('AC-M8-01: the four tiers and the Hint button label', () => {
  it('AC-M8-01: four hints, titled "Getting started", "The core idea", "Part of the solution" and "The full solution"', () => {
    expect(HINT_COUNT).toBe(4);
    expect(HINT_TITLES).toEqual(['Getting started', 'The core idea', 'Part of the solution', 'The full solution']);
  });

  it('AC-M8-01: "Hint (4 left)" counts down to "Hint (1 left)", then "No more hints"', () => {
    expect([0, 1, 2, 3, 4].map((n) => hintButtonLabel(n))).toEqual(['Hint (4 left)', 'Hint (3 left)', 'Hint (2 left)', 'Hint (1 left)', 'No more hints']);
  });
});
