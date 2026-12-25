// M19b1 acceptance: the ten main levels' hints are in plain English (AC-M19-10).
//
// Contract (docs/acceptance/M19-usability.md, "M19b"; wording docs/ideas/m19b-hint-wording.md):
//   src/levels/<main level>.json   `hints` gains `why`: [why 1, why 2], each a non-empty string of at most 160 characters.
//   src/core/level-schema.ts       validateLevel() accepts a level without `hints.why` (the world levels) and rejects one whose
//                                  `why` isn't exactly two non-empty strings within 160 characters, naming `hints.why` in the
//                                  error. loadLevel() keeps `hints.why`.
// tests/fixtures/m19/hint-wording.json is the approved wording, copied from the doc by script.
// tests/fixtures/m19/levels-before-m19b1.json holds a hash of everything else in each level file, taken before M19b1.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { loadFixture } from '../../support/game';

interface Raw {
  id: string;
  description: string;
  why?: string;
  hints: { text: string[]; why?: string[]; partial?: string[] };
}
const wording = loadFixture<{ levels: Record<string, { text: string[]; why: string[] }>; descriptions: Record<string, string> }>('m19/hint-wording.json');
const before = loadFixture<{ cableStaysWhy: string; hashes: Record<string, string> }>('m19/levels-before-m19b1.json');
const IDS = Object.keys(wording.levels);
const raws = BUNDLED_LEVEL_JSON as Raw[];
const raw = (id: string): Raw => {
  const l = raws.find((x) => x.id === id);
  if (!l) throw new Error(`no bundled level ${id}`);
  return l;
};

const BANNED = /\b(chord|strut|truss|trusses|deck|stays|hanger|buckle|buckling|tension|compression|capacity|capacities|kN|anchor|moment)(s|es)?\b/i;

/** JSON with every object's keys sorted, so only the content counts. */
const stable = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(stable).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v)
          .sort()
          .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
          .join(',')}}`
      : JSON.stringify(v);

describe('AC-M19-10: the ten main levels’ hints are in plain English', () => {
  it('AC-M19-10: (fixture check) the approved wording covers exactly the ten main levels and two descriptions', () => {
    expect(IDS.sort()).toEqual(raws.map((l) => l.id).sort());
    expect(Object.keys(wording.descriptions).sort()).toEqual(['first-crossing', 'wider-gap']); // M23 revision: Soft ground's is in tests/fixtures/m23/words.json (AC-M23-03)
  });

  for (const id of IDS) {
    it(`AC-M19-10: ${id}: hints 1 and 2 read exactly as approved`, () => {
      expect(raw(id).hints.text).toEqual(wording.levels[id].text);
    });

    it(`AC-M19-10: ${id}: each hint has its Why, word for word, at most 160 characters; no engineering word in the hints, which are at most 240`, () => {
      const h = raw(id).hints;
      expect(h.why, 'two Whys').toEqual(wording.levels[id].why);
      for (const t of h.why!) expect(t.length, t).toBeLessThanOrEqual(160);
      for (const t of h.text) {
        expect(t.length, t).toBeLessThanOrEqual(240);
        expect(t.match(BANNED)?.[0] ?? null, `an engineering word in: ${t}`).toBeNull();
      }
    });
  }

  it('AC-M19-10: these level descriptions read as approved', () => {
    for (const [id, text] of Object.entries(wording.descriptions)) expect(raw(id).description, id).toBe(text);
  });

  it('AC-M19-10: Cable stays’ "Why this works" says the triangles are along the road, not under it; nothing else in it changes', () => {
    expect(before.cableStaysWhy, 'fixture check: today’s text').toContain('the truss under the road can stay light');
    expect(raw('cable-stays').why).toBe(before.cableStaysWhy.replace('the truss under the road', 'the truss along the road'));
  });

  it('AC-M19-10: nothing else in a level file changes: geometry, budget, stars, references and calibration are as before (passes before M19b1: a guard)', () => {
    for (const l of raws) {
      const copy = structuredClone(l) as unknown as Record<string, unknown> & { hints: Record<string, unknown> };
      delete copy.description;
      delete copy.hints.text;
      delete copy.hints.why;
      if (l.id === 'cable-stays') delete copy.why;
      delete copy.engineerCost; // M17a revision (AC-M17-34): a new field
      expect(createHash('sha256').update(stable(copy)).digest('hex'), l.id).toBe(before.hashes[l.id]);
    }
  });
});

describe('AC-M19-10: the schema and `hints.why`', () => {
  const withWhy = (why: unknown): unknown => {
    const l = structuredClone(raw('first-crossing')) as unknown as { hints: Record<string, unknown> };
    delete l.hints.why;
    if (why !== undefined) l.hints.why = why;
    return l;
  };

  // Revised 2026-12-23 (the user: the world levels have a "Why?" from M18b2, AC-M18-55). `why` stays optional. // M18b2 revision
  it('AC-M19-10: a level without `why` is accepted (passes before M19b1: a guard)', () => { // M18b2 revision
    expect(validateLevel(withWhy(undefined))).toEqual([]);
    expect(WORLD_LEVEL_JSON.length, 'fixture check: there are world levels').toBeGreaterThan(0);
    for (const l of WORLD_LEVEL_JSON as Raw[]) {
      expect(l.hints.why, `${l.id} has two Whys`).toHaveLength(2); // M18b2 revision
      expect(validateLevel(l), l.id).toEqual([]);
    }
  });

  it('AC-M19-10: two non-empty texts of at most 160 characters are accepted and kept by loadLevel', () => {
    const why = ['x'.repeat(160), 'Two.'];
    expect(validateLevel(withWhy(why))).toEqual([]);
    expect((loadLevel(withWhy(why)).hints as { why?: string[] }).why).toEqual(why);
  });

  it.each([
    ['one text', ['One.']],
    ['three texts', ['One.', 'Two.', 'Three.']],
    ['an empty text', ['One.', '']],
    ['a text of only spaces', ['   ', 'Two.']],
    ['a number', ['One.', 2]],
    ['a string, not a list', 'One.'],
    ['a text of 161 characters', ['One.', 'y'.repeat(161)]],
  ])('AC-M19-10: `why` with %s is rejected', (_name, why) => {
    const errors = validateLevel(withWhy(why));
    expect(errors.length, 'an error').toBeGreaterThan(0);
    for (const e of errors) expect(e).toMatch(/^hints\.why/);
  });
});
