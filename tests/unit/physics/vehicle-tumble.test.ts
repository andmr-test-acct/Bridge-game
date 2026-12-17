// A vehicle that has left the road keeps its shape and repeats exactly (same physics on every device,
// docs/ideas/same-physics-spec.md): its angle goes through the game's own sin and cos (src/core/trig.ts).
import { describe, expect, it } from 'vitest';
import { VEHICLES, wheelbase } from '../../../src/core/vehicles';
import { GRAVITY } from '../../../src/physics/constants';
import { DrivenVehicle, type Road } from '../../../src/physics/dynamic/vehicles';

/** Approaches at y = 0 either side of a gap from x = 0 to 10, with nothing in it. */
const gap: Road = {
  start: { x: 0, y: 0 },
  end: { x: 10, y: 0 },
  goalX: 11,
  surfaces: (x) => (x <= 0 || x >= 10 ? [{ y: 0, slope: 0, segment: -1, t: 0 }] : []),
};
const h = 1 / 600;

/** A truck over the gap, set spinning, falling for 20 s; every frame's wheel positions. */
function tumble(): number[][] {
  const v = new DrivenVehicle(VEHICLES.truck, 3, 5, 0);
  v.step(h, gap, GRAVITY);
  expect(v.state).toBe('falling');
  (v as unknown as { body: { spin: number } }).body.spin = 3; // rad/s: about ten turns in 20 s
  const frames: number[][] = [];
  for (let i = 0; i < 20 * 600; i++) {
    v.step(h, gap, GRAVITY);
    if (i % 10 === 9) frames.push(v.wheels().flatMap((w) => [w.x, w.y]));
  }
  return frames;
}

describe('a tumbling vehicle', () => {
  it('keeps its wheelbase over a long fall and repeats bit for bit', () => {
    const a = tumble();
    const span = wheelbase(VEHICLES.truck);
    for (const f of a) {
      const n = f.length;
      expect(Math.abs(Math.sqrt((f[0] - f[n - 2]) ** 2 + (f[1] - f[n - 1]) ** 2) - span)).toBeLessThan(1e-12);
    }
    const first = a[0];
    const last = a[a.length - 1];
    expect(first).not.toEqual(last);
    expect(tumble()).toEqual(a);
  });
});
