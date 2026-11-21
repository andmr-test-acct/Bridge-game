import { describe, expect, it } from 'vitest';
import { BROKEN_COLOUR, STRESS_COLOURS, stressBand } from '../../../src/render/stress-colours';

describe('stress bands', () => {
  it('uses a distinct colour per band and for broken members', () => {
    const colours = [...Object.values(STRESS_COLOURS), BROKEN_COLOUR];
    expect(new Set(colours).size).toBe(colours.length);
  });
  it('treats over-capacity and infinite utilisation as danger', () => {
    expect(stressBand(Infinity)).toBe('danger');
    expect(stressBand(1.5)).toBe('danger');
  });
});
