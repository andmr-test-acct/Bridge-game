// Fixture for AC-M2-12: a milestone whose acceptance tests fail on purpose.
import { expect, it } from 'vitest';

it('gate-fixture-m91-should-fail', () => {
  expect('deliberately failing').toBe('passing');
});
