// The game's own sin, cos, atan and atan2, and hypot: built from + − × ÷ and Math.sqrt only, so every engine gives
// the same bits (docs/ideas/same-physics-spec.md). Accuracy is checked against Node's Math.* (to 1e-12, measured 4e-16).
import { describe, expect, it } from 'vitest';
import { atan, atan2, cos, hypot, sin } from '../../../src/core/trig';

/** A fixed pseudo-random sequence in [0, 1). */
function seq(n: number, seed = 1): number[] {
  let s = seed;
  return Array.from({ length: n }, () => (s = (s * 16807) % 2147483647) / 2147483647);
}

describe('trig', () => {
  it('sin and cos agree with Math to 1e-12 over ±100 rad', () => {
    for (const u of seq(20000)) {
      const x = (u - 0.5) * 200;
      expect(Math.abs(sin(x) - Math.sin(x))).toBeLessThan(1e-12);
      expect(Math.abs(cos(x) - Math.cos(x))).toBeLessThan(1e-12);
    }
  });

  it('sin and cos are accurate near the quadrant edges (multiples of π/4)', () => {
    for (let k = -16; k <= 16; k++) {
      for (const e of [-1e-9, 0, 1e-9]) {
        const x = (k * Math.PI) / 4 + e;
        expect(Math.abs(sin(x) - Math.sin(x))).toBeLessThan(1e-12);
        expect(Math.abs(cos(x) - Math.cos(x))).toBeLessThan(1e-12);
      }
    }
  });

  it('is exact at 0 and symmetric', () => {
    expect(sin(0)).toBe(0);
    expect(Object.is(sin(-0), -0)).toBe(true);
    expect(cos(0)).toBe(1);
    expect(atan(0)).toBe(0);
    expect(atan2(0, 1)).toBe(0);
    for (const u of seq(2000, 7)) {
      const x = (u - 0.5) * 40;
      expect(sin(-x)).toBe(-sin(x));
      expect(cos(-x)).toBe(cos(x));
      expect(atan(-x)).toBe(-atan(x));
    }
  });

  it('atan and atan2 agree with Math to 1e-12, in every quadrant', () => {
    for (const [i, u] of seq(20000, 3).entries()) {
      const t = (u - 0.5) * 2 * 10 ** ((i % 7) - 3); // 1e-3 to 1e3
      expect(Math.abs(atan(t) - Math.atan(t))).toBeLessThan(1e-12);
    }
    const v = seq(40000, 5);
    for (let i = 0; i < v.length; i += 2) {
      const y = v[i] - 0.5;
      const x = v[i + 1] - 0.5;
      expect(Math.abs(atan2(y, x) - Math.atan2(y, x))).toBeLessThan(1e-12);
    }
  });

  it('atan2 on the axes', () => {
    expect(atan2(1, 0)).toBe(Math.PI / 2);
    expect(atan2(-1, 0)).toBe(-Math.PI / 2);
    expect(atan2(0, -1)).toBe(Math.PI);
    expect(atan2(-0, -1)).toBe(-Math.PI);
    expect(atan(1)).toBe(Math.PI / 4);
  });

  it('gives NaN for NaN and infinities in sin and cos', () => {
    expect(sin(NaN)).toBeNaN();
    expect(cos(Infinity)).toBeNaN();
    expect(atan2(NaN, 1)).toBeNaN();
  });

  it('hypot is √(x² + y²) exactly as written', () => {
    expect(hypot(3, 4)).toBe(5);
    expect(hypot(0, 0)).toBe(0);
    for (const u of seq(2000, 9)) {
      const x = (u - 0.5) * 100;
      const y = (u - 0.3) * 30;
      expect(hypot(x, y)).toBe(Math.sqrt(x * x + y * y));
      expect(Math.abs(hypot(x, y) - Math.hypot(x, y))).toBeLessThanOrEqual(4e-16 * Math.hypot(x, y)); // within a last digit
    }
  });
});
