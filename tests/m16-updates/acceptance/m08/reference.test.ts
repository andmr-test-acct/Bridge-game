// Revised 2026-12-16 for M16b (AC-M16-14: hint 3 shows every pier the reference buys; two checks in 'AC-M8-09: partialOf is the reference cut down…').
// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
// M8 acceptance: the reference follows the level's rules (AC-M8-12), and the solution comes only from the level's
// reference (AC-M8-09).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   src/core/level-schema.ts validateLevel(raw), on top of M6's structure check ("reference: <message>"), rejects a
//   `reference` that the editor itself wouldn't allow, naming the part at fault:
//     a member in a material the level doesn't allow   "reference.members[i]: <material> isn't allowed on this level"
//     a member longer than its material's maximum       "reference.members[i]: …"
//     a member of zero length                           "reference.members[i]: …"
//     a joint outside the build area                    "reference.joints[i]: …"   (anchors may be outside it)
//     two joints at the same point                      "reference.joints[i]: …"   (either of the two)
//     two members joining the same pair of joints       "reference.members[i]: …"  (the later one)
//     `piers` naming something that isn't a pier slot   "reference.piers[i]: …" (or "reference.piers: …")
//     a member on a pier slot `piers` doesn't buy       "reference.members[i]: uses pier P1, which reference.piers doesn't buy"
//   src/learning/solution.ts (DOM-free):
//     referenceOf(level: LevelSpec): Design | null      the parsed reference design, or null without one
//     solutionCost(level: LevelSpec): number | null     its cost in whole dollars, including the piers it buys
//     firstThirdIds(level): string[]                    the reference members in the first third of the span (AC-M8-10)
//     partialIds(level): string[] | null                hints.partial if given, else firstThirdIds; null without hints
//     partialOf(level: LevelSpec): Design | null        the reference cut down to those members, with only their joints
//                                                       and the piers they attach to; null without hints
//   src/core/editor.ts Editor.loadSolution(design: Design): EditResult (see origin.test.ts).
// Fixture levels/m8-reference.json: a 12 m gap, road and wood only, pier slot P1 at (6, 0); its reference is a road
// deck A1–J1–J2–P1–J3–J4–A2 that buys P1, with members ordered so that members[3] (J2–P1) is the first on the pier.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { designCost, parseDesign, positionsOf, type Design } from '../../../../src/core/design';
import { Editor, type EditResult } from '../../../../src/core/editor';
import { anchorsWithPiers, pierCost, type LevelSpec } from '../../../../src/core/level';
import { loadLevel, validateLevel } from '../../../../src/core/level-schema';
import { firstThirdIds, partialIds, partialOf, referenceOf, solutionCost } from '../../../../src/learning/solution';
import { LEVELS_FROZEN as LEVELS, BUNDLED_JSON_FROZEN as BUNDLED_LEVEL_JSON } from '../../../support/m16-frozen';
import { REPO_ROOT } from '../../../support/repo';
import { byId, starterLevelsOf } from '../../../support/level-ids';

type RefJson = { schemaVersion: 1; joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[]; piers?: string[] };
type LevelJson = Record<string, unknown> & { reference: RefJson; buildArea: { minX: number; minY: number; maxX: number; maxY: number } };
type EditorM8 = Editor & { loadSolution(design: Design): EditResult };

const fixture = (name: string): LevelJson => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels', name), 'utf8'));
const base = () => fixture('m8-reference.json');

/** The base level with its reference changed by `spoil`. */
function spoiled(spoil: (ref: RefJson, level: LevelJson) => void): LevelJson {
  const l = base();
  spoil(l.reference, l);
  return l;
}

describe('AC-M8-12: the reference follows the level’s rules', () => {
  it('AC-M8-12: (fixture check) the base reference is valid', () => {
    expect(validateLevel(base())).toEqual([]);
    expect(base().reference.members[3]).toMatchObject({ a: 'J2', b: 'P1' });
  });

  it('AC-M8-12: a member in a material the level doesn’t allow: "reference.members[5]: steel isn\'t allowed on this level"', () => {
    const l = spoiled((r) => (r.members[5].material = 'steel'));
    expect(validateLevel(l)).toEqual(["reference.members[5]: steel isn't allowed on this level"]);
    expect(() => loadLevel(l)).toThrow("reference.members[5]: steel isn't allowed on this level");
  });

  it('AC-M8-12: a member on a pier slot the reference doesn’t buy: "reference.members[3]: uses pier P1, which reference.piers doesn\'t buy"', () => {
    const l = spoiled((r) => delete r.piers);
    const errors = validateLevel(l);
    expect(errors).toContain("reference.members[3]: uses pier P1, which reference.piers doesn't buy");
    expect(errors).toContain("reference.members[4]: uses pier P1, which reference.piers doesn't buy");
    expect(errors).toHaveLength(2);
  });

  /** Every error is about the reference, and one of them starts with `prefix` (a regular expression). */
  const expectReferenceError = (l: LevelJson, prefix: RegExp) => {
    const errors = validateLevel(l);
    expect(errors.length, 'the level is rejected').toBeGreaterThan(0);
    for (const e of errors) expect(e, 'only the reference is at fault').toMatch(/^reference[.[:]/);
    expect(errors.some((e) => prefix.test(e)), `${prefix} in: ${errors.join(' | ')}`).toBe(true);
    expect(() => loadLevel(l)).toThrow();
  };

  it('AC-M8-12: a member longer than its material’s maximum length', () => {
    // J1 (2, 0) to J4 (10, 0) in wood: 8 m, over wood's 2 m.
    expectReferenceError(spoiled((r) => r.members.push({ id: 'M7', a: 'J1', b: 'J4', material: 'wood' })), /^reference\.members\[6\]: /);
  });

  it('AC-M8-12: a member of zero length', () => {
    expectReferenceError(
      spoiled((r) => {
        r.joints.push({ id: 'J5', x: 2, y: 0 }); // on top of J1
        r.members.push({ id: 'M7', a: 'J1', b: 'J5', material: 'road' });
      }),
      /^reference\.members\[6\]: /,
    );
  });

  it('AC-M8-12: a joint outside the build area (the build area starts at x = −1)', () => {
    expectReferenceError(
      spoiled((r) => {
        r.joints.push({ id: 'X1', x: -1.5, y: 0 });
        r.members.push({ id: 'M7', a: 'A1', b: 'X1', material: 'road' });
      }),
      /^reference\.joints\[4\]: /,
    );
  });

  it('AC-M8-12: anchors may be outside the build area, as in the editor', () => {
    const l = spoiled((_r, level) => (level.buildArea = { ...level.buildArea, minX: 0.5, maxX: 11.5 }));
    expect(validateLevel(l), 'A1 (0, 0) and A2 (12, 0) are now outside the build area').toEqual([]);
  });

  it('AC-M8-12: two joints at the same point', () => {
    expectReferenceError(
      spoiled((r) => {
        r.joints.push({ id: 'J5', x: 4, y: 0 }); // on top of J2
        r.members.push({ id: 'M7', a: 'J1', b: 'J5', material: 'wood' });
      }),
      /^reference\.joints\[(1|4)\]: /,
    );
  });

  it('AC-M8-12: two members joining the same pair of joints', () => {
    expectReferenceError(spoiled((r) => r.members.push({ id: 'M7', a: 'J2', b: 'J1', material: 'wood' })), /^reference\.members\[6\]: /);
  });

  it('AC-M8-12: piers naming something that isn’t one of the level’s pier slots', () => {
    expectReferenceError(spoiled((r) => (r.piers = ['P1', 'P9'])), /^reference\.piers(\[1\])?: /);
  });

  it('AC-M8-12: the three starter levels pass, and every member of their loaded solution passes Editor.validateMember', () => {
    for (const level of starterLevelsOf(LEVELS)) {
      expect(validateLevel(byId(BUNDLED_LEVEL_JSON, level.id)), level.id).toEqual([]);
      const ref = referenceOf(level);
      expect(ref, `${level.id} has a reference`).not.toBeNull();
      const e = new Editor(level) as EditorM8;
      expect(e.loadSolution(ref!)).toMatchObject({ ok: true });
      const loaded = e.design;
      expect(loaded.members.length).toBe(ref!.members.length);
      const pos = positionsOf(loaded, e.anchors(loaded));
      for (const m of loaded.members) {
        const rest: Design = { ...loaded, members: loaded.members.filter((q) => q.id !== m.id) };
        const r = e.validateMember(pos.get(m.a)!, pos.get(m.b)!, m.material, rest);
        expect(r, `${level.id}: ${m.id} (${m.a}–${m.b}, ${m.material})`).toMatchObject({ ok: true });
      }
    }
  });
});

describe('AC-M8-09: the solution comes only from the level’s reference', () => {
  it('AC-M8-09: referenceOf returns the parsed reference, or null when the level has none', () => {
    const first = LEVELS[0];
    const raw = BUNDLED_LEVEL_JSON[0] as LevelJson;
    const parsed = parseDesign(JSON.stringify(raw.reference), { anchorIds: [...first.anchors, ...(first.pierSlots ?? [])].map((a) => a.id) });
    expect(referenceOf(first)).toEqual(parsed);
    expect(referenceOf(byId(LEVELS, 'river-crossing'))?.piers, 'River crossing’s reference buys its pier').toEqual(['P1']);

    const none = loadLevel(fixture('m6-valid.json'));
    expect((none as LevelSpec).reference, 'fixture check: m6-valid has no reference').toBeUndefined();
    expect(referenceOf(none)).toBeNull();
    expect(partialOf(none)).toBeNull();
    expect(solutionCost(none)).toBeNull();
  });

  it('AC-M8-09: partialOf is the reference cut down to the members hint 3 shows, their joints and the piers they attach to', () => {
    for (const level of starterLevelsOf(LEVELS)) {
      const ref = referenceOf(level) as Design;
      const ids = partialIds(level) as string[] | null;
      expect(ids, `${level.id} has hints (AC-M8-11)`).not.toBeNull();
      expect(ids, `${level.id}: no override, so the first third`).toEqual(firstThirdIds(level));
      const part = partialOf(level) as Design | null;
      expect(part, level.id).not.toBeNull();
      expect(part!.members, `${level.id}: exactly those members, as in the reference`).toEqual(ref.members.filter((m) => ids!.includes(m.id)));
      const ends = new Set(part!.members.flatMap((m) => [m.a, m.b]));
      expect(part!.joints, `${level.id}: only their joints`).toEqual(ref.joints.filter((j) => ends.has(j.id)));
      // Revised 2026-12-16 for AC-M16-14 (M16b): hint 3 shows every pier the reference buys, in the level's order, whether or not its members reach them.
      const slots = (level.pierSlots ?? []).map((p) => p.id).filter((id) => (ref.piers ?? []).includes(id));
      expect(part!.piers ?? [], `${level.id}: every pier the reference buys`).toEqual(slots);
    }
    // Revised 2026-12-16 for AC-M16-14 (M16b): River crossing's first third stops short of the pier, but hint 3 now shows the reference's pier (the frozen copy's P1) all the same.
    expect((partialOf(byId(LEVELS, 'river-crossing')) as Design).piers ?? []).toEqual(['P1']);
  });

  it('AC-M8-09: with an override, partialOf holds the listed members, and the pier one of them attaches to', () => {
    const raw = { ...base(), hints: { text: ['One.', 'Two.'], partial: ['M4'] } }; // M4: J2 to the pier P1
    expect(validateLevel(raw), 'fixture check: a valid override').toEqual([]);
    const level = loadLevel(raw);
    expect(partialIds(level)).toEqual(['M4']);
    const part = partialOf(level) as Design;
    expect(part.members.map((m) => m.id)).toEqual(['M4']);
    expect(part.joints.map((j) => j.id)).toEqual(['J2']);
    expect(part.piers).toEqual(['P1']);
  });

  it('AC-M8-09: partialIds and partialOf are null for a level without hints, even with a reference', () => {
    const { hints: _h, ...bare } = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m8-help.json'), 'utf8')) as Record<string, unknown>;
    void _h;
    const level = loadLevel(bare);
    expect(referenceOf(level)).not.toBeNull();
    expect(partialIds(level)).toBeNull();
    expect(partialOf(level)).toBeNull();
  });

  it('AC-M8-09: solutionCost is the reference’s cost, including the piers it buys', () => {
    for (const level of starterLevelsOf(LEVELS)) {
      const ref = referenceOf(level)!;
      const expected = designCost(ref, anchorsWithPiers(level, ref.piers)) + pierCost(level, ref.piers);
      expect(solutionCost(level), level.id).toBe(expected);
    }
    const river = byId(LEVELS, 'river-crossing');
    expect(solutionCost(river)! - designCost(referenceOf(river)!, anchorsWithPiers(river, ['P1'])), 'the pier is included').toBe(river.pierSlots![0].cost);
    const withPier = loadLevel(base());
    expect(solutionCost(withPier)).toBe(designCost(referenceOf(withPier)!, anchorsWithPiers(withPier, ['P1'])) + 1500);
  });
});
