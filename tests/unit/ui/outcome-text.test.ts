// What the Test bar says happened (M23, AC-M23-53).
import { describe, expect, it } from 'vitest';
import { outcomeText } from '../../../src/ui/test-session';

describe('outcomeText', () => {
  it('names the vehicle, and tells hanging from falling', () => {
    const fell = { outcome: 'lose', reason: 'vehicle_fell' } as const;
    expect(outcomeText(fell, 'truck', true)).toBe('Failed: the truck was left hanging');
    expect(outcomeText(fell, 'truck')).toBe('Failed: the truck fell');
  });

  it('says when a bridge that held cost too much', () => {
    const made = { outcome: 'win', reason: 'reached_goal' } as const;
    expect(outcomeText(made, 'car', false, true)).toBe('Everyone made it across, but it cost too much');
    expect(outcomeText(made)).toBe('Success: every vehicle made it across');
  });
});
