// S9 PR A: a rock-fall plan is JSON-safe plain data, and nothing changes for the other plans.
import { describe, expect, it } from 'vitest';
import { parseEventPlan } from '../../../src/core/event-plan';
import { plan, STRENGTHS } from '../s03/support';

const rock = { version: 1, kind: 'rock', strength: 'severe', aim: 7, startFrame: 30, seed: 5 };

describe('AC-S9-01', () => {
  it.each(STRENGTHS)('AC-S9-01: a %s rock-fall plan is accepted and survives a JSON round trip unchanged', (strength) => {
    for (const aim of [0, 7.5, 14]) {
      const input = { ...rock, strength, aim };
      const parsed = parseEventPlan(JSON.parse(JSON.stringify(input)));
      expect(parsed).toStrictEqual({ ok: true, plan: input });
      if (parsed.ok) expect(parseEventPlan(JSON.parse(JSON.stringify(parsed.plan)))).toStrictEqual(parsed);
    }
  });

  it('AC-S9-01: a rock-fall plan with a missing or non-finite aim is refused without throwing', () => {
    expect(parseEventPlan(rock).ok, 'fixture check: with its aim it is accepted').toBe(true);
    const bare = Object.fromEntries(Object.entries(rock).filter(([k]) => k !== 'aim'));
    for (const raw of [bare, ...[undefined, null, '7', NaN, Infinity, -Infinity].map((aim) => ({ ...rock, aim }))]) {
      const parsed = parseEventPlan(raw);
      expect(parsed.ok, String((raw as { aim?: unknown }).aim)).toBe(false);
      if (!parsed.ok) expect(parsed.reason.length).toBeGreaterThan(5);
    }
  });

  it('AC-S9-01: quake and monster plans parse as before, and there is no meteor kind', () => {
    expect(parseEventPlan(rock).ok, 'fixture check: rock fall exists').toBe(true);
    for (const input of [plan('strong'), { ...rock, kind: 'monster' }]) expect(parseEventPlan(input)).toStrictEqual({ ok: true, plan: input });
    expect(parseEventPlan({ ...plan('strong'), aim: 7 }).ok, 'a quake has no aim').toBe(false);
    expect(parseEventPlan({ ...rock, kind: 'monster', aim: undefined }).ok, 'a monster needs one').toBe(false);
    expect(parseEventPlan({ ...rock, kind: 'meteor' }).ok).toBe(false);
  });
});
