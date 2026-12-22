// M19b1 revision, 2026-12-22: Soft ground's hint 2 no longer says "32 kN"; its Why under hint 1 does (AC-M19-10).
// M10 acceptance: `difficulty` and `calibration` in the level JSON (AC-M10-19), and the starter levels pass step 2,
// with Soft ground at 40 kN (AC-M10-17).
//
// Contract (docs/acceptance/M10-validation.md, Conventions):
//   Level JSON gains `difficulty?: number` (a whole number, 1 to 10) and
//   `calibration?: { bestCost: number; design: Design; seed: number; steps: number; optimiser: number }`.
//   LEVEL_SCHEMA_VERSION stays 2. validateLevel's errors, word for word:
//     "difficulty: must be a whole number from 1 to 10"
//     "calibration.bestCost: must be a cost ≥ 0"
//     "calibration.design: …"  (AC-M8-12's reference rules, applied to this design)
//     "calibration.seed: must be a whole number"
//     "calibration.steps: must be a whole number > 0"
//     "calibration.optimiser: must be a whole number"
//   The starter levels gain difficulty 1, 2 and 3.
//   src/validation/robustness.ts: checkReference(level, design) (see robustness.test.ts).
// AC-M10-17 reads src/levels/l02.json: the M10 build changes Soft ground's anchors from 39 to 40 kN, with its
// description, hint 2 and why (if present) saying "40 kN"; nothing else changes. Before that build, these fail.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { LEVEL_SCHEMA_VERSION, loadLevel, validateLevel } from '../../../src/core/level-schema';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { checkReference } from '../../../src/validation/robustness';
import { diagnosisFixture } from '../../support/diagnosis';
import { designOf, failingTrials, loaded, rawFixture, runDesign, starterRaw, survives, type Raw } from '../../support/validation';

const valid = () => rawFixture('fx-medium');
const withCal = (c: Record<string, unknown>) => ({ ...valid(), calibration: { bestCost: 1821, design: valid().reference, seed: 1, steps: 30, optimiser: 1, ...c } });

// ---- AC-M10-19 ----

describe('AC-M10-19: difficulty and calibration in the level JSON', () => {
  it('AC-M10-19: (fixture check) fx-medium passes with difficulty 1, and with a valid calibration', () => {
    expect(validateLevel(valid())).toEqual([]);
    expect(validateLevel(withCal({}))).toEqual([]);
    expect(LEVEL_SCHEMA_VERSION).toBe(2);
  });

  for (const bad of [0, 11, 2.5, '3', null, -1]) {
    it(`AC-M10-19: difficulty ${JSON.stringify(bad)}: "difficulty: must be a whole number from 1 to 10"`, () => {
      expect(validateLevel({ ...valid(), difficulty: bad })).toEqual(['difficulty: must be a whole number from 1 to 10']);
    });
  }

  const cases: [string, Record<string, unknown>, string][] = [
    ['a negative bestCost', { bestCost: -1 }, 'calibration.bestCost: must be a cost ≥ 0'],
    ['a bestCost that isn’t a number', { bestCost: 'cheap' }, 'calibration.bestCost: must be a cost ≥ 0'],
    ['a fractional seed', { seed: 1.5 }, 'calibration.seed: must be a whole number'],
    ['zero steps', { steps: 0 }, 'calibration.steps: must be a whole number > 0'],
    ['fractional steps', { steps: 2.5 }, 'calibration.steps: must be a whole number > 0'],
    ['an optimiser that isn’t a whole number', { optimiser: 'v1' }, 'calibration.optimiser: must be a whole number'],
  ];
  for (const [what, c, message] of cases) {
    it(`AC-M10-19: ${what}: "${message}"`, () => {
      const l = withCal(c);
      expect(validateLevel(l)).toEqual([message]);
      expect(() => loadLevel(l)).toThrow(message);
    });
  }

  it('AC-M10-19: calibration.design follows the reference rules (AC-M8-12): steel on a level without it is rejected', () => {
    const design = structuredClone(valid().reference) as { members: { material: string }[] };
    design.members[5].material = 'steel';
    const errors = validateLevel(withCal({ design }));
    expect(errors.length).toBeGreaterThan(0);
    for (const e of errors) expect(e).toMatch(/^calibration\.design[.:[]/);
    expect(errors.some((e) => e.includes("steel isn't allowed on this level"))).toBe(true);
  });

  // Revised 2026-11-29 (M11): the starter levels are levels 1, 4 and 5 of the ten, so their difficulties are 1, 4 and 5.
  it('AC-M10-19: levels without either field still load; the starter levels have difficulty 1, 4 and 5', () => {
    const plain = valid();
    delete plain.difficulty;
    expect(loadLevel(plain).id).toBe('fx-medium');
    expect([1, 2, 3].map((n) => starterRaw(n as 1 | 2 | 3).difficulty)).toEqual([1, 4, 5]);
  });
});

// ---- AC-M10-17 ----

describe('AC-M10-17: the starter levels pass step 2, with Soft ground at 40 kN', () => {
  it('AC-M10-17: src/levels/l02.json holds 40 kN, and its description, hints and why never say 39 kN', () => {
    const raw = starterRaw(2) as Raw & { anchors: { capacity?: number }[]; description: string; hints?: { text: string[] }; why?: string };
    // Revised 2026-12-16 (M15, AC-M15-05): four soil anchors at 32 kN; no "39 kN" or "40 kN" left in its words.
    expect(raw.anchors.map((a) => a.capacity)).toEqual([32, 32, 32, 32]);
    expect(raw.description).toContain('32 kN');
    expect(raw.hints, 'Soft ground has its hints (M8)').toBeDefined();
    expect((raw.hints as { why?: string[] }).why![0]).toContain('32 kN'); // M19b1 revision: the figure moved from hint 2 to hint 1's Why
    const text = [raw.description, ...raw.hints!.text, raw.why ?? ''].join('\n');
    expect(text).not.toContain('39 kN');
    expect(text).not.toContain('40 kN');
    if (raw.why) expect(raw.why).toContain('32 kN');
  });

  // Revised 2026-11-29 (M11): M11's calibration re-sets every level's budget and stars, so only the reference is compared.
  it('AC-M10-17: nothing else in Soft ground changes: its reference is as before', () => {
    const raw = starterRaw(2);
    const before = rawFixture('fragile'); // Soft ground as it was, at 39 kN
    // Revised 2026-12-16 (M15): the old reference is kept inside the new one, with the same IDs and places.
    const now = raw.reference as { joints: unknown[]; members: unknown[] };
    const was = before.reference as { joints: unknown[]; members: unknown[] };
    for (const j of was.joints) expect(now.joints).toContainEqual(j);
    for (const m of was.members) expect(now.members).toContainEqual(m);
  });

  it('AC-M10-17: First crossing, Soft ground and River crossing each pass AC-M10-06 and 07', () => {
    for (const n of [1, 2, 3] as const) {
      const { level, reference } = loaded(starterRaw(n));
      expect(survives(runDesign(level, reference!)), `${level.id} passes`).toBe(true);
      expect(failingTrials(level, reference!), `${level.id} survives the margin`).toEqual([]);
      expect(checkReference(level, reference!), level.id).toMatchObject({ passes: true, robust: true });
    }
  });

  it('AC-M10-17: at 40 kN the lesson holds: the wood-to-steel version’s worst case is A1 over 100%, and its test pulls A1 out', () => {
    // Revised 2026-12-16 (M15): on today's Soft ground (32 kN), with the old two-anchor reference.
    const { level } = loaded(starterRaw(2));
    const reference = designOf(level, rawFixture('fragile').reference);
    expect(level.anchors.map((a) => a.capacity), 'fixture check: 32 kN').toEqual([32, 32, 32, 32]);
    const steel: Design = { ...reference!, members: reference!.members.map((m) => (m.material === 'wood' ? { ...m, material: 'steel' as const } : m)) };
    const env = analyseDesign(level, steel, { loadCase: 'envelope' });
    expect(env.critical).toMatchObject({ kind: 'anchor', id: 'A1' });
    expect(env.critical!.utilisation).toBeGreaterThan(1);
    const r = createSimulation(level, steel).runUntilDone();
    expect(r.failure).toMatchObject({ anchorId: 'A1', mode: 'anchor_pullout' });
  });

  it('AC-M10-17: M9’s soil-heavy and convoy-pullout fixtures still pull out A1', () => {
    for (const name of ['soil-heavy', 'convoy-pullout'] as const) {
      const fx = diagnosisFixture(name);
      // Revised 2026-12-16 (M15): the fixtures keep Soft ground's old anchors, A1 and A2 at 40 kN.
      expect((fx.level as LevelSpec).anchors.map((a) => a.capacity), `${name} on the old Soft ground`).toEqual([40, 40]);
      const r = createSimulation(fx.level, fx.design).runUntilDone();
      expect(r.failure, name).toMatchObject({ anchorId: 'A1', mode: 'anchor_pullout' });
    }
  });
});
