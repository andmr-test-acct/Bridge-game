import { expect, it } from 'vitest';
import { DESTROY_WORDS } from '../../../src/learning/destroy-words';

it('keeps the meteor secret in the live strip and says when rock fall is over', () => {
  expect(DESTROY_WORDS.shaking('extreme', 'extreme', 'rock')).toBe('Extreme rock fall · Look out above');
  expect(DESTROY_WORDS.waiting('car', 'rock')).toBe('Rock fall over · Waiting for the car to cross');
  expect(DESTROY_WORDS.held('extreme', 'rock')).toBe('Extreme meteor · Road open.');
});
