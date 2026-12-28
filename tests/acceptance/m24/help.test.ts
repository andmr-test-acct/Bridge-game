// M24, B-021 (AC-M24-04): "Moving around" ends How to build, with words for a mouse and for touch. The sheet is help.spec.ts.
import { describe, expect, it } from 'vitest';
import { MOVING_TIP } from '../../../src/learning/intros';

describe('AC-M24-04: the Moving around tip', () => {
  it('AC-M24-04: it is open from the first level, with a picture and words for each pointer', () => {
    const tip = MOVING_TIP;
    expect([tip.title, tip.level]).toEqual(['Moving around', 'first-crossing']);
    expect(tip.mouse).toBe('Scroll to zoom. Drag with the right button to move. View, then Fit view, shows it all again.');
    expect(tip.text).toBe('Pinch with two fingers to zoom, and drag them to move. View, then Fit view, shows it all again.');
    expect(tip.picture).toContain('<svg');
  });
});
