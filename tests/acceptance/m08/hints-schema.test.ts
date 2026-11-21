// M8 acceptance: where hints live in level JSON and how they're checked (AC-M8-10), the starter levels' hints
// (AC-M8-11), and the Hint button's label (AC-M8-01, as a pure function).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   Level JSON gains `hints?: string[]`: 1 to 3 hints, weakest first; each has a non-space character and is at most
//   240 characters long. LevelSpec gains `hints?: string[]`. LEVEL_SCHEMA_VERSION stays 2.
//   src/core/level-schema.ts validateLevel(raw) reports, in the M6 form "<path>: <message>":
//     not a list, an empty list or more than 3 hints   "hints: must be a list of 1 to 3 hints"
//     an entry that isn't a string, or is blank       "hints[i]: must be a non-empty string"
//     a hint that's too long                          "hints[i]: is N characters long (at most 240)"
//   loadLevel(raw) keeps the hints in order; levels without hints (and v1 levels) load as before, with none.
//   src/learning/hints.ts (DOM-free):
//     hintsOf(level: LevelSpec): string[]                 the level's hints in order ([] when it has none)
//     hintButtonLabel(revealed: number, total: number): string
//       "Hint (N left)" while N = total − revealed > 0, then "No more hints"
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { LEVEL_SCHEMA_VERSION, loadLevel, migrateLevel, validateLevel } from '../../../src/core/level-schema';
import { hintButtonLabel, hintsOf } from '../../../src/learning/hints';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../src/levels';
import { REPO_ROOT } from '../../support/repo';

type LevelJson = Record<string, unknown> & { hints?: unknown };
type LevelM8 = LevelSpec & { hints?: string[] };

const fixture = (name: string): LevelJson => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels', name), 'utf8'));
const withHints = (hints: unknown): LevelJson => ({ ...fixture('m6-valid.json'), hints });

describe('AC-M8-10: hints in level JSON', () => {
  it('AC-M8-10: hints are optional; 1, 2 or 3 hints pass, including one of exactly 240 characters', () => {
    expect(validateLevel(fixture('m6-valid.json')), 'fixture check: the base level is valid').toEqual([]);
    expect(validateLevel(withHints(['Build in triangles.']))).toEqual([]);
    expect(validateLevel(withHints(['One.', 'Two.']))).toEqual([]);
    expect(validateLevel(withHints(['One.', 'Two.', 'x'.repeat(240)]))).toEqual([]);
    expect(validateLevel(fixture('m8-help.json')), 'the M8 custom level').toEqual([]);
  });

  const LIST = 'hints: must be a list of 1 to 3 hints';
  const cases: [string, unknown, string][] = [
    ['a string instead of a list', 'Build in triangles.', LIST],
    ['an object instead of a list', { 1: 'Build in triangles.' }, LIST],
    ['an empty list', [], LIST],
    ['four hints', ['One.', 'Two.', 'Three.', 'Four.'], LIST],
    ['an entry that is a number', ['One.', 5], 'hints[1]: must be a non-empty string'],
    ['an entry that is null', ['One.', null, 'Three.'], 'hints[1]: must be a non-empty string'],
    ['an empty entry', ['', 'Two.'], 'hints[0]: must be a non-empty string'],
    ['an entry of only spaces', ['One.', '    '], 'hints[1]: must be a non-empty string'],
    ['a hint of 251 characters', ['One.', 'Two.', 'x'.repeat(251)], 'hints[2]: is 251 characters long (at most 240)'],
    ['a hint of 300 characters', ['y'.repeat(300)], 'hints[0]: is 300 characters long (at most 240)'],
  ];
  for (const [what, hints, message] of cases) {
    it(`AC-M8-10: rejects ${what} with "${message}"`, () => {
      const l = withHints(hints);
      expect(validateLevel(l)).toEqual([message]);
      expect(() => loadLevel(l)).toThrow(message);
    });
  }

  it('AC-M8-10: loadLevel keeps the hints in their order; hintsOf returns them', () => {
    const hints = ['Weakest.', 'Stronger.', 'Nearly the answer.'];
    const level = loadLevel(withHints(hints)) as LevelM8;
    expect(level.hints).toEqual(hints);
    expect(hintsOf(level)).toEqual(hints);
    const help = loadLevel(fixture('m8-help.json')) as LevelM8;
    expect(hintsOf(help)).toEqual(fixture('m8-help.json').hints);
  });

  it('AC-M8-10: a level without hints, and a v1 level fixture, still load, with no hints', () => {
    const plain = loadLevel(fixture('m6-valid.json')) as LevelM8;
    expect(plain.hints).toBeUndefined();
    expect(hintsOf(plain)).toEqual([]);
    const v1 = fixture('m4-analysis.json');
    expect(v1.schemaVersion, 'fixture check: a version 1 level').toBe(1);
    const up = loadLevel(v1) as LevelM8;
    expect(up.id).toBe('m4-analysis');
    expect(hintsOf(up)).toEqual([]);
  });

  it('AC-M8-10: the level schema version stays 2', () => {
    expect(LEVEL_SCHEMA_VERSION).toBe(2);
    expect((migrateLevel(withHints(['One.'])) as { schemaVersion: number }).schemaVersion).toBe(2);
  });
});

describe('AC-M8-11: the starter levels have hints', () => {
  it('AC-M8-11: First crossing, Soft ground and River crossing each have exactly 3 hints that pass the schema', () => {
    const starters = BUNDLED_LEVEL_JSON.slice(0, 3) as LevelJson[];
    expect(starters.map((l) => l.id)).toEqual(['first-crossing', 'soft-ground', 'river-crossing']);
    for (const raw of starters) {
      const hints = raw.hints as string[];
      expect(Array.isArray(hints), `${String(raw.id)} has a hints list`).toBe(true);
      expect(hints, String(raw.id)).toHaveLength(3);
      for (const h of hints) {
        expect(typeof h).toBe('string');
        expect(h.trim().length, `${String(raw.id)}: a hint isn't blank`).toBeGreaterThan(0);
        expect(h.length, `${String(raw.id)}: "${h.slice(0, 30)}…" is at most 240 characters`).toBeLessThanOrEqual(240);
      }
      expect(validateLevel(migrateLevel(raw)), String(raw.id)).toEqual([]);
    }
    for (const level of LEVELS.slice(0, 3)) expect(hintsOf(level), level.id).toEqual((BUNDLED_LEVEL_JSON[LEVELS.indexOf(level)] as LevelJson).hints);
  });
});

describe('AC-M8-01: the Hint button label', () => {
  // Assumes decision 6: each press reveals the next hint, so the label counts what is left.
  it('AC-M8-01: "Hint (3 left)", "Hint (2 left)", "Hint (1 left)", then "No more hints"', () => {
    expect([0, 1, 2, 3].map((n) => hintButtonLabel(n, 3))).toEqual(['Hint (3 left)', 'Hint (2 left)', 'Hint (1 left)', 'No more hints']);
    expect(hintButtonLabel(0, 1)).toBe('Hint (1 left)');
    expect(hintButtonLabel(1, 1)).toBe('No more hints');
    expect(hintButtonLabel(5, 3), 'a count above the level’s hints reads as all revealed (AC-M8-17)').toBe('No more hints');
  });
});
