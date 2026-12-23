// M19b1 acceptance: a plain road gets advice that works (AC-M19-12).
//
// Contract (docs/acceptance/M19-usability.md, "M19b"): the `mechanism` rule (same ID, priority and match) gains two variants,
// tried in this order before today's card, only on levels whose materials include wood and not masonry:
//   'bare-road'   at least one free joint of the road has only Road pieces on it;
//   'loose-tops'  two or more tops (joints off the road line whose pieces all go to the road), and adding a wood piece between
//                 each neighbouring pair of tops would make the design stable.
// diagnose(input).variant is that string; `card` has the exact texts below, with `physics` as today; `seeIt` is as today.
// The designs are in tests/fixtures/m19/ and were probed (npm run probe -- first-crossing --design …, 2026-12-22):
//   road-only $800, mechanism (free J1, J2, J3), the car falls after 0.55 s     one-triangle $980, the same
//   loose-tops $1,521, mechanism, falls after 0.55 s                            joined-half-metre $1,547, M14 buckles at 100%
//   joined-1m $1,666, wins (worst 52%)                                          joined-1.5m $1,821, wins (worst 36%)
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { diagnose, type Diagnosis } from '../../../src/learning/diagnosis';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { diagnosisFixture, DIAGNOSIS_FIXTURES, playOut } from '../../support/diagnosis';
import { loadFixture } from '../../support/game';
import { readBaseline } from '../../support/m18-cards';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';

const PHYSICS =
  "A square, or any four-sided panel with no diagonal, can fold flat, because its joints can swing without stretching or squashing any member. A triangle can't: its three sides fix its shape. So a bridge needs triangles wherever it has to hold its shape under load.";
const bareRoad = (vehicle: string) => ({
  title: 'Nothing is holding the road up',
  what: `Your road is a row of pieces joined end to end, and nothing holds up the joints between them. So it folds as soon as the ${vehicle} drives on.`,
  why: "Road pieces can swing where they join, like the links of a chain. Triangles can't fold, so they keep the road straight.",
  physics: PHYSICS,
  fixes: ['Make a triangle on each road piece: join both its ends to a point above it with two wood pieces.', 'Then join the tops of the triangles to each other with wood.'],
});
const LOOSE_TOPS = {
  title: 'The tops of your triangles are loose',
  what: 'Each triangle keeps its shape, but nothing joins one to the next. So they tip, and the road folds between them.',
  why: 'The road joints work like hinges. Joining the tops stops the triangles tipping towards each other.',
  physics: PHYSICS,
  fixes: ['Join the top of each triangle to the next one with a wood piece.', 'Keep the tops about 1 m or more above the road: a very low bridge is squeezed too hard.'],
};

interface Json {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
}
const fixture = (name: string) => loadFixture<Json>(`m19/${name}.json`);
const byId = (list: readonly unknown[], id: string) => list.find((l) => (l as { id: string }).id === id) as Record<string, unknown>;
const bundled = (id: string): LevelSpec => loadLevel(byId(BUNDLED_LEVEL_JSON, id)) as LevelSpec;
const L1 = bundled('first-crossing');
const designOn = (level: LevelSpec, json: Json): Design => parseDesign(JSON.stringify(json), { anchorIds: level.anchors.map((a) => a.id) });

function run(json: Json, level: LevelSpec = L1): { d: Diagnosis; design: Design; played: ReturnType<typeof playOut> } {
  const design = designOn(level, json);
  const played = playOut(level, design);
  return { design, played, d: diagnose({ level, design, result: played.result, vehicles: played.vehicles }) };
}
const stable = (level: LevelSpec, design: Design) => analyseDesign(level, design, { loadCase: 'self-weight' }).stable;

/** Road from A1 to A2 in 2 m pieces (M1…), with triangles 1.5 m high on the given pieces (0-based) and no top chord. */
function road(pieces: number[]): Json {
  const ends = ['A1', 'J1', 'J2', 'J3', 'A2'];
  const json = structuredClone(fixture('road-only'));
  let n = 4;
  for (const i of pieces) {
    json.joints.push({ id: `T${i + 1}`, x: 2 * i + 1, y: 1.5 });
    json.members.push({ id: `M${++n}`, a: ends[i], b: `T${i + 1}`, material: 'wood' }, { id: `M${++n}`, a: `T${i + 1}`, b: ends[i + 1], material: 'wood' });
  }
  return json;
}

describe('AC-M19-12: (fixture checks) the probed designs do what the criteria say (these pass before M19b1)', () => {
  it('AC-M19-12: (fixture check) road only, one triangle and loose tops are mechanisms that drop the car; the joined ones are stable', () => {
    for (const name of ['road-only', 'one-triangle', 'loose-tops']) {
      const { design, played } = run(fixture(name));
      expect(stable(L1, design), name).toBe(false);
      expect(played.result.reason, name).toBe('vehicle_fell');
      expect(played.result.failure, `${name}: nothing broke`).toBeNull();
    }
    for (const name of ['joined-half-metre', 'joined-1m', 'joined-1.5m']) expect(stable(L1, designOn(L1, fixture(name))), name).toBe(true);
  });

  it('AC-M19-12: (fixture check) following bare-road’s two fixes with 1.5 m tops wins; at 1 m it wins too, at 0.5 m a piece buckles', () => {
    const outcome = (name: string) => run(fixture(name)).played.result;
    expect(outcome('joined-1.5m').outcome).toBe('win');
    expect(outcome('joined-1m').outcome).toBe('win');
    expect(outcome('joined-half-metre').failure?.mode).toBe('buckling');
  });

  it('AC-M19-12: (fixture check) 1.5 m loose tops become stable once neighbouring tops are joined', () => {
    expect(road([0, 1, 2, 3])).toEqual(fixture('loose-tops'));
    expect(stable(L1, designOn(L1, fixture('joined-1.5m')))).toBe(true);
  });
});

describe('AC-M19-12: a road with nothing holding it up gets `bare-road`', () => {
  for (const [name, json] of [
    ['road only', fixture('road-only')],
    ['road and one triangle', fixture('one-triangle')],
    ['two triangles and one joint still bare (tried before loose-tops)', road([0, 1])],
  ] as const) {
    it(`AC-M19-12: ${name}: the bare-road card`, () => {
      const { d } = run(json);
      expect(d.rule).toBe('mechanism');
      expect(d.variant).toBe('bare-road');
      expect(d.card).toEqual(bareRoad('car'));
    });
  }

  it('AC-M19-12: the card names the level’s vehicle (Soft ground: the truck)', () => {
    const level = bundled('soft-ground');
    const roadOnly = structuredClone(byId(BUNDLED_LEVEL_JSON, 'soft-ground').reference) as Json;
    roadOnly.members = roadOnly.members.filter((m) => m.material === 'road');
    const used = new Set(roadOnly.members.flatMap((m) => [m.a, m.b]));
    roadOnly.joints = roadOnly.joints.filter((j) => used.has(j.id));
    expect(level.vehicles, 'fixture check').toEqual(['truck']);
    const { d } = run(roadOnly, level);
    expect(d.variant).toBe('bare-road');
    expect(d.card).toEqual(bareRoad('truck'));
  });

  it('AC-M19-12: See it is as today: Force Analysis on Self-weight, the free joints in focus', () => {
    const { d } = run(fixture('road-only'));
    expect(d.variant, 'the new card').toBe('bare-road');
    expect(d.seeIt).toEqual({ kind: 'analysis', loadCase: 'self-weight', s: null, joint: null, focus: { kind: 'joints', ids: ['J1', 'J2', 'J3'] } });
  });
});

describe('AC-M19-12: triangles with loose tops get `loose-tops`', () => {
  it('AC-M19-12: four loose triangles: the loose-tops card', () => {
    const { d } = run(fixture('loose-tops'));
    expect(d.rule).toBe('mechanism');
    expect(d.variant).toBe('loose-tops');
    expect(d.card).toEqual(LOOSE_TOPS);
  });

  it('AC-M19-12: a design that joining the tops wouldn’t make stable keeps today’s card', () => {
    // Loose tops, plus a piece hanging from the lower anchor A3 to a joint of its own: it swings whatever the tops do.
    const json = fixture('loose-tops');
    json.joints.push({ id: 'D1', x: 0.5, y: -3 });
    json.members.push({ id: 'M99', a: 'A3', b: 'D1', material: 'wood' });
    const fixed = fixture('joined-1.5m');
    fixed.joints.push(json.joints.at(-1)!);
    fixed.members.push(json.members.at(-1)!);
    expect(stable(L1, designOn(L1, fixed)), 'fixture check: joined tops still don’t make it stable').toBe(false);
    const { d } = run(json);
    expect(d.rule).toBe('mechanism');
    expect(d.variant).toBeNull();
    expect(d.card.title).toBe('Part of the bridge can fold');
  });
});

describe('AC-M19-12: everything else keeps today’s card', () => {
  it('AC-M19-12: square-unbraced: today’s card, word for word (passes before M19b1: a guard)', () => {
    const fx = diagnosisFixture('square-unbraced');
    const played = playOut(fx.level, fx.design);
    const d = diagnose({ level: fx.level, design: fx.design, result: played.result, vehicles: played.vehicles });
    const want = readBaseline()['fixture/square-unbraced'];
    expect(d.variant).toBeNull();
    expect({ title: d.card.title, what: d.card.what, why: d.card.why, physics: d.card.physics, fixes: d.card.fixes }).toEqual({ title: want.title, what: want.what, why: want.why, physics: want.physics, fixes: want.fixes });
  });

  it('AC-M19-12: every diagnosis fixture and wrong attempt that gets `mechanism` keeps variant null, except the road-only wrong attempt on First crossing', () => {
    const got: Record<string, string | null> = {};
    for (const name of DIAGNOSIS_FIXTURES) {
      const fx = diagnosisFixture(name);
      const played = playOut(fx.level, fx.design);
      const d = diagnose({ level: fx.level, design: fx.design, result: played.result, vehicles: played.vehicles });
      if (d.rule === 'mechanism') got[`fixture/${name}`] = d.variant;
    }
    for (const id of [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((l) => (l as { id: string }).id)) {
      const level = loadLevel(byId([...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON], id)) as LevelSpec;
      const design = wrongDesign(level, wrongAttempt(id));
      const played = playOut(level, design);
      const d = diagnose({ level, design, result: played.result, vehicles: played.vehicles });
      if (d.rule === 'mechanism') got[`wrong/${id}`] = d.variant;
    }
    // wrong/first-crossing is "a road on its own", which the criterion gives to bare-road by name ("road only").
    expect(got).toEqual({ 'fixture/square-unbraced': null, 'wrong/first-crossing': 'bare-road' });
  });

  // Revised 2026-12-23 (AC-M18-56: steel levels now get the road cards too), so the level here has neither wood nor steel. // M18b2 revision
  it('AC-M19-12: a level without wood keeps today’s card (passes before M19b1: a guard)', () => {
    const json = structuredClone(byId(BUNDLED_LEVEL_JSON, 'first-crossing'));
    json.materials = ['road', 'cable']; // M18b2 revision
    delete json.reference;
    delete json.hints;
    delete json.why;
    delete json.calibration;
    const { d } = run(fixture('road-only'), loadLevel(json) as LevelSpec);
    expect(d.rule).toBe('mechanism');
    expect(d.variant).toBeNull();
    expect(d.card.title).toBe('Part of the bridge can fold');
  });

  it('AC-M19-12: the Stone arch keeps `stone`, even with only its road (passes before M19b1: a guard)', () => {
    const json = byId(WORLD_LEVEL_JSON, 'stone-arch');
    const level = loadLevel(json) as LevelSpec;
    expect(level.materials, 'fixture check').toContain('masonry');
    const roadOnly = structuredClone(json.reference) as Json;
    roadOnly.members = roadOnly.members.filter((m) => m.material === 'road');
    const used = new Set(roadOnly.members.flatMap((m) => [m.a, m.b]));
    roadOnly.joints = roadOnly.joints.filter((j) => used.has(j.id));
    const { d } = run(roadOnly, level);
    expect(d.rule).toBe('mechanism');
    expect(d.variant).toBe('stone');
    expect(d.card.title).toBe('Part of the bridge can fold');
  });
});
