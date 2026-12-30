import { expect, it } from 'vitest';
import { brokeLine, DESTROY_WORDS, order, story, type Press } from '../../../src/learning/destroy-words';

it('keeps the meteor secret in the live strip and says when rock fall is over', () => {
  expect(DESTROY_WORDS.shaking('extreme', 'extreme', 'rock')).toBe('Extreme rock fall · Look out above');
  expect(DESTROY_WORDS.waiting('car', 'rock')).toBe('Rock fall over · Waiting for the car to cross');
  // Revised 2026-12-30 (S19, the user agreed): the held line takes the presses.
  expect(DESTROY_WORDS.held([{ kind: 'rock', strength: 'extreme' }])).toBe('Extreme meteor · Road open.');
});

const twister: Press = { kind: 'tornado', strength: 'extreme' };

it('names the disasters since the bridge was whole, in short (S19)', () => {
  const avalanche: Press = { kind: 'snow', strength: 'extreme' };
  expect(story([avalanche, twister])).toBe('Extreme tornado, after an extreme avalanche');
  expect(order([twister, twister])).toBe('2 extreme tornadoes');
  expect(brokeLine([twister, twister], 1)).toBeNull();
  const many = Array<Press>(23).fill(twister);
  expect([0, 2, 3, 10, 20, 21].map((i) => brokeLine(many, i)!.split(' ')[4])).toEqual(['first', 'third', '4th', '11th', '21st', '22nd']);
});
