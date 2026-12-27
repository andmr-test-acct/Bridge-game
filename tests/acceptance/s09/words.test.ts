// S9 PR A: the words say it was rock fall or a meteor (AC-S9-05). The wording is still "check in play-test"; these
// assert the sentences as the criterion quotes them.
import { expect, it } from 'vitest';
import type { EventCause, EventStrength } from '../../../src/core/event-plan';
import { diagnose } from '../../../src/learning/diagnosis';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { diagnosisFixture, DIAGNOSIS_FIXTURES, playOut } from '../../support/diagnosis';
import { SITE, starter } from '../s03/support';

const rock = (strength: EventStrength, acting: boolean, before = false) =>
  ({ kind: 'rock', strength, acting, ...(before ? { before: true } : {}) }) as unknown as EventCause;

const WHEN = {
  rock: { during: 'during the rock fall', after: 'after the rock fall ended', before: 'before the rocks came', did: 'Falling rocks hit the bridge' },
  meteor: { during: 'during the meteor strike', after: 'after the meteor strike', before: 'before the meteor came', did: 'A meteor hit the bridge' },
};
const END = ". A bridge that is fine for ordinary traffic can still break when it's hit this hard.";

const CLAUSES = [
  { name: 'the car on the road', loadCase: 'vehicle' as const, tail: "when the car's front wheels were 40% across.", carrying: true },
  { name: 'no vehicle on the bridge', loadCase: 'self-weight' as const, tail: 'with no vehicle on the bridge.', carrying: false },
];

for (const strength of ['strong', 'severe', 'extreme'] as const) {
  const words = strength === 'extreme' ? WHEN.meteor : WHEN.rock;
  for (const moment of ['during', 'after', 'before'] as const) {
    for (const clause of CLAUSES) {
      it(`AC-S9-05: ${strength}, ${words[moment]}, ${clause.name}: the sentence and the explanation`, () => {
        const event = rock(strength, moment === 'during', moment === 'before');
        const result: SimResult = {
          outcome: 'lose', reason: 'vehicle_fell', duration: 3, peakUtilisation: {}, maxDeflection: 0, broken: [], leftRoad: null,
          event,
          failure: {
            memberId: 'M7', anchorId: null, material: 'wood', mode: 'buckling', force: -50, capacity: 50, utilisation: 1,
            vehicleXRatio: clause.carrying ? 0.4 : 0, neighbourForces: [], loadCase: clause.loadCase, time: 1, event,
          },
        };
        const input = { level: SITE, design: starter(), vehicles: [{ id: 'car', state: 'falling' as const }] };
        const { card } = diagnose({ ...input, result });
        expect(card.what).toBe(`Wood member M7 failed in buckling at 100% of its capacity (50.0 kN against 50.0 kN) ${words[moment]}, ${clause.tail}`);
        if (moment === 'before') {
          const plain = diagnose({ ...input, result: { ...result, event: undefined, failure: { ...result.failure!, event: undefined } } });
          expect(card.why).toBe(plain.card.why);
          expect(card.physics).toBe(plain.card.physics);
        } else {
          const why = words.did + (clause.carrying ? ' while it was carrying the car' : '') + END;
          expect(card.why).toBe(why);
          expect(card.physics).toBe(why);
        }
      });
    }
  }
}

for (const strength of ['severe', 'extreme'] as const) {
  for (const name of DIAGNOSIS_FIXTURES) {
    it(`AC-S9-05: ${name} after ${strength} rock fall keeps the event rules, with no advice or estimate`, () => {
      const { level, design } = diagnosisFixture(name);
      const { result, vehicles } = playOut(level, design);
      const event = rock(strength, true);
      const d = diagnose({ level, design, vehicles, result: { ...result, event, failure: result.failure && { ...result.failure, event } } });
      expect(['mechanism', 'vehicle-left-road', 'anchor-pullout', 'buckling', 'bottom-chord-tension', 'deck-overload', 'vehicle-stalled', 'generic']).toContain(d.rule);
      expect([d.card.title, d.card.what, d.card.why, d.card.physics].join(' ')).not.toMatch(/own weight|force analysis|estimate|earthquake|monster|\b(try|add|use|make|replace|change|brace|join|taller|deeper|lighter|shorter|stronger|thicker)\b/i);
      if (d.seeIt.kind === 'analysis') expect(d.seeIt).toHaveProperty('disaster', true);
      expect(d.card.why.startsWith((strength === 'extreme' ? WHEN.meteor : WHEN.rock).did)).toBe(true);
      expect(d.card.physics).toBe(d.card.why);
    });
  }
}

for (const name of ['deck-gap', 'steep-road', 'timeout'] as const) {
  it(`AC-S9-05: ${name} before the rocks came keeps the ordinary words around it`, () => {
    const { level, design } = diagnosisFixture(name);
    const { result, vehicles } = playOut(level, design);
    const ordinary = diagnose({ level, design, result, vehicles }).card;
    const card = diagnose({ level, design, result: { ...result, event: rock('severe', false, true) }, vehicles }).card;
    expect(card.what).toContain('before the rocks came');
    expect(card.what.replace(/,? before the rocks came,?/, '')).toBe(ordinary.what);
    expect(card.why).toBe(ordinary.why);
    expect(card.physics).toBe(ordinary.physics);
  });
}
