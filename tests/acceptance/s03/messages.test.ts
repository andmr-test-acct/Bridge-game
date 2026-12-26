// AC-S3-06: the messages for a run with events. The results are hand-built for the wording tests (diagnose() needs no
// run), and the M9 diagnosis fixtures with `event` added cover every rule. Ordinary runs keep today's words.
import { describe, expect, it } from 'vitest';
import { diagnose, RULES, type Diagnosis } from '../../../src/learning/diagnosis';
import type { EventCause } from '../../../src/core/event-plan';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { DIAGNOSIS_FIXTURES, diagnosisFixture, namedVehicle, playOut, type FixtureName } from '../../support/diagnosis';
import { SITE, starter } from './support';

// Revised 2026-12-25 (the clause about carrying the vehicle only when it was on the bridge; the user agreed)
const eventText = (vehicle: string, onBridge: boolean) =>
  `The earthquake shook the ground under the supports${onBridge ? ` while the bridge was carrying the ${vehicle}` : ''}. A bridge that is fine for ordinary traffic can still break when the ground moves.`;
/** The vehicle was on the bridge: a break with loadCase 'vehicle', or, with no break, the vehicle left the road. */
const onBridge = (r: SimResult) => (r.failure ? r.failure.loadCase === 'vehicle' : !!r.leftRoad);
/** Building advice: verbs that tell you what to change, and the comparisons today's cards use for it. */
const ADVICE = /\b(try|add|use|make|replace|change|brace|join|keep|taller|deeper|lighter|shorter|stronger|thicker|more anchors|triangles|steel takes)\b/i;

const cause = (acting: boolean): EventCause => ({ kind: 'quake', strength: 'severe', acting });
// Revised 2026-12-26 (A: before any shake; B: "with no vehicle on the bridge"; found in the PR A build; the user agreed)
const BEFORE: EventCause = { ...cause(false), before: true };
type Failure = NonNullable<SimResult['failure']>;

/** A failed run of the starter with one broken piece, as the simulation would report it. */
function failed(over: Partial<Failure>, event?: EventCause): SimResult {
  const failure: Failure = {
    memberId: 'M7',
    anchorId: null,
    material: 'wood',
    mode: 'buckling',
    force: -50,
    capacity: 50,
    utilisation: 1,
    vehicleXRatio: 0.4,
    neighbourForces: [],
    loadCase: 'vehicle',
    time: 1,
    ...over,
    ...(event ? { event } : {}),
  };
  return { outcome: 'lose', reason: 'vehicle_fell', duration: 3, peakUtilisation: {}, maxDeflection: 0, broken: [], failure, leftRoad: null, ...(event ? { event } : {}) };
}

const card = (result: SimResult): Diagnosis => diagnose({ level: SITE, design: starter(), result, vehicles: [{ id: 'car', state: 'falling' }] });

const MEMBER = 'Wood member M7 failed in buckling at 100% of its capacity (50.0 kN against 50.0 kN)';
const ANCHOR = 'Soil anchor A1 pulled out: the ground had to hold 60.0 kN but can hold only 50.0 kN (120%),';
const anchorFailure: Partial<Failure> = { memberId: null, anchorId: 'A1', material: null, mode: 'anchor_pullout', force: 60, capacity: 50, utilisation: 1.2 };

describe('AC-S3-06', () => {
  it.each<[string, Partial<Failure>, boolean, string]>([
    ['shaking, the car on the bridge', {}, true, `${MEMBER} during the earthquake, when the car's front wheels were 40% across.`],
    ['shaking, no vehicle on the bridge', { loadCase: 'self-weight', vehicleXRatio: 0 }, true, `${MEMBER} during the earthquake, with no vehicle on the bridge.`],
    ['stopped, the car on the bridge', {}, false, `${MEMBER} after the earthquake stopped, when the car's front wheels were 40% across.`],
    ['stopped, no vehicle on the bridge', { loadCase: 'self-weight', vehicleXRatio: 0 }, false, `${MEMBER} after the earthquake stopped, with no vehicle on the bridge.`],
    ['an anchor, shaking', anchorFailure, true, `${ANCHOR} during the earthquake, when the car's front wheels were 40% across.`],
    ['an anchor, stopped, no vehicle on the bridge', { ...anchorFailure, loadCase: 'self-weight', vehicleXRatio: 0 }, false, `${ANCHOR} after the earthquake stopped, with no vehicle on the bridge.`],
  ])('AC-S3-06: What happened, %s', (_name, over, acting, what) => {
    const result = failed(over, cause(acting));
    const d = card(result);
    expect(d.card.what).toBe(what);
    expect(d.card.why).toBe(eventText('car', onBridge(result)));
    expect(d.card.physics).toBe(eventText('car', onBridge(result)));
  });

  it('AC-S3-06: What happened, before any shake has started', () => {
    expect(card(failed({}, BEFORE)).card.what).toBe(`${MEMBER} before the earthquake began, when the car's front wheels were 40% across.`);
    expect(card(failed({ loadCase: 'self-weight', vehicleXRatio: 0 }, BEFORE)).card.what).toBe(`${MEMBER} before the earthquake began, with no vehicle on the bridge.`);
    expect(card(failed({ ...anchorFailure }, BEFORE)).card.what).toBe(`${ANCHOR} before the earthquake began, when the car's front wheels were 40% across.`);
  });

  it('AC-S3-06: ordinary runs keep exactly today’s words', () => {
    const d = card(failed({}));
    expect(d.card.what.startsWith(`${MEMBER} when the car's front wheels were 40% across.`)).toBe(true);
    expect(card(failed({ loadCase: 'self-weight', vehicleXRatio: 0 })).card.what.startsWith(`${MEMBER} under the bridge's own weight, before the car reached the bridge.`)).toBe(true);
    expect(d.card.why).toMatch(/^A long piece that's being squeezed bends sideways/);
    expect(d.seeIt).not.toHaveProperty('disaster');
  });

  /** Every rule but the cable-slack one may speak for a run with events. */
  const MAY_SPEAK = ['mechanism', 'vehicle-left-road', 'anchor-pullout', 'buckling', 'bottom-chord-tension', 'deck-overload', 'vehicle-stalled', 'generic'];
  /** These say when it happened; a mechanism card describes the shape, not a moment. */
  const TIMED = MAY_SPEAK.filter((r) => r !== 'mechanism');

  const play = (name: FixtureName) => {
    const f = diagnosisFixture(name);
    const played = playOut(f.level, f.design);
    return { f, ...played };
  };
  const withEvent = (result: SimResult, acting: boolean): SimResult => ({
    ...result,
    event: cause(acting),
    failure: result.failure ? { ...result.failure, event: cause(acting) } : null,
  });

  it('AC-S3-06: the rules that may speak for an event run are every rule but cable-slack-collapse, and each is covered', () => {
    expect([...MAY_SPEAK, 'cable-slack-collapse'].sort()).toEqual(RULES.map((r) => r.id).sort());
    const covered = DIAGNOSIS_FIXTURES.map((n) => diagnosisFixture(n).expect.rule);
    expect([...new Set(covered)].sort()).toEqual(RULES.map((r) => r.id).sort());
  });

  it.each(DIAGNOSIS_FIXTURES.flatMap((name) => [true, false].map((acting) => [name, acting] as const)))(
    'AC-S3-06: %s as an event run (acting %s) blames no weight, gives no estimate and no advice',
    (name, acting) => {
      const { f, result, vehicles } = play(name);
      const ordinary = diagnose({ level: f.level, design: f.design, result, vehicles });
      expect(ordinary.rule, 'fixture check: today’s rule').toBe(f.expect.rule);
      const d = diagnose({ level: f.level, design: f.design, result: withEvent(result, acting), vehicles });
      expect(MAY_SPEAK).toContain(d.rule);
      if (ordinary.rule !== 'cable-slack-collapse') expect(d.rule).toBe(ordinary.rule);

      for (const text of [d.card.title, d.card.what, d.card.why, d.card.physics]) {
        expect(text).not.toMatch(/own weight/i);
        expect(text).not.toMatch(/Force Analysis/);
      }
      for (const text of [d.card.what, d.card.why, d.card.physics]) expect(text).not.toMatch(ADVICE);
      const vehicle = namedVehicle(vehicles);
      expect(d.card.why).toBe(eventText(vehicle, onBridge(result)));
      expect(d.card.physics).toBe(eventText(vehicle, onBridge(result)));

      const phrase = acting ? 'during the earthquake' : 'after the earthquake stopped';
      if (TIMED.includes(d.rule)) {
        expect(d.card.what).toContain(phrase);
        expect(d.card.what).not.toContain(acting ? 'after the earthquake' : 'during the earthquake');
        // A vehicle that left the road or didn't get across: today's sentence, with only the phrase added.
        if (!result.failure) expect(d.card.what.replace(new RegExp(`,? ${phrase},?`), '')).toBe(ordinary.card.what);
      }
      if (d.seeIt.kind === 'analysis') expect(d.seeIt).toHaveProperty('disaster', true);
    },
  );

  it.each<FixtureName>(['deck-gap', 'steep-road', 'timeout'])('AC-S3-06: %s with nothing broken, before any shake has started, says so', (name) => {
    const { f, result, vehicles } = play(name);
    expect(result.failure, 'fixture check: nothing broke').toBeNull();
    const what = (r: SimResult) => diagnose({ level: f.level, design: f.design, result: r, vehicles }).card.what;
    expect(what({ ...result, event: BEFORE })).toContain('before the earthquake began');
    expect(what({ ...result, event: BEFORE }).replace(/,? before the earthquake began,?/, '')).toBe(what(result));
  });

  // Revised 2026-12-26 (C: before any shake, the ordinary explanation; found in the PR A build; the user agreed)
  it.each(DIAGNOSIS_FIXTURES.filter((name) => diagnosisFixture(name).expect.rule !== 'cable-slack-collapse'))('AC-S3-06: %s before any shake has started keeps the ordinary why and physics', (name) => {
    const { f, result, vehicles } = play(name);
    const ordinary = diagnose({ level: f.level, design: f.design, result, vehicles });
    const d = diagnose({ level: f.level, design: f.design, result: { ...result, event: BEFORE, failure: result.failure ? { ...result.failure, event: BEFORE } : null }, vehicles });
    expect(d.rule).toBe(ordinary.rule);
    expect([d.card.why, d.card.physics]).toEqual([ordinary.card.why, ordinary.card.physics]);
    expect(d.card.what).not.toMatch(/own weight|Force Analysis/);
  });

  it('AC-S3-06: the cable-slack rule does not match an event run', () => {
    const { f, result, vehicles } = play('cable-compression');
    expect(diagnose({ level: f.level, design: f.design, result, vehicles }).rule, 'fixture check').toBe('cable-slack-collapse');
    expect(diagnose({ level: f.level, design: f.design, result: withEvent(result, true), vehicles }).rule).not.toBe('cable-slack-collapse');
  });
});

// Revised 2026-12-26 (S5: kind determines event words; the user agreed)
it('AC-S3-06: diagnosis names the disaster that caused the break', () => {
  const d = card(failed({}, { ...cause(true), kind: 'monster' } as unknown as EventCause));
  expect(d.card.what).toContain("during the monster's visit");
  expect(d.card.why).toContain('The monster thumped the road');
});
