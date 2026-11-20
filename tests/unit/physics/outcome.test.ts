// Unit: win and lose rules.
import { describe, expect, it } from 'vitest';
import { decideOutcome } from '../../../src/physics/dynamic/outcome';

const v = (s: Partial<{ finished: boolean; fallen: boolean; stalled: boolean }> = {}) => ({ finished: false, fallen: false, stalled: false, ...s });

describe('decideOutcome', () => {
  it('keeps going while vehicles are on their way', () => {
    expect(decideOutcome([v(), v({ finished: true })], 3, 60)).toBeNull();
  });
  it('wins only when every vehicle has finished', () => {
    expect(decideOutcome([v({ finished: true }), v({ finished: true })], 3, 60)).toEqual({ outcome: 'win', reason: 'reached_goal' });
  });
  it('never wins with no vehicles', () => {
    expect(decideOutcome([], 3, 60)).toBeNull();
  });
  it('a fall loses, even if another vehicle finished or stalled', () => {
    expect(decideOutcome([v({ finished: true }), v({ fallen: true, stalled: true })], 3, 60)).toEqual({ outcome: 'lose', reason: 'vehicle_fell' });
  });
  it('a stall loses; the time limit loses last', () => {
    expect(decideOutcome([v({ stalled: true })], 60, 60)).toEqual({ outcome: 'lose', reason: 'stalled' });
    expect(decideOutcome([v()], 60, 60)).toEqual({ outcome: 'lose', reason: 'timeout' });
    expect(decideOutcome([v()], 59.99, 60)).toBeNull();
  });
});
