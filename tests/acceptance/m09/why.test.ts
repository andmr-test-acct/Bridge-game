// M9 acceptance: the written explanation in the level (AC-M9-20), and "Why this works"'s facts from the static solver
// (AC-M9-15, the logic behind the browser test in why.spec.ts).
//
// Contract (docs/acceptance/M09-explanations.md, Conventions):
//   Level JSON gains `why?: string`: non-blank, at most 600 characters, and only with a `reference`.
//   LEVEL_SCHEMA_VERSION stays 2. validateLevel's errors, word for word:
//     "why: must be a non-empty string"   (not a string, or blank)
//     "why: is 640 characters long (at most 600)"
//     "why: needs a reference design"
//   src/learning/why.ts: whyFacts(level): WhyFacts | null (null without a reference), worked out from the reference
//   (with its piers bought) and the static solver's worst case:
//     WhyFacts = { facts: { kind: 'tension' | 'compression' | 'utilisation' | 'reaction'; id: string; text: string;
//                           value: number }[];
//                  highlighted: { members: string[]; anchors: string[] } }
//     tension      "Most tension: {material} member {id}, {force} kN."      the largest tension anywhere in the sweep
//     compression  "Most compression: {material} member {id}, {force} kN."
//     utilisation  "Highest load: member {id} at {u}% of its capacity, with the {vehicle}'s front wheels {p}% across."
//                  or, for a soil anchor, "soil anchor {id} at {u}% of its pull-out capacity" in place of the member part
//     reaction     "{id} pushes up {fy} kN and {left | right} {fx} kN", per anchor and bought pier, at the critical
//                  position; the sideways part left out under 0.05 kN.
//   `value`: kN (tension, compression, the reaction's fy) or a fraction (utilisation); within 0.05 kN or 0.5%.
//   `highlighted`: the members named in the facts, and a soil anchor named as the highest load.
//   src/render/solution-overlay.ts (beside M8's constants): GUIDE_HIGHLIGHT = '#ffd54f', GUIDE_HIGHLIGHT_EXTRA = 6,
//   GUIDE_HIGHLIGHT_RING_RADIUS = 11, GUIDE_HIGHLIGHT_RING_WIDTH = 3.5 (AC-M9-16, revised 2026-11-24).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { anchorsWithPiers, type LevelSpec } from '../../../src/core/level';
import { LEVEL_SCHEMA_VERSION, loadLevel, validateLevel } from '../../../src/core/level-schema';
import { whyFacts } from '../../../src/learning/why';
import { GUIDE_HIGHLIGHT, GUIDE_HIGHLIGHT_EXTRA, GUIDE_HIGHLIGHT_RING_RADIUS, GUIDE_HIGHLIGHT_RING_WIDTH } from '../../../src/render/solution-overlay';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../src/levels';
import { analyseDesign, deckFromDesign, levelVehicle, modelFromDesign } from '../../../src/physics/static/analyse';
import { envelope } from '../../../src/physics/static/envelope';
import { frontAxleX } from '../../../src/physics/static/vehicle-loads';
import { anchorIdsOf, kn, pct, pctAcrossAt } from '../../support/diagnosis';
import { REPO_ROOT } from '../../support/repo';
import { byId, STARTER_LEVEL_IDS } from '../../support/level-ids';

interface WhyFacts {
  facts: { kind: 'tension' | 'compression' | 'utilisation' | 'reaction'; id: string; text: string; value: number }[];
  highlighted: { members: string[]; anchors: string[] };
}
type LevelJson = Record<string, unknown>;

const fixture = (name: string): LevelJson => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels', name), 'utf8'));
/** A valid v2 level with a reference and no hints. */
const withRef = () => fixture('m8-reference.json');

// ---- AC-M9-20 ----

describe('AC-M9-20: the written explanation in the level', () => {
  it('AC-M9-20: why is optional; a non-blank text of up to 600 characters passes on a level with a reference', () => {
    expect(validateLevel(withRef()), 'fixture check').toEqual([]);
    expect(validateLevel({ ...withRef(), why: 'Triangles carry the load to the banks.' })).toEqual([]);
    expect(validateLevel({ ...withRef(), why: 'x'.repeat(600) })).toEqual([]);
    expect((loadLevel({ ...withRef(), why: 'Kept as written.' }) as LevelSpec & { why?: string }).why).toBe('Kept as written.');
  });

  const cases: [string, unknown, string][] = [
    ['a number', 5, 'why: must be a non-empty string'],
    ['an empty string', '', 'why: must be a non-empty string'],
    ['only spaces', '   ', 'why: must be a non-empty string'],
    ['a text of 640 characters', 'y'.repeat(640), 'why: is 640 characters long (at most 600)'],
    ['a text of 601 characters', 'y'.repeat(601), 'why: is 601 characters long (at most 600)'],
  ];
  for (const [what, why, message] of cases) {
    it(`AC-M9-20: rejects ${what} with "${message}"`, () => {
      const l = { ...withRef(), why };
      expect(validateLevel(l)).toEqual([message]);
      expect(() => loadLevel(l)).toThrow(message);
    });
  }

  it('AC-M9-20: a why without a reference: "why: needs a reference design"', () => {
    const l = { ...fixture('m6-valid.json'), why: 'Triangles.' };
    expect(fixture('m6-valid.json').reference, 'fixture check: no reference').toBeUndefined();
    expect(validateLevel(l)).toEqual(['why: needs a reference design']);
  });

  it('AC-M9-20: each starter level has a why of at most 600 characters; the schema version stays 2', () => {
    for (const raw of BUNDLED_LEVEL_JSON.slice(0, 3) as LevelJson[]) {
      const why = raw.why as string;
      expect(typeof why, `${String(raw.id)} has a why`).toBe('string');
      expect(why.trim().length).toBeGreaterThan(0);
      expect(why.length, String(raw.id)).toBeLessThanOrEqual(600);
      expect(validateLevel(raw), String(raw.id)).toEqual([]);
    }
    expect(LEVEL_SCHEMA_VERSION).toBe(2);
  });

  it('AC-M9-20: levels without why still load: a v1 level and a v2 level from before M9', () => {
    expect(loadLevel(fixture('m4-analysis.json')).id).toBe('m4-analysis');
    expect((loadLevel(withRef()) as LevelSpec & { why?: string }).why).toBeUndefined();
  });
});

// ---- AC-M9-15 (the facts, from the static solver) ----

describe('AC-M9-15: "Why this works"’s facts come from the static solver’s worst case on the reference', () => {
  it('AC-M9-15: a level without a reference has no facts', () => {
    expect(whyFacts(loadLevel(fixture('m6-valid.json')))).toBeNull();
  });

  for (let i = 0; i < 3; i++) {
    it(`AC-M9-15: ${['First crossing', 'Soft ground', 'River crossing'][i]}: most tension, most compression, the highest load and each support's reaction, matching the solver`, () => {
      const level = byId(LEVELS, STARTER_LEVEL_IDS[i]); // by ID (M11 decision 1)
      const ref = parseDesign(JSON.stringify(level.reference), { anchorIds: anchorIdsOf(level) });
      const w = whyFacts(level) as WhyFacts | null;
      expect(w).not.toBeNull();
      const kinds = (k: string) => w!.facts.filter((f) => f.kind === k);

      // Independently: the envelope over the reference, and the analysis at its critical position.
      const model = modelFromDesign(level, ref);
      const deck = deckFromDesign(level, ref);
      const vehicle = levelVehicle(level);
      const env = envelope(model, deck, vehicle);
      const material = (id: string) => ref.members.find((m) => m.id === id)!.material;
      const maxBy = (key: 'maxTension' | 'maxCompression') => Object.entries(env.members).reduce((best, [id, e]) => (e[key] > best.value ? { id, value: e[key] } : best), { id: '', value: -Infinity });

      for (const [kind, key, label] of [
        ['tension', 'maxTension', 'Most tension'],
        ['compression', 'maxCompression', 'Most compression'],
      ] as const) {
        const want = maxBy(key);
        const [fact] = kinds(kind);
        expect(kinds(kind), `one ${kind} fact`).toHaveLength(1);
        expect(fact.id).toBe(want.id);
        expect(Math.abs(fact.value - want.value), `${kind} value`).toBeLessThanOrEqual(0.05);
        expect(fact.text.toLowerCase()).toBe(`${label}: ${material(want.id)} member ${want.id}, ${kn(want.value)} kN.`.toLowerCase());
      }

      const worst = analyseDesign(level, ref, { loadCase: 'envelope' });
      const crit = worst.critical!;
      const [u] = kinds('utilisation');
      expect(kinds('utilisation')).toHaveLength(1);
      expect(u.id).toBe(crit.id);
      expect(Math.abs(u.value - crit.utilisation), 'utilisation value').toBeLessThanOrEqual(0.005);
      const p = pctAcrossAt(level, frontAxleX(deck, vehicle, worst.vehicleS!));
      const name = vehicle.name.toLowerCase();
      const item = crit.kind === 'anchor' ? `soil anchor ${crit.id} at ${pct(crit.utilisation)}% of its pull-out capacity` : `member ${crit.id} at ${pct(crit.utilisation)}% of its capacity`;
      expect(u.text).toBe(`Highest load: ${item}, with the ${name}'s front wheels ${p}% across.`);

      const supports = anchorsWithPiers(level, ref.piers).map((a) => a.id);
      expect(kinds('reaction').map((f) => f.id).sort(), 'one per anchor and bought pier').toEqual([...supports].sort());
      for (const f of kinds('reaction')) {
        const r = worst.reactions[f.id];
        expect(Math.abs(f.value - r.fy), `${f.id} fy`).toBeLessThanOrEqual(0.05);
        const sideways = Math.abs(r.fx) >= 0.05 ? ` and ${r.fx < 0 ? 'left' : 'right'} ${kn(r.fx)} kN` : '';
        expect(f.text.replace(/\.$/, '')).toBe(`${f.id} pushes up ${kn(r.fy)} kN${sideways}`);
      }

      const named = w!.facts.filter((f) => f.kind === 'tension' || f.kind === 'compression' || (f.kind === 'utilisation' && crit.kind === 'member')).map((f) => f.id);
      expect([...w!.highlighted.members].sort(), 'the members named in the facts are highlighted').toEqual([...new Set(named)].sort());
      expect(w!.highlighted.anchors, 'a soil anchor named as the highest load is ringed').toEqual(crit.kind === 'anchor' ? [crit.id] : []);
    });
  }
});

// ---- AC-M9-16 (the highlight's constants) ----

describe('AC-M9-16: the highlight on the guide (revised 2026-11-24 for M8 decisions 14 and 17)', () => {
  it('AC-M9-16: GUIDE_HIGHLIGHT #ffd54f, GUIDE_HIGHLIGHT_EXTRA 6 px, and the anchor ring’s GUIDE_HIGHLIGHT_RING_RADIUS 11 px and GUIDE_HIGHLIGHT_RING_WIDTH 3.5 px', () => {
    expect(GUIDE_HIGHLIGHT.toLowerCase()).toBe('#ffd54f');
    expect(GUIDE_HIGHLIGHT_EXTRA).toBe(6);
    expect(GUIDE_HIGHLIGHT_RING_RADIUS).toBe(11);
    expect(GUIDE_HIGHLIGHT_RING_WIDTH).toBe(3.5);
  });
});
