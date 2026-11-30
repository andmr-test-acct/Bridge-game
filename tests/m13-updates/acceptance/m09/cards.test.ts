// M9 acceptance: every card has the same four parts (AC-M9-10), the numbers on a card are right (AC-M9-11), the generic
// Revised 2026-11-30 for AC-M13-19: M9's Why text, with its key relationships, is now the card's "physics"; `why` is the plain lead (tested in tests/acceptance/m13/cards.test.ts).
// card's text (AC-M9-08), and the stalled card's text (AC-M9-18).
//
// Contract (docs/acceptance/M09-explanations.md, Conventions): diagnose(input).card is
// { title: string; what: string; why: string; fixes: string[] }. Numbers come from src/learning/format.ts: kN to one
// decimal place ("41.3 kN", without a sign), whole percentages, metres to at most 2 decimal places. Where the vehicle
// was: "the {vehicle}'s front wheels were N% across", N = round(failure.vehicleXRatio × 100), or from leftRoad.frontX
// over the same road, clamped to 0 to 100. The vehicle named is the one the banner names (the leading vehicle that
// didn't finish), or leftRoad.vehicleId after a vehicle left the road. SimResult gains
// leftRoad: null | { vehicleId; time; frontX; members } (open question 3). "What happened" for member and anchor failures
// is the first sentence below, then Force Analysis's figure (decision 5) as a second sentence, joined by a space.
// Every expected string here is built from the run and the static solver, not from the build.
import { describe, expect, it } from 'vitest';
import type { SimResult } from '../../../../src/physics/dynamic/simulation';
import { diagnose } from '../../../../src/learning/diagnosis';
import { analyseDesign } from '../../../../src/physics/static/analyse';
import {
  capital,
  diagnosisFixture,
  DIAGNOSIS_FIXTURES,
  failureS,
  freeJoints,
  kn,
  listAnd,
  namedVehicle,
  num,
  offEnding,
  pct,
  pctAcross,
  pctAcrossAt,
  playOut,
  roadOf,
  sentenceCount,
  vehicleName,
  type FixtureName,
} from '../../../support/diagnosis';
import type { LeftRoad, RuleId } from '../../../support/hook-m09';

interface Card {
  title: string;
  what: string;
  why: string;
  fixes: string[];
}
type ResultM9 = SimResult & { leftRoad?: LeftRoad | null };

/** The card's "The physics" text: M9's Why, unchanged (AC-M13-19). */
const physicsOf = (card: object) => (card as { physics: string }).physics;
const cache = new Map<FixtureName, ReturnType<typeof runOnce>>();
const run = (name: FixtureName) => {
  if (!cache.has(name)) cache.set(name, runOnce(name));
  return cache.get(name)!;
};
const runOnce = (name: FixtureName) => {
  const fx = diagnosisFixture(name);
  const played = playOut(fx.level, fx.design);
  const d = diagnose({ level: fx.level, design: fx.design, result: played.result, vehicles: played.vehicles }) as { rule: RuleId; variant: string | null; card: Card };
  return { fx, played, result: played.result as ResultM9, d, card: d.card };
};

/** Force Analysis's figure at the failure position (decision 5), or null when it's left out. */
function analysisSentence(name: FixtureName): string | null {
  const { fx, played } = run(name);
  const s = failureS(fx.level, fx.design, played.result);
  if (s === null) return null;
  const a = analyseDesign(fx.level, fx.design, { loadCase: 'vehicle', s });
  if (!a.stable) return null;
  const f = played.result.failure!;
  const u = f.memberId ? a.members[f.memberId].utilisation : a.reactions[f.anchorId!].utilisation!;
  const v = namedVehicle(played.vehicles);
  const u2 = pct(u);
  return `Force Analysis, with the ${v} in the same place, shows ${u2}%.${u2 < 100 ? ` The test can go higher, because the bridge moves and bounces as the ${v} drives on.` : ''}`;
}

/** "{Material} member {id} failed in {mode} at {u}% of its capacity ({force} kN against {capacity} kN) when …" */
function memberSentence(name: FixtureName): string {
  const { played } = run(name);
  const f = played.result.failure!;
  const v = namedVehicle(played.vehicles);
  const when = f.loadCase === 'self-weight' ? `under the bridge's own weight, before the ${v} reached the bridge.` : `when the ${v}'s front wheels were ${pctAcross(f.vehicleXRatio!)}% across.`;
  return `${capital(f.material!)} member ${f.memberId} failed in ${f.mode} at ${pct(f.utilisation)}% of its capacity (${kn(f.force)} kN against ${kn(f.capacity)} kN) ${when}`;
}

const MEMBER_FAILURES: FixtureName[] = ['long-wood-strut', 'self-weight-buckle', 'shallow-truss', 'long-deck-span', 'wood-tie', 'cable-compression'];

// ---- AC-M9-10 ----

describe('AC-M9-10: every card has the same four parts', () => {
  const KEY: Partial<Record<RuleId, string[]>> = {
    buckling: ['∝ 1/L²'],
    'bottom-chord-tension': ['÷ depth'],
    'deck-overload': ['÷ depth', 'span'],
    mechanism: ['triangle'],
    'anchor-pullout': ['pull-out capacity'],
    'cable-slack-collapse': ['only pull'],
    'vehicle-stalled': ['25%'],
  };
  for (const name of DIAGNOSIS_FIXTURES) {
    it(`AC-M9-10: ${name}: a title, What happened, a Why of 2 to 4 sentences with its key relationship, and 2 or 3 fixes`, () => {
      const { d, card } = run(name);
      expect(card.title.trim().length, 'a title').toBeGreaterThan(0);
      expect(card.what.trim().length, 'what happened').toBeGreaterThan(0);
      const n = sentenceCount(physicsOf(card));
      expect(n, `The physics has 2 to 4 sentences: "${physicsOf(card)}"`).toBeGreaterThanOrEqual(2);
      expect(n).toBeLessThanOrEqual(4);
      const keys = d.rule === 'vehicle-left-road' ? [d.variant === 'tilt' ? 'tilt' : 'continuous'] : (KEY[d.rule] ?? []);
      for (const k of keys) expect(physicsOf(card), `${d.rule}'s physics contains "${k}"`).toContain(k);
      expect(card.fixes.length, 'two or three fix options').toBeGreaterThanOrEqual(2);
      expect(card.fixes.length).toBeLessThanOrEqual(3);
      for (const f of card.fixes) expect(f.trim().length).toBeGreaterThan(0);
      expect(new Set(card.fixes).size, 'different options').toBe(card.fixes.length);
    });
  }

  it('AC-M9-10: buckling offers "shorten it by adding a joint and bracing the middle" and "a stiffer material"', () => {
    const { card } = run('long-wood-strut');
    expect(card.fixes.some((f) => f.includes('shorten it by adding a joint and bracing the middle'))).toBe(true);
    expect(card.fixes.some((f) => f.includes('a stiffer material'))).toBe(true);
  });
});

// ---- AC-M9-11 ----

describe('AC-M9-11: the numbers on a card are right', () => {
  for (const name of MEMBER_FAILURES) {
    it(`AC-M9-11: ${name}: "What happened" gives the failure's material, ID, mode, utilisation, force, capacity and the front wheels' position, then Force Analysis's figure`, () => {
      const { card } = run(name);
      const fa = analysisSentence(name);
      expect(card.what).toBe(fa === null ? memberSentence(name) : `${memberSentence(name)} ${fa}`);
    });
  }

  it('AC-M9-11: under self-weight the sentence ends "under the bridge’s own weight, before the car reached the bridge.", with no Force Analysis figure', () => {
    const { result, card } = run('self-weight-buckle');
    expect(result.failure!.loadCase, 'fixture check').toBe('self-weight');
    expect(card.what).toBe(memberSentence('self-weight-buckle'));
    expect(card.what).toContain("under the bridge's own weight, before the car reached the bridge.");
    expect(card.what).not.toContain('Force Analysis');
  });

  it('AC-M9-11: a soil anchor pull-out: "Soil anchor A1 pulled out: the ground had to hold … kN but can hold only … kN (…%), when …", then Force Analysis’s figure', () => {
    for (const name of ['soil-heavy', 'convoy-pullout'] as const) {
      const { played, card } = run(name);
      const f = played.result.failure!;
      const v = namedVehicle(played.vehicles);
      const first = `Soil anchor ${f.anchorId} pulled out: the ground had to hold ${kn(f.force)} kN but can hold only ${kn(f.capacity)} kN (${pct(f.utilisation)}%), when the ${v}'s front wheels were ${pctAcross(f.vehicleXRatio!)}% across.`;
      const fa = analysisSentence(name);
      expect(card.what, name).toBe(fa === null ? first : `${first} ${fa}`);
    }
  });

  it('AC-M9-11: convoys: the card names the vehicle the banner names, the leading one that didn’t finish', () => {
    const { played, card } = run('convoy-pullout');
    expect(played.vehicles.map((v) => v.id), 'fixture check: a car then a truck').toEqual(['car', 'truck']);
    const named = namedVehicle(played.vehicles);
    expect(card.what).toContain(`when the ${named}'s front wheels were`);
  });

  it('AC-M9-11: the Force Analysis figure is the static solver’s utilisation at the failure position, rounded', () => {
    const { fx, played, card } = run('long-wood-strut');
    const s = failureS(fx.level, fx.design, played.result)!;
    const u2 = pct(analyseDesign(fx.level, fx.design, { loadCase: 'vehicle', s }).members.M14.utilisation);
    expect(card.what).toContain(`, shows ${u2}%.`);
  });

  it('AC-M9-11: mechanism: the free joints, in the solver’s order', () => {
    const { fx, card } = run('square-unbraced');
    const free = freeJoints(fx.level, fx.design);
    expect(free.length, 'fixture check').toBeGreaterThan(1);
    expect(card.what).toBe(`Part of your bridge can move without stretching or squashing any member: joints ${listAnd(free)} are free to move.`);
  });

  it('AC-M9-11: a gap: "The road isn’t continuous: there’s a gap from x = 4 m to x = 6 m, so the car …"', () => {
    const { played, card } = run('deck-gap');
    const car = played.vehicles[0];
    expect(card.what).toBe(`The road isn't continuous: there's a gap from x = 4 m to x = 6 m, so the ${vehicleName(car.id)} ${offEnding(car.state)}.`);
  });

  it('AC-M9-11: a road that stops short: "The road stops at x = 6 m, 2 m short of the far bank, so the car …"', () => {
    const { played, card } = run('deck-short');
    const car = played.vehicles[0];
    expect(card.what).toBe(`The road stops at x = 6 m, 2 m short of the far bank, so the ${vehicleName(car.id)} ${offEnding(car.state)}.`);
  });

  // Decision 12 (was open question 3): the build adds the additive SimResult.leftRoad field.
  it('AC-M9-11: a tilt: "Nothing broke, but the road slopes too steeply for the car to drive on where its front wheels were, N% across", N from leftRoad.frontX', () => {
    const { fx, result, played, card } = run('tilt');
    expect(result.leftRoad, 'SimResult.leftRoad is recorded').toBeTruthy();
    const lr = result.leftRoad!;
    expect(lr.vehicleId).toBe('car');
    const p = pctAcrossAt(fx.level, lr.frontX);
    const state = played.vehicles.find((v) => v.id === lr.vehicleId)!.state;
    expect(card.what).toBe(`Nothing broke, but the road slopes too steeply for the car to drive on where its front wheels were, ${p}% across, so it ${offEnding(state)}.`);
  });

  // Decision 12 (was open question 3): leftRoad, recorded when the first vehicle left the road (AC-M5-23).
  it('AC-M9-11: leftRoad is null when no vehicle left the road, and names the vehicle, time, front axle and road members after a fall', () => {
    const { result: timedOut } = run('timeout');
    expect('leftRoad' in timedOut, 'the field is always there').toBe(true);
    expect(timedOut.leftRoad, 'nobody left the road').toBeNull();
    for (const name of ['deck-gap', 'deck-short', 'tilt'] as const) {
      const { result } = run(name);
      expect(result.leftRoad, name).toMatchObject({ vehicleId: 'car' });
      expect(result.leftRoad!.time).toBeGreaterThan(0);
      expect(result.leftRoad!.time).toBeLessThanOrEqual(result.duration + 1e-9);
      expect(Array.isArray(result.leftRoad!.members)).toBe(true);
    }
    expect(run('tilt').result.leftRoad!.members.length, 'the tilted road members under its wheels').toBeGreaterThan(0);
  });
});

// ---- AC-M9-08 ----

describe('AC-M9-08: the generic card', () => {
  it('AC-M9-08: a member failing in tension: What gives its material, ID, mode, force, capacity and utilisation; Why explains tension in general', () => {
    const { played, card } = run('wood-tie');
    const f = played.result.failure!;
    for (const part of [capital(f.material!), f.memberId!, 'tension', `${kn(f.force)} kN`, `${kn(f.capacity)} kN`, `${pct(f.utilisation)}%`]) expect(card.what).toContain(part);
    expect(physicsOf(card)).toContain('pulled harder than its material can take');
  });

  it('AC-M9-08: a timeout: "Time ran out after 2 s before every vehicle crossed."', () => {
    const { played, card } = run('timeout');
    expect(played.result.duration, 'fixture check: a 2 s time limit').toBeCloseTo(2, 6);
    expect(card.what).toBe(`Time ran out after ${num(played.result.duration)} s before every vehicle crossed.`);
  });
});

// ---- AC-M9-18 ----

describe('AC-M9-18: the vehicle got stuck', () => {
  it('AC-M9-18: slope: "The car got stuck: road member M2 rises 50%, more than the 25% a vehicle can climb."', () => {
    const { card } = run('steep-road');
    expect(card.what).toBe('The car got stuck: road member M2 rises 50%, more than the 25% a vehicle can climb.');
  });

  it('AC-M9-18: step: "The car got stuck at a step and the climb back up to the road: where the road meets the bridge at x = 0 m, the bridge is 0.25 m lower than the road."', () => {
    const { fx, card } = run('step-road');
    const r = roadOf(fx.level);
    expect(card.what).toBe(`The car got stuck at a step and the climb back up to the road: where the road meets the bridge at x = ${num(r.start.x)} m, the bridge is 0.25 m lower than the road.`);
  });

  it('AC-M9-18: stuck: "The car stopped moving forward for 5 s."', () => {
    const steep = run('steep-road');
    const flat = diagnosisFixture('timeout');
    const d = diagnose({ level: flat.level, design: flat.design, result: steep.played.result, vehicles: steep.played.vehicles }) as { variant: string; card: Card };
    expect(d.variant, 'fixture check: neither slope nor step').toBe('stuck');
    expect(d.card.what).toBe(`The car stopped moving forward for ${flat.level.stallSeconds ?? 5} s.`);
  });

  it('AC-M9-18: in every variant, Why explains grip, and that a vehicle can’t climb more than 25% (1 in 4)', () => {
    for (const name of ['steep-road', 'step-road'] as const) {
      const { card } = run(name);
      expect(physicsOf(card), name).toMatch(/grip/);
      expect(physicsOf(card), name).toContain('25%');
      expect(physicsOf(card), name).toContain('1 in 4');
    }
  });
});
