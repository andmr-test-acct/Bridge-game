// AC-S3-02: an earthquake plan is JSON-safe, and parseEventPlan refuses anything else without throwing.
import { describe, expect, it } from 'vitest';
import { parseEventPlan } from '../../../src/core/event-plan';

const good = { version: 1, kind: 'quake', strength: 'severe', startFrame: 30, seed: 12345 };

describe('AC-S3-02', () => {
  it.each(['strong', 'severe', 'extreme'])('AC-S3-02: a %s plan is accepted and survives a JSON round trip unchanged', (strength) => {
    const input = { ...good, strength };
    const parsed = parseEventPlan(JSON.parse(JSON.stringify(input)));
    expect(parsed).toEqual({ ok: true, plan: input });
    if (parsed.ok) expect(parseEventPlan(JSON.parse(JSON.stringify(parsed.plan)))).toEqual(parsed);
  });

  it('AC-S3-02: a start frame and a seed of 0 are valid whole numbers', () => {
    const input = { ...good, startFrame: 0, seed: 0 };
    expect(parseEventPlan(input)).toEqual({ ok: true, plan: input });
  });

  const without = (key: string) => Object.fromEntries(Object.entries(good).filter(([k]) => k !== key));
  it.each<[string, unknown]>([
    ['an unknown version', { ...good, version: 2 }],
    ['a missing version', without('version')],
    ['an unknown kind', { ...good, kind: 'meteor' }],
    ['a missing kind', without('kind')],
    ['an unknown strength', { ...good, strength: 'Severe' }],
    ['a missing strength', without('strength')],
    ['a missing start frame', without('startFrame')],
    ['a negative start frame', { ...good, startFrame: -1 }],
    ['a fractional start frame', { ...good, startFrame: 1.5 }],
    ['a non-numeric start frame', { ...good, startFrame: '30' }],
    ['a NaN start frame', { ...good, startFrame: NaN }],
    ['a missing seed', without('seed')],
    ['a negative seed', { ...good, seed: -5 }],
    ['a fractional seed', { ...good, seed: 0.5 }],
    ['a non-numeric seed', { ...good, seed: '1' }],
    ['an infinite seed', { ...good, seed: Infinity }],
    ['null', null],
    ['a string', 'quake'],
    ['an array', [good]],
  ])('AC-S3-02: %s is refused with a reason, without throwing', (_name, raw) => {
    expect(parseEventPlan(good).ok, 'fixture check: the good plan is accepted').toBe(true);
    const parsed = parseEventPlan(raw);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.reason.length, 'a reason you can read').toBeGreaterThan(5);
  });
});

// Revised 2026-12-26 (S5: accept aimed monster plans; the user agreed)
it('AC-S3-02: Monster needs aim and Earthquake forbids it', () => {
  const input = { ...good, kind: 'monster', aim: 7 };
  expect(parseEventPlan(input)).toEqual({ ok: true, plan: input });
  expect(parseEventPlan({ ...good, kind: 'monster' }).ok).toBe(false);
  expect(parseEventPlan({ ...good, aim: 7 }).ok).toBe(false);
});
