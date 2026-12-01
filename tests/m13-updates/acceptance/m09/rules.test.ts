// M9 acceptance: the diagnosis rules on their fixtures (AC-M9-01 to 07, AC-M9-18), the generic card's rule (AC-M9-08)
// Revised 2026-11-30 for AC-M13-20: vehicle-left-road gains the variant 'not-road' (tried before 'gap'), tested in tests/acceptance/m13/cards.test.ts; these fixtures keep their variants.
// and the priority order (AC-M9-09).
//
// Contract (docs/acceptance/M09-explanations.md, Conventions), src/learning/diagnosis/ (DOM-free), index.ts exports:
//   diagnose(input: DiagnosisInput): Diagnosis
//     DiagnosisInput = { level: LevelSpec; design: Design; result: SimResult; vehicles: { id: string; state: VehicleState }[] }
//       level: the level as tested (Game.vehicleLevel); design: the design tested; vehicles: their states at the stop.
//     Diagnosis = { rule: RuleId; variant: string | null; card: Card; seeIt: SeeItTarget }
//   RULES: readonly { id: RuleId; matches(ctx); card(ctx); seeIt(ctx) }[], in priority order:
//     mechanism, vehicle-left-road, anchor-pullout, cable-slack-collapse, buckling, bottom-chord-tension, deck-overload,
//     vehicle-stalled, generic.
//   Variants: vehicle-left-road 'not-road' (M13) | 'gap' | 'road-end' | 'tilt'; vehicle-stalled 'slope' | 'step' | 'stuck'; otherwise null.
// Fixtures: tests/fixtures/diagnosis/<name>.json, loaded by tests/support/diagnosis.ts. Each test first checks that its
// fixture still fails the way the criterion describes (computed here from the simulation and the static solver).
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { diagnose, RULES } from '../../../../src/learning/diagnosis';
import { analyseDesign, deckFromDesign, modelFromDesign } from '../../../../src/physics/static/analyse';
import { solveTruss } from '../../../../src/physics/static/solver';
import { diagnosisFixture, failureS, playOut, roadOf, type DiagnosisFixture, type FixtureName, type Played } from '../../../support/diagnosis';
import { RULE_ORDER, type RuleId, type SeeItTarget } from '../../../support/hook-m09';

interface Diagnosis {
  rule: RuleId;
  variant: string | null;
  card: { title: string; what: string; why: string; fixes: string[] };
  seeIt: SeeItTarget;
}

const run = (name: FixtureName) => {
  const fx = diagnosisFixture(name);
  const played = playOut(fx.level, fx.design);
  return { fx, played, input: { level: fx.level, design: fx.design, result: played.result, vehicles: played.vehicles } };
};
const diagnosed = (input: unknown) => diagnose(input) as Diagnosis;

/** The run is the one the fixture describes: its reason, and its first failure (or none). */
function expectRun(fx: DiagnosisFixture, played: Played) {
  const r = played.result;
  expect(r.reason, `fixture check: ${fx.name} ends with ${fx.expect.reason}`).toBe(fx.expect.reason);
  if (fx.expect.failure === null) {
    expect(r.failure, `fixture check: ${fx.name}: nothing broke before the result`).toBeNull();
  } else {
    expect(r.failure, `fixture check: ${fx.name}: something broke`).not.toBeNull();
    expect(r.failure, `fixture check: ${fx.name}'s first failure`).toMatchObject(fx.expect.failure);
  }
}

// ---- Geometry, worked out here from the design (not the build's context) ----

function positions(level: LevelSpec, design: Design) {
  const pos = new Map<string, { x: number; y: number }>();
  for (const a of level.anchors) pos.set(a.id, a);
  for (const p of level.pierSlots ?? []) if (design.piers?.includes(p.id)) pos.set(p.id, p);
  for (const j of design.joints) pos.set(j.id, j);
  return pos;
}
const memberEnds = (level: LevelSpec, design: Design, id: string) => {
  const pos = positions(level, design);
  const m = design.members.find((q) => q.id === id)!;
  return { m, a: pos.get(m.a)!, b: pos.get(m.b)! };
};
/** The x ranges the road members cover, merged, and the gaps between road.start.x and road.end.x. */
function roadCoverage(level: LevelSpec, design: Design) {
  const deck = deckFromDesign(level, design);
  const spans = deck.map((s) => [Math.min(s.a.x, s.b.x), Math.max(s.a.x, s.b.x)] as [number, number]).sort((p, q) => p[0] - q[0]);
  const merged: [number, number][] = [];
  for (const s of spans) {
    const last = merged[merged.length - 1];
    if (last && s[0] <= last[1] + 1e-9) last[1] = Math.max(last[1], s[1]);
    else merged.push([...s]);
  }
  const { start, end } = roadOf(level);
  const gaps: [number, number][] = [];
  for (let i = 0; i + 1 < merged.length; i++) gaps.push([merged[i][1], merged[i + 1][0]]);
  return { merged, gaps, startsAt: merged[0]?.[0] ?? null, endsAt: merged[merged.length - 1]?.[1] ?? null, road: { a: start.x, b: end.x } };
}
const roadMembers = (design: Design) => design.members.filter((m) => m.material === 'road');
/** Rise as a fraction of the run, in the direction of travel (left to right). */
const riseOf = (level: LevelSpec, design: Design, id: string) => {
  const { a, b } = memberEnds(level, design, id);
  const [l, r] = a.x <= b.x ? [a, b] : [b, a];
  return (r.y - l.y) / (r.x - l.x);
};
/** The cables-can-push check the mechanism rule uses: cables as steel, self-weight, static solver. */
function pushStable(level: LevelSpec, design: Design) {
  const push = { ...design, members: design.members.map((m) => (m.material === 'cable' ? { ...m, material: 'steel' as const } : m)) };
  return solveTruss(modelFromDesign(level, push));
}

// ---- AC-M9-01 to 07, AC-M9-18, AC-M9-08: each rule on its fixture ----

describe('AC-M9-01: buckling', () => {
  it('AC-M9-01: long-wood-strut: (fixture check) the first failure is wood top-chord member M14 buckling under the truck; diagnose gives buckling', () => {
    const { fx, played, input } = run('long-wood-strut');
    expectRun(fx, played);
    expect(played.result.failure!.material).toBe('wood');
    expect(fx.level.vehicles).toEqual(['truck']);
    const d = diagnosed(input);
    expect([d.rule, d.variant]).toEqual(['buckling', null]);
  });

  it('AC-M9-01: self-weight-buckle: a buckling under the bridge’s own weight is still the buckling rule', () => {
    const { fx, played, input } = run('self-weight-buckle');
    expectRun(fx, played);
    expect(diagnosed(input).rule).toBe('buckling');
  });
});

describe('AC-M9-02: bottom-chord tension', () => {
  it('AC-M9-02: shallow-truss: (fixture check) road member M4 fails in tension, level, with nothing below it, in the middle third; diagnose gives bottom-chord-tension', () => {
    const { fx, played, input } = run('shallow-truss');
    expectRun(fx, played);
    const { a, b } = memberEnds(fx.level, fx.design, 'M4');
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    expect(Math.abs(b.y - a.y), 'level: the rise is at most 1% of its length').toBeLessThanOrEqual(0.01 * length);
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const pos = positions(fx.level, fx.design);
    const below = fx.design.members.filter((m) => {
      if (m.id === 'M4') return false;
      const p = pos.get(m.a)!;
      const q = pos.get(m.b)!;
      if (mid.x < Math.min(p.x, q.x) - 1e-9 || mid.x > Math.max(p.x, q.x) + 1e-9 || p.x === q.x) return false;
      return p.y + ((mid.x - p.x) / (q.x - p.x)) * (q.y - p.y) < mid.y - 1e-9;
    });
    expect(below, 'nothing below it at its midpoint').toEqual([]);
    const { a: ra, b: rb } = coverageRoad(fx);
    expect(mid.x).toBeGreaterThanOrEqual(ra + (rb - ra) / 3);
    expect(mid.x).toBeLessThanOrEqual(ra + (2 * (rb - ra)) / 3);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['bottom-chord-tension', null]);
  });
});
const coverageRoad = (fx: DiagnosisFixture) => roadCoverage(fx.level, fx.design).road;

describe('AC-M9-03: mechanism', () => {
  it('AC-M9-03: square-unbraced: (fixture check) the design is unstable under self-weight in the static solver; diagnose gives mechanism', () => {
    const { fx, played, input } = run('square-unbraced');
    expectRun(fx, played);
    const r = pushStable(fx.level, fx.design);
    expect(r.stable, 'a mechanism').toBe(false);
    expect(r.stable ? [] : r.freeNodes).not.toHaveLength(0);
    const d = diagnosed(input);
    expect([d.rule, d.variant]).toEqual(['mechanism', null]);
  });
});

describe('AC-M9-04: anchor pull-out', () => {
  it('AC-M9-04: soil-heavy: (fixture check) soil anchor A1 pulls out under the truck (AC-M5-28); diagnose gives anchor-pullout', () => {
    const { fx, played, input } = run('soil-heavy');
    expectRun(fx, played);
    expect(fx.level.anchors.find((a) => a.id === 'A1')?.type).toBe('soil');
    expect(fx.design.members.some((m) => m.material === 'wood'), 'every wood member is steel').toBe(false);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['anchor-pullout', null]);
  });

  it('AC-M9-04: convoy-pullout: a pull-out under a convoy is the same rule', () => {
    const { fx, played, input } = run('convoy-pullout');
    expectRun(fx, played);
    expect(diagnosed(input).rule).toBe('anchor-pullout');
  });
});

describe('AC-M9-05: cable slack collapse', () => {
  it('AC-M9-05: cable-compression: (fixture check) a cable is slack at the failure position, the state is unstable without it, and the failed member shares a joint with it; diagnose gives cable-slack-collapse', () => {
    const { fx, played, input } = run('cable-compression');
    expectRun(fx, played);
    const cables = fx.design.members.filter((m) => m.material === 'cable').map((m) => m.id);
    expect(cables, 'the design has a cable').toEqual(['M11']);
    expect(pushStable(fx.level, fx.design).stable, 'the mechanism rule doesn’t match: with cables able to push it stands').toBe(true);
    const s = failureS(fx.level, fx.design, played.result);
    expect(s, 'a failure position').not.toBeNull();
    const state = analyseDesign(fx.level, fx.design, { loadCase: 'vehicle', s: s! });
    expect(state.slack, 'the cable is slack there').toContain('M11');
    const failed = fx.design.members.find((m) => m.id === played.result.failure!.memberId)!;
    const cable = fx.design.members.find((m) => m.id === 'M11')!;
    const shares = [failed.a, failed.b].some((j) => j === cable.a || j === cable.b);
    expect(!state.stable || shares, 'unstable without the slack cable, or the failed member shares a joint with it').toBe(true);
    expect(shares, 'here both hold').toBe(true);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['cable-slack-collapse', null]);
  });
});

describe('AC-M9-06: deck overload', () => {
  it('AC-M9-06: long-deck-span: (fixture check) road member M1 fails in tension outside the middle third; diagnose gives deck-overload', () => {
    const { fx, played, input } = run('long-deck-span');
    expectRun(fx, played);
    const { a, b } = memberEnds(fx.level, fx.design, 'M1');
    const midX = (a.x + b.x) / 2;
    const road = coverageRoad(fx);
    expect(midX < road.a + (road.b - road.a) / 3 || midX > road.a + (2 * (road.b - road.a)) / 3, 'outside the middle third, so not bottom-chord tension').toBe(true);
    expect(played.result.failure!.material).toBe('road');
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['deck-overload', null]);
  });
});

describe('AC-M9-07: the vehicle left the road', () => {
  it('AC-M9-07: deck-gap: (fixture check) nothing broke, the car fell, and the road has a gap from x 4 to 6; diagnose gives vehicle-left-road, gap', () => {
    const { fx, played, input } = run('deck-gap');
    expectRun(fx, played);
    const c = roadCoverage(fx.level, fx.design);
    expect(c.gaps).toEqual([[4, 6]]);
    expect([c.startsAt, c.endsAt]).toEqual([c.road.a, c.road.b]);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['vehicle-left-road', 'gap']);
  });

  it('AC-M9-07: deck-short: (fixture check) nothing broke, the car fell, and the road stops at x 6; diagnose gives vehicle-left-road, road-end', () => {
    const { fx, played, input } = run('deck-short');
    expectRun(fx, played);
    const c = roadCoverage(fx.level, fx.design);
    expect(c.gaps).toEqual([]);
    expect([c.startsAt, c.endsAt]).toEqual([0, 6]);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['vehicle-left-road', 'road-end']);
  });

  it('AC-M9-07: tilt: (fixture check) nothing broke, the car fell, and the road is continuous; diagnose gives vehicle-left-road, tilt', () => {
    const { fx, played, input } = run('tilt');
    expectRun(fx, played);
    const c = roadCoverage(fx.level, fx.design);
    expect(c.gaps, 'continuous').toEqual([]);
    expect([c.startsAt, c.endsAt]).toEqual([c.road.a, c.road.b]);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['vehicle-left-road', 'tilt']);
  });
});

describe('AC-M9-18: the vehicle got stuck', () => {
  it('AC-M9-18: steep-road: (fixture check) the car stalls with nothing broken, and road member M2 rises 50%; diagnose gives vehicle-stalled, slope', () => {
    const { fx, played, input } = run('steep-road');
    expectRun(fx, played);
    expect(riseOf(fx.level, fx.design, 'M2')).toBeCloseTo(0.5, 9);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['vehicle-stalled', 'slope']);
  });

  it('AC-M9-18: step-road: (fixture check) the car stalls with nothing broken, no road member rises more than 25%, and the deck starts 0.25 m below the road; diagnose gives vehicle-stalled, step', () => {
    const { fx, played, input } = run('step-road');
    expectRun(fx, played);
    for (const m of roadMembers(fx.design)) expect(riseOf(fx.level, fx.design, m.id), `${m.id} rises at most 25%`).toBeLessThanOrEqual(0.25);
    const first = fx.design.joints.find((j) => j.id === 'J1')!;
    expect(roadOf(fx.level).start.y - first.y, 'the deck’s first road joint is 0.25 m below the road').toBeCloseTo(0.25, 9);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['vehicle-stalled', 'step']);
  });

  it('AC-M9-18: a stall with no steep member and no step is the stuck variant', () => {
    // The steep road's stalled run, diagnosed against First crossing's flat reference: neither slope nor step applies.
    const { played } = run('steep-road');
    const flat = diagnosisFixture('timeout');
    const d = diagnosed({ level: flat.level, design: flat.design, result: played.result, vehicles: played.vehicles });
    expect([d.rule, d.variant]).toEqual(['vehicle-stalled', 'stuck']);
  });
});

describe('AC-M9-08: the generic card', () => {
  it('AC-M9-08: wood-tie: (fixture check) a wood bottom-chord member fails in tension outside the middle third, with no cables; diagnose gives generic', () => {
    const { fx, played, input } = run('wood-tie');
    expectRun(fx, played);
    expect(played.result.failure!.material, 'not road, so not deck overload').toBe('wood');
    expect(fx.design.members.some((m) => m.material === 'cable'), 'no cables').toBe(false);
    expect(pushStable(fx.level, fx.design).stable, 'not a mechanism').toBe(true);
    const { a, b } = memberEnds(fx.level, fx.design, 'M26');
    const road = coverageRoad(fx);
    expect((a.x + b.x) / 2, 'outside the middle third, so not bottom-chord tension').toBeLessThan(road.a + (road.b - road.a) / 3);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['generic', null]);
  });

  it('AC-M9-08: timeout: (fixture check) the run times out with nothing broken; diagnose gives generic', () => {
    const { fx, played, input } = run('timeout');
    expectRun(fx, played);
    expect([diagnosed(input).rule, diagnosed(input).variant]).toEqual(['generic', null]);
  });
});

// ---- AC-M9-09 ----

describe('AC-M9-09: priority', () => {
  it('AC-M9-09: the rules are tried in the fixed order of RuleId', () => {
    expect((RULES as { id: RuleId }[]).map((r) => r.id)).toEqual([...RULE_ORDER]);
  });

  it('AC-M9-09: square-unbraced loses with a fall, which vehicle-left-road would explain, and still gets the mechanism card', () => {
    const { played, input } = run('square-unbraced');
    expect(played.result, 'fixture check: a fall with nothing broken').toMatchObject({ reason: 'vehicle_fell', failure: null });
    expect(diagnosed(input).rule).toBe('mechanism');
  });

  it('AC-M9-09: cable-compression doesn’t get the mechanism card (cables count as able to push), and wins over bottom-chord-tension', () => {
    const { fx, played, input } = run('cable-compression');
    // (fixture check) M3 would also meet bottom-chord-tension: level, mid-span in the sandbox's 12 m gap, in tension.
    const { a, b } = memberEnds(fx.level, fx.design, 'M3');
    const road = coverageRoad(fx);
    expect(a.y).toBe(b.y);
    expect((a.x + b.x) / 2).toBeGreaterThanOrEqual(road.a + (road.b - road.a) / 3);
    expect((a.x + b.x) / 2).toBeLessThanOrEqual(road.a + (2 * (road.b - road.a)) / 3);
    expect(played.result.failure!.mode).toBe('tension');
    expect(diagnosed(input).rule).toBe('cable-slack-collapse');
  });
});
