// PR A. S3 fix C keeps the ordinary explanation before the first visit.
import { expect, it } from 'vitest';
import type { EventCause } from '../../../src/core/event-plan';
import { diagnose } from '../../../src/learning/diagnosis';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { diagnosisFixture, DIAGNOSIS_FIXTURES, playOut } from '../../support/diagnosis';
import { SITE, starter } from '../s03/support';

const monster = (acting: boolean, before = false) =>
  ({ kind: 'monster', strength: 'severe', acting, ...(before ? { before: true } : {}) } as unknown as EventCause);
const text = (car: boolean) => 'The monster thumped the road' + (car ? ' while the bridge was carrying the car' : '') +
  ". A bridge that is fine for ordinary traffic can still break when it's hit this hard.";
for (const [when, event] of [
  ["during the monster's visit", monster(true)], ['after the monster left', monster(false)], ['before the monster came', monster(false, true)],
] as const) for (const car of [true, false]) {
  it(`AC-S5-06: ${when}, car on road ${car}, exact explanation and vehicle clause`, () => {
    const result: SimResult = {
      outcome: 'lose', reason: 'vehicle_fell', duration: 3, peakUtilisation: {}, maxDeflection: 0, broken: [], leftRoad: null,
      event, failure: { memberId: 'M7', anchorId: null, material: 'wood', mode: 'buckling', force: -50, capacity: 50,
        utilisation: 1, vehicleXRatio: car ? 0.4 : 0, neighbourForces: [], loadCase: car ? 'vehicle' : 'self-weight', time: 1, event },
    };
    const { card } = diagnose({ level: SITE, design: starter(), result, vehicles: [{ id: 'car', state: 'falling' }] });
    const tail = car ? "when the car's front wheels were 40% across." : 'with no vehicle on the bridge.';
    expect(card.what).toBe(`Wood member M7 failed in buckling at 100% of its capacity (50.0 kN against 50.0 kN) ${when}, ${tail}`);
    if (event.before) {
      const ordinary = diagnose({ level: SITE, design: starter(), vehicles: [{ id: 'car', state: 'falling' }],
        result: { ...result, event: undefined, failure: { ...result.failure!, event: undefined } } });
      expect(card.why).toBe(ordinary.card.why);
      expect(card.physics).toBe(ordinary.card.physics);
    } else {
      expect(card.why).toBe(text(car));
      expect(card.physics).toBe(text(car));
    }
  });
}
for (const name of DIAGNOSIS_FIXTURES) it(`AC-S5-06: ${name} uses only event rules, no building advice or estimate`, () => {
  const { level, design } = diagnosisFixture(name);
  const { result, vehicles } = playOut(level, design);
  const event = monster(true);
  const d = diagnose({ level, design, vehicles, result: { ...result, event, failure: result.failure && { ...result.failure, event } } });
  expect(['mechanism', 'vehicle-left-road', 'anchor-pullout', 'buckling', 'bottom-chord-tension', 'deck-overload', 'vehicle-stalled', 'generic']).toContain(d.rule);
  expect([d.card.title, d.card.what, d.card.why, d.card.physics].join(' ')).not.toMatch(/own weight|force analysis|estimate|\b(try|add|use|make|replace|change|brace|join|taller|deeper|lighter|shorter|stronger|thicker)\b/i);
  if (d.seeIt.kind === 'analysis') expect(d.seeIt).toHaveProperty('disaster', true);
  expect(d.card.why).toMatch(/^The monster thumped the road/);
  expect(d.card.physics).toBe(d.card.why);
});

for (const name of ['deck-gap', 'steep-road', 'timeout'] as const) it(`AC-S5-06: ${name} before the visit preserves the vehicle sentence`, () => {
  const { level, design } = diagnosisFixture(name);
  const { result, vehicles } = playOut(level, design);
  const ordinary = diagnose({ level, design, result, vehicles }).card;
  const card = diagnose({ level, design, result: { ...result, event: monster(false, true) }, vehicles }).card;
  expect(card.what).toContain('before the monster came');
  expect(card.what.replace(/,? before the monster came,?/, '')).toBe(ordinary.what);
  expect(card.why).toBe(ordinary.why);
  expect(card.physics).toBe(ordinary.physics);
});
