import { describe, expect, it } from 'vitest';
import { mix, rgbOf } from '../../../src/core/colour';

describe('colour maths', () => {
  it('reads #rrggbb', () => expect(rgbOf('#102030')).toEqual([16, 32, 48]));
  it('mixes channel by channel, rounded: 0 is a, 1 is b, 0.5 the middle', () => {
    expect(mix('#102030', '#ffffff', 0)).toBe('#102030');
    expect(mix('#102030', '#ffffff', 1)).toBe('#ffffff');
    expect(mix('#000000', '#ffffff', 0.5)).toMatch(/^#(7f|80){3}$/);
  });
});
