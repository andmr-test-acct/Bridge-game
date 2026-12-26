// M18b2 acceptance: the world levels' hints are in plain English (AC-M18-55). Logic only.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-55):
//   tests/fixtures/m18/wording-b2.json is the ONE file holding every new word. The words are final (2026-12-23: new players found
//   the plain style easier). To change one, ask the user, then change it there and in the level file; these tests then follow.
//   src/levels/world/{stone-arch,stone-viaduct,railway-truss}.json have `hints.text` and `hints.why` exactly as in it; the Railway
//   truss has its `description`, `why` and card words from it too (the card's drawing is the draft's).
// tests/fixtures/m18/stone-levels-before-b2.json holds a hash of everything but the hints in each stone level, taken before M18b2.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { loadFixture } from '../../support/game';
import { shippedRaw, trussDraft, wordingB2, type Json, type Words } from './support/m18b2';

const before = loadFixture<{ hashes: Record<string, string> }>('m18/stone-levels-before-b2.json').hashes;
const IDS = ['stone-arch', 'stone-viaduct', 'railway-truss'] as const;
const BANNED = /\b(chord|strut|truss|trusses|deck|stays|hanger|buckle|buckling|tension|compression|capacity|capacities|kN|anchor|moment)(s|es)?\b/i;
const hintsOf = (id: string) => shippedRaw(id).hints as { text: string[]; why?: string[] };

const stable = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(stable).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v)
          .sort()
          .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
          .join(',')}}`
      : JSON.stringify(v);

describe('AC-M18-55: the world levels’ words', () => {
  it('AC-M18-55: (fixture check) the wording file covers the three world levels, with two hints and two Whys each', () => {
    const w = wordingB2() as Record<string, Words>;
    expect(Object.keys(w).sort()).toEqual([...IDS].sort());
    for (const id of IDS) expect([w[id].hints.text.length, w[id].hints.why.length], id).toEqual([2, 2]);
  });

  for (const id of IDS) {
    it(`AC-M18-55: ${id}: hints 1 and 2 and each hint’s Why read exactly as in the wording file`, () => {
      const h = hintsOf(id);
      expect(h.text).toEqual(wordingB2()[id].hints.text);
      expect(h.why).toEqual(wordingB2()[id].hints.why);
    });

    it(`AC-M18-55: ${id}: no engineering word in a hint ("truss" may be explained once in a Why); a hint at most 240 characters, a Why at most 160`, () => {
      const h = hintsOf(id);
      expect(h.why, 'two Whys').toHaveLength(2);
      for (const t of h.text) {
        expect(t.length, t).toBeLessThanOrEqual(240);
        expect(t.match(BANNED)?.[0] ?? null, `an engineering word in: ${t}`).toBeNull();
      }
      for (const t of h.why!) expect(t.length, t).toBeLessThanOrEqual(160);
      const inWhys = h.why!.join(' ').match(new RegExp(BANNED.source, 'gi')) ?? [];
      expect(inWhys.filter((x) => !/^truss/i.test(x))).toEqual([]);
      expect(inWhys.length, '"truss" at most once').toBeLessThanOrEqual(1);
    });
  }

  it('AC-M18-55: the Railway truss’s level note, "Why this works" and card words read as in the wording file', () => {
    const raw = shippedRaw('railway-truss');
    const w = wordingB2()['railway-truss'];
    expect(raw.description).toBe(w.description);
    expect(raw.why).toBe(w.why);
    const picture = (trussDraft().card as Json).picture;
    expect(raw.card).toEqual({ ...w.card, picture });
  });

  it('AC-M18-55: (guard, passes before M18b2) nothing but the hints changes in the two stone levels', () => {
    for (const id of ['stone-arch', 'stone-viaduct']) {
      const raw = shippedRaw(id);
      delete raw.hints;
      delete raw.engineerCost; // M17a revision (AC-M17-34): a new field
      raw.why = String(raw.why).replace('only a little when stretched', 'only a little when pulled'); // M23 revision (AC-M23-93; the user agreed 2026-12-26): one word
      expect(createHash('sha256').update(stable(raw)).digest('hex').slice(0, 16), id).toBe(before[id]);
    }
  });
});
