// The boundary cases of the diagnosis rules (M9 "Implementation tests expected"), on small hand-built designs: First
// crossing's road (x 0 to 8), run in the simulation where a result is needed.
import { describe, expect, it } from 'vitest';
import { emptyDesign, type Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { diagnose } from '../../../src/learning/diagnosis';
import { buildContext } from '../../../src/learning/diagnosis/context';
import { vehicleLeftRoad } from '../../../src/learning/diagnosis/rules/vehicle-left-road';
import { vehicleStalled } from '../../../src/learning/diagnosis/rules/vehicle-stalled';
import { LEVELS } from '../../../src/levels';
import { createSimulation, type SimResult } from '../../../src/physics/dynamic/simulation';

const LEVEL: LevelSpec = LEVELS[0];
type Joint = [string, number, number];
type Member = [string, string, string, 'road' | 'wood' | 'steel' | 'cable'];

const design = (joints: Joint[], members: Member[]): Design => ({
  ...emptyDesign(),
  joints: joints.map(([id, x, y]) => ({ id, x, y })),
  members: members.map(([id, a, b, material]) => ({ id, a, b, material })),
});

/** A fake failed run: only the fields the rules read. */
function result(extra: Partial<SimResult>): SimResult {
  return { outcome: 'lose', reason: 'stalled', duration: 6, peakUtilisation: {}, maxDeflection: 0, broken: [], failure: null, leftRoad: null, ...extra };
}
const car = [{ id: 'car', state: 'driving' }];
const diag = (d: Design, r: SimResult, vehicles = car) => diagnose({ level: LEVEL, design: d, result: r, vehicles });
/** A rule on its own, so a hand-built (unbraced) road doesn't turn into the mechanism card first. */
const only = (rule: typeof vehicleStalled, d: Design, r: SimResult, vehicles = car) => {
  const ctx = buildContext({ level: LEVEL, design: d, result: r, vehicles });
  return { variant: rule.variant(ctx), card: rule.card(ctx), seeIt: rule.seeIt(ctx), rule: rule.id };
};
const REFERENCE = LEVELS[0].reference as Design;

describe('the stalled rule: steps and slopes at their boundaries', () => {
  it('a deck joint exactly 0.05 m off the approach road is not a step; just over it is', () => {
    const deckAt = (y: number) => design([['J0', 0.5, y], ['J1', 1.5, y]], [['M1', 'J0', 'J1', 'road']]);
    expect(only(vehicleStalled, deckAt(-0.05), result({})).variant, 'exactly 0.05 m is not a step').toBe('stuck');
    expect(only(vehicleStalled, deckAt(-0.06), result({})).variant, 'just over it is').toBe('step');
  });

  it('a first road joint 0.25 m below the road is a step, and says how far lower', () => {
    const d = design(
      [['J0', -0.1, -0.25], ['J1', 1, -0.25], ['J2', 2, 0]],
      [
        ['M1', 'J0', 'J1', 'road'],
        ['M2', 'J1', 'J2', 'road'],
      ],
    );
    const r = only(vehicleStalled, d, result({}));
    expect([r.rule, r.variant]).toEqual(['vehicle-stalled', 'step']);
    expect(r.card.what).toContain('the bridge is 0.25 m lower than the road');
    expect(r.seeIt).toMatchObject({ kind: 'build', focus: { kind: 'point' } });
  });

  it('a step higher than the road says "higher"', () => {
    const d = design([['J0', -0.1, 0.4], ['J1', 1, 0.4]], [['M1', 'J0', 'J1', 'road']]);
    const r = only(vehicleStalled, d, result({}));
    expect(r.variant).toBe('step');
    expect(r.card.what).toContain('0.4 m higher than the road');
  });

  it('a member rising exactly 25% is not a slope; one rising more is, and the steepest is named', () => {
    const at = (rise: number) => only(vehicleStalled, design([['J1', 1, rise], ['J2', 2, rise * 2]], [['M1', 'J1', 'J2', 'road'], ['M2', 'A1', 'J1', 'road']]), result({}));
    expect(at(0.25).variant).not.toBe('slope');
    const steep = at(0.4);
    expect([steep.rule, steep.variant]).toEqual(['vehicle-stalled', 'slope']);
    expect(steep.card.what).toContain('road member M1 rises 40%');
    expect(steep.seeIt).toEqual({ kind: 'build', focus: { kind: 'member', ids: ['M1'] } });
  });

  it('a stall with a flat, level road is the "stuck" variant, naming the stall time and pointing at nothing', () => {
    const r = diag(REFERENCE, result({}));
    expect([r.rule, r.variant]).toEqual(['vehicle-stalled', 'stuck']);
    expect(r.card.what).toBe('The car stopped moving forward for 5 s.');
    expect(r.seeIt).toEqual({ kind: 'build', focus: { kind: 'joints', ids: [] } });
  });
});

describe('road continuity and the left-the-road rule', () => {
  const fell = (extra: Partial<SimResult> = {}) => result({ reason: 'vehicle_fell', leftRoad: { vehicleId: 'car', time: 1, frontX: 3, members: ['M2'] }, ...extra });

  it('finds the gap nearest to where the vehicle left, and a road that starts short', () => {
    const gap = design(
      [['J1', 2, 0], ['J2', 4, 0], ['J3', 6, 0]],
      [['M1', 'A1', 'J1', 'road'], ['M3', 'J2', 'J3', 'road'], ['M4', 'J3', 'A2', 'road']],
    );
    const c = buildContext({ level: LEVEL, design: gap, result: fell(), vehicles: car });
    expect(c.coverage().gaps).toEqual([[2, 4]]);
    const d = only(vehicleLeftRoad, gap, fell(), [{ id: 'car', state: 'hanging' }]);
    expect([d.rule, d.variant]).toEqual(['vehicle-left-road', 'gap']);
    expect(d.card.what).toBe("The road isn't continuous: there's a gap from x = 2 m to x = 4 m, so the car was left hanging off the edge.");
    expect(d.seeIt).toMatchObject({ kind: 'build', focus: { kind: 'gap', from: { x: 2 }, to: { x: 4 } } });

    const startsShort = design([['J1', 2, 0], ['J2', 4, 0]], [['M1', 'J1', 'J2', 'road'], ['M2', 'J2', 'A2', 'road']]);
    const s = only(vehicleLeftRoad, startsShort, fell({ leftRoad: { vehicleId: 'car', time: 1, frontX: 1, members: [] } }));
    expect([s.rule, s.variant]).toEqual(['vehicle-left-road', 'road-end']);
    expect(s.card.what).toBe('The road starts at x = 2 m, 2 m from the near bank, so the car fell into the gap.');
  });

  it('no road at all is one gap across the whole span', () => {
    const d = diag(emptyDesign(), fell());
    expect([d.rule, d.variant]).toEqual(['vehicle-left-road', 'gap']);
    expect(d.card.what).toContain('a gap from x = 0 m to x = 8 m');
  });

  it('a continuous road with nothing broken is a tilt, centred on the road members under the wheels', () => {
    const d = diag(REFERENCE, fell());
    expect([d.rule, d.variant]).toEqual(['vehicle-left-road', 'tilt']);
    expect(d.seeIt).toEqual({ kind: 'build', focus: { kind: 'member', ids: ['M2'] } });
  });

  it('not-road (AC-M13-20): other-material members along the road covering at least half the missing stretch; off the line or less than half stays a gap', () => {
    const wood = (joints: Joint[], members: Member[]) => only(vehicleLeftRoad, design(joints, members), fell());
    // Half exactly (4 of 8 m) counts, and the card names the stretch the members cover.
    const half = wood([['J1', 2, 0], ['J2', 4, 0]], [['M1', 'A1', 'J1', 'wood'], ['M2', 'J1', 'J2', 'wood']]);
    expect([half.rule, half.variant]).toEqual(['vehicle-left-road', 'not-road']);
    expect(half.card.what).toBe("The road isn't continuous: from x = 0 m to x = 4 m your deck is wood, and wheels only roll on Road, so the car fell into the gap.");
    // Less than half stays a gap.
    expect(wood([['J1', 2, 0]], [['M1', 'A1', 'J1', 'wood']]).variant).toBe('gap');
    // 0.2 m off the line is not along the road.
    const off = wood([['J1', 2, 0.2], ['J2', 4, 0.2], ['J3', 6, 0.2]], [['M1', 'J1', 'J2', 'wood'], ['M2', 'J2', 'J3', 'wood'], ['M3', 'J3', 'A2', 'wood']]);
    expect(off.variant).toBe('gap');
    // 0.05 m off the line still is.
    expect(wood([['J1', 2, 0.05], ['J2', 4, 0.05]], [['M1', 'A1', 'J1', 'wood'], ['M2', 'J1', 'J2', 'wood'], ['M3', 'J2', 'A2', 'steel']]).variant).toBe('not-road');
    // Mixed materials are both named.
    const mixed = wood([['J1', 4, 0]], [['M1', 'A1', 'J1', 'wood'], ['M2', 'J1', 'A2', 'steel']]);
    expect(mixed.card.what).toContain('your deck is wood and steel');
  });
});

describe('the mechanism rule', () => {
  it('needs a continuous road, so a missing road piece is named as that, not as a fold', () => {
    const noMiddle = design(
      [['J1', 2, 0], ['J2', 4, 0], ['J3', 6, 0]],
      [['M1', 'A1', 'J1', 'road'], ['M3', 'J2', 'J3', 'road'], ['M4', 'J3', 'A2', 'road']],
    );
    expect(diag(noMiddle, result({ reason: 'vehicle_fell' })).rule).toBe('vehicle-left-road');
  });

  it('an empty design is not a mechanism', () => {
    expect(buildContext({ level: LEVEL, design: emptyDesign(), result: result({}), vehicles: car }).mechanism()).toEqual({ unstable: false, free: [] });
  });
});

describe('the failure position and priority', () => {
  it('the slider value is null under self-weight and with no failure, and in range for a failure on the bridge', () => {
    const ref = LEVELS[0].reference as Design;
    const sim = createSimulation(LEVEL, { ...emptyDesign(), ...ref });
    const run = sim.runUntilDone(70);
    expect(buildContext({ level: LEVEL, design: ref, result: run, vehicles: car }).s).toBeNull();
    const withFailure = { ...run, failure: { memberId: 'M1', anchorId: null, material: 'wood' as const, mode: 'tension' as const, force: 1, capacity: 1, utilisation: 1, vehicleXRatio: 0.5, neighbourForces: [], loadCase: 'vehicle' as const, time: 1 } };
    const s = buildContext({ level: LEVEL, design: ref, result: withFailure, vehicles: car }).s!;
    expect(s).toBeGreaterThan(0);
    expect(s).toBeLessThan(1);
    const own = { ...withFailure, failure: { ...withFailure.failure, loadCase: 'self-weight' as const } };
    expect(buildContext({ level: LEVEL, design: ref, result: own, vehicles: car }).s).toBeNull();
  });

  it('a passed run gets the generic card, and a loose input is accepted', () => {
    const d = diagnose({ level: LEVEL, design: LEVELS[0].reference, result: result({ outcome: 'win', reason: 'reached_goal' }), vehicles: [{ id: 'car', state: 'finished' }] });
    expect(d.rule).toBe('generic');
    expect(d.card.what).toMatch(/nothing to explain/);
  });
});

describe('the plain lead, The physics and the cable fix (AC-M13-19)', () => {
  const fell = (extra: Partial<SimResult> = {}) => result({ reason: 'vehicle_fell', ...extra });
  it('every card has a plain lead and a different, longer physics text', () => {
    for (const d of [diag(emptyDesign(), fell()), diag(REFERENCE, fell()), diag(emptyDesign(), result({ reason: 'timeout' }))]) {
      expect(d.card.why.length).toBeGreaterThan(0);
      expect(d.card.physics.length).toBeGreaterThan(0);
      expect(d.card.physics).not.toBe(d.card.why);
    }
  });

  it('the cable fix needs cable allowed and an anchor at least 2.5 m above the road', () => {
    const fail = { ...result({ reason: null as never, failure: { memberId: 'M1', mode: 'tension', material: 'wood', force: 9, capacity: 8, utilisation: 1.1, loadCase: 'self-weight', vehicleXRatio: null } as never }) };
    const withAnchor = (dy: number, cable: boolean): LevelSpec => ({
      ...LEVEL,
      materials: cable ? [...LEVEL.materials, 'cable'] : LEVEL.materials.filter((m) => m !== 'cable'),
      anchors: [...LEVEL.anchors, { id: 'H', x: -1, y: LEVEL.road!.start.y + dy, type: 'rock' }],
    });
    const d = design([['J1', 3, 0], ['J2', 5, 0]], [['M1', 'J1', 'J2', 'wood']]);
    const fix = (l: LevelSpec) => diagnose({ level: l, design: d, result: fail, vehicles: car });
    const first = (l: LevelSpec) => fix(l).card.fixes[0];
    const CABLE = 'Hold the middle up with cables from the high anchors.';
    const r = fix(withAnchor(2.5, true));
    expect(['bottom-chord-tension', 'deck-overload'], 'fixture check').toContain(r.rule);
    expect(first(withAnchor(2.5, true))).toBe(CABLE);
    expect(first(withAnchor(2.4, true))).not.toBe(CABLE);
    expect(first(withAnchor(6, false))).not.toBe(CABLE);
  });
});
