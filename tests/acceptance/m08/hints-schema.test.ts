// M8 acceptance: where hints live in level JSON and how they're checked (AC-M8-10), the starter levels' hints
// (AC-M8-11), and the four tiers' titles and the Hint button's label (AC-M8-01, as pure functions).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   Level JSON gains `hints?: { text: [string, string]; partial: string[] }`: text[0] is hint 1, text[1] hint 2;
//   `partial` lists the reference member IDs hint 3 shows; hint 4 is the whole reference. LevelSpec gains `hints?`.
//   LEVEL_SCHEMA_VERSION stays 2. A level with hints must have a reference.
//   src/core/level-schema.ts validateLevel(raw) reports, word for word:
//     hints isn't an object      'hints: must be { "text": [hint 1, hint 2], "partial": [reference member IDs] }'
//     no reference               "hints: hints 3 and 4 need a reference design"
//     text not a list of 2       "hints.text: must be a list of exactly 2 hints"
//     a blank or non-string text "hints.text[i]: must be a non-empty string"
//     a text over 240 characters "hints.text[i]: is N characters long (at most 240)"
//     partial not a non-empty list "hints.partial: must be a non-empty list of reference member IDs"
//     not a reference member     "hints.partial[i]: 'M99' is not a member of the reference"
//     listed twice               "hints.partial[i]: 'M4' is listed twice"   (i: the second listing)
//     every member listed        "hints.partial: must leave out at least one reference member (it lists all 15)"
//   loadLevel(raw) keeps `hints` as written; levels without hints (and v1 levels) load as before, with none.
//   src/learning/hints.ts (DOM-free): HINT_COUNT = 4; HINT_TITLES = ['Getting started', 'The core idea',
//     'Part of the solution', 'The full solution']; hintButtonLabel(revealed): "Hint (N left)", then "No more hints".
// Fixture levels/m8-help.json: First crossing's gap and 15-member reference, with hints (partial: 7 members).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { LEVEL_SCHEMA_VERSION, loadLevel, migrateLevel, validateLevel } from '../../../src/core/level-schema';
import { HINT_COUNT, HINT_TITLES, hintButtonLabel } from '../../../src/learning/hints';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { REPO_ROOT } from '../../support/repo';

type HintsJson = { text: unknown; partial: unknown };
type LevelJson = Record<string, unknown> & { hints?: unknown; reference?: { members: { id: string }[] } };
type LevelM8 = LevelSpec & { hints?: { text: [string, string]; partial: string[] } };

const fixture = (name: string): LevelJson => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels', name), 'utf8'));
const help = () => fixture('m8-help.json');
const GOOD = () => structuredClone(help().hints) as HintsJson;
const withHints = (hints: unknown): LevelJson => ({ ...help(), hints });
const ALL_15 = Array.from({ length: 15 }, (_, i) => `M${i + 1}`);

describe('AC-M8-10: hints in level JSON', () => {
  it('AC-M8-10: (fixture check) the help level is valid, and its reference has 15 members', () => {
    expect(validateLevel(help())).toEqual([]);
    expect(help().reference!.members.map((m) => m.id)).toEqual(ALL_15);
  });

  it('AC-M8-10: hints are optional; texts of exactly 240 characters pass; any strict subset of the reference passes', () => {
    const { hints: _h, ...without } = help();
    void _h;
    expect(validateLevel(without)).toEqual([]);
    expect(validateLevel(withHints({ text: ['x'.repeat(240), 'y'.repeat(240)], partial: ['M1'] }))).toEqual([]);
    expect(validateLevel(withHints({ text: ['One.', 'Two.'], partial: ALL_15.slice(0, 14) }))).toEqual([]);
  });

  const SHAPE = 'hints: must be { "text": [hint 1, hint 2], "partial": [reference member IDs] }';
  const TEXT = 'hints.text: must be a list of exactly 2 hints';
  const PARTIAL = 'hints.partial: must be a non-empty list of reference member IDs';
  const cases: [string, () => unknown, string][] = [
    ['hints as a string', () => 'Build in triangles.', SHAPE],
    ['hints as a list', () => ['One.', 'Two.'], SHAPE],
    ['hints as null', () => null, SHAPE],
    ['text as a string', () => ({ ...GOOD(), text: 'One.' }), TEXT],
    ['text of one hint', () => ({ ...GOOD(), text: ['One.'] }), TEXT],
    ['text of three hints', () => ({ ...GOOD(), text: ['One.', 'Two.', 'Three.'] }), TEXT],
    ['no text', () => ({ partial: ['M1'] }), TEXT],
    ['a text that is a number', () => ({ ...GOOD(), text: ['One.', 5] }), 'hints.text[1]: must be a non-empty string'],
    ['a text of only spaces', () => ({ ...GOOD(), text: ['One.', '    '] }), 'hints.text[1]: must be a non-empty string'],
    ['an empty text', () => ({ ...GOOD(), text: ['', 'Two.'] }), 'hints.text[0]: must be a non-empty string'],
    ['a text of 251 characters', () => ({ ...GOOD(), text: ['x'.repeat(251), 'Two.'] }), 'hints.text[0]: is 251 characters long (at most 240)'],
    ['a text of 300 characters', () => ({ ...GOOD(), text: ['One.', 'y'.repeat(300)] }), 'hints.text[1]: is 300 characters long (at most 240)'],
    ['partial as a string', () => ({ ...GOOD(), partial: 'M1' }), PARTIAL],
    ['an empty partial', () => ({ ...GOOD(), partial: [] }), PARTIAL],
    ['no partial', () => ({ text: ['One.', 'Two.'] }), PARTIAL],
    ['a partial member not in the reference', () => ({ ...GOOD(), partial: ['M1', 'M2', 'M99'] }), "hints.partial[2]: 'M99' is not a member of the reference"],
    ['a partial member listed twice', () => ({ ...GOOD(), partial: ['M1', 'M2', 'M4', 'M4'] }), "hints.partial[3]: 'M4' is listed twice"],
    ['a partial listing every member', () => ({ ...GOOD(), partial: ALL_15 }), 'hints.partial: must leave out at least one reference member (it lists all 15)'],
  ];
  for (const [what, hints, message] of cases) {
    it(`AC-M8-10: rejects ${what} with "${message}"`, () => {
      const l = withHints(hints());
      expect(validateLevel(l)).toEqual([message]);
      expect(() => loadLevel(l)).toThrow(message);
    });
  }

  it('AC-M8-10: a level with hints but no reference: "hints: hints 3 and 4 need a reference design"', () => {
    const l = help();
    delete l.reference;
    expect(validateLevel(l)).toEqual(['hints: hints 3 and 4 need a reference design']);
    expect(() => loadLevel(l)).toThrow('hints: hints 3 and 4 need a reference design');
  });

  it('AC-M8-10: loadLevel keeps hints as written', () => {
    const level = loadLevel(help()) as LevelM8;
    expect(level.hints).toEqual(help().hints);
  });

  it('AC-M8-10: a level without hints, and a v1 level fixture, still load, with no hints', () => {
    expect((loadLevel(fixture('m6-valid.json')) as LevelM8).hints).toBeUndefined();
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
  // The member lists proposed in the criteria's table, for sign-off with the wording.
  const PARTIAL: Record<string, string[]> = {
    'first-crossing': ['M1', 'M2', 'M5', 'M6', 'M7', 'M8', 'M13'],
    'soft-ground': ['M1', 'M2', 'M3', 'M4', 'M13', 'M14', 'M15'],
    'river-crossing': ALL_15,
  };

  it('AC-M8-11: First crossing, Soft ground and River crossing each have two text hints and a partial list, and pass the schema', () => {
    const starters = BUNDLED_LEVEL_JSON.slice(0, 3) as LevelJson[];
    expect(starters.map((l) => l.id)).toEqual(['first-crossing', 'soft-ground', 'river-crossing']);
    for (const raw of starters) {
      const id = String(raw.id);
      const h = raw.hints as { text: string[]; partial: string[] } | undefined;
      expect(h, `${id} has hints`).toBeDefined();
      expect(h!.text, id).toHaveLength(2);
      for (const t of h!.text) {
        expect(typeof t).toBe('string');
        expect(t.trim().length, `${id}: a text hint isn't blank`).toBeGreaterThan(0);
        expect(t.length, `${id}: "${t.slice(0, 30)}…" is at most 240 characters`).toBeLessThanOrEqual(240);
      }
      const refIds = raw.reference!.members.map((m) => m.id);
      expect(new Set(h!.partial).size, `${id}: no member twice`).toBe(h!.partial.length);
      for (const m of h!.partial) expect(refIds, `${id}: ${m} is a reference member`).toContain(m);
      expect(h!.partial.length, `${id}: hint 3 is part of the solution, not all of it`).toBeLessThan(refIds.length);
      expect([...h!.partial].sort(), `${id}: the proposed members`).toEqual([...PARTIAL[id]].sort());
      expect(validateLevel(migrateLevel(raw)), id).toEqual([]);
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
