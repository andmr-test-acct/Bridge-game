import { expect, it } from 'vitest';
import { parseEventPlan } from '../../../src/core/event-plan';

const good = { version: 1, kind: 'quake', strength: 'severe', startFrame: 0, seed: 1 };

it('accepts a plan, without anything extra in it', () => {
  expect(parseEventPlan({ ...good, note: 'x' })).toEqual({ ok: true, plan: good });
});

it.each([['version', 2], ['kind', 'flood'], ['strength', 'mild'], ['startFrame', -1], ['seed', 0.5]])('names what is wrong with a bad %s', (key, value) => {
  const words = key === 'startFrame' ? 'start frame' : key;
  expect(parseEventPlan({ ...good, [key]: value })).toEqual({ ok: false, reason: `Unknown or missing ${words}` });
});

it('refuses nothing at all without throwing', () => {
  expect(parseEventPlan(undefined).ok).toBe(false);
});
