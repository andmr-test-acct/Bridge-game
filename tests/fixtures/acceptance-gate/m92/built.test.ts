// Fixture for AC-M2-12: one finished criterion that fails and one that passes, for runs with a "built" list.
import { expect, it } from 'vitest';

it('AC-M92-01: gate fixture, fails', () => {
  expect('deliberately failing').toBe('passing');
});

it('AC-M92-02: gate fixture, passes', () => {
  expect(1 + 1).toBe(2);
});
