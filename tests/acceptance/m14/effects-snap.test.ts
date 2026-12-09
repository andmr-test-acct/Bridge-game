// M14b acceptance, the ring pop on a placed member's end joint (AC-M14-12, the logic half): snapEffects(placements, clock, view).
// Logic only; docs/acceptance/M14-visual-polish.md, "M14b: vehicles and effects". The browser half (when it plays, and not on undo, redo or
// loadDesign) is in effects.spec.ts.
//
// Contract (tests/support/hook-m14b.ts has the full list):
//   src/render/effects.ts  snapEffects(placements: { source, at, clock }[], clock: number, view): Effect[]. `clock` is the scenery clock
//                          in seconds; each placement carries the clock when it was placed. The ring is `kind: 'snap'`, startFrame null,
//                          duration 0.12, age = clock - placement.clock, `scale` eases from 1.25 to 1, `box` holds the ring: a circle
//                          round the joint (CSS px) of radius jointRadiusPx(zoom) x scale (M14a). With reduced motion: no effect.
// An effect is alive while age < duration. How "frozen clock" is handled is the browser test's (the placement is recorded as already ended).
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../src/levels';
import { snapEffects } from '../../../src/render/effects';
import { jointRadiusPx } from '../../../src/render/looks';
import { viewFor } from './support/effects-run';
import { byId } from '../../support/level-ids';

const level = byId(LEVELS, 'first-crossing');
const view = viewFor(level);
const AT = { x: 2, y: 0 };
const placed = [{ source: 'J1', at: AT, clock: 10 }];

describe('AC-M14-12: the ring pop', () => {
  it('AC-M14-12: it starts at scale 1.25 and eases down to 1 over 0.12 s, never growing, then the effect ends', () => {
    const start = snapEffects(placed, 10, view);
    expect(start.length).toBe(1);
    expect([start[0].kind, start[0].source, start[0].startFrame, start[0].duration, start[0].edge]).toEqual(['snap', 'J1', null, 0.12, null]);
    expect(start[0].scale).toBeCloseTo(1.25, 9);
    expect(start[0].age).toBeCloseTo(0, 9);
    let last = 1.25;
    for (let i = 1; i < 12; i++) {
      const e = snapEffects(placed, 10 + i * 0.01, view)[0];
      expect(e, `alive at ${i * 10} ms`).toBeDefined();
      expect(e.scale, `${i * 10} ms`).toBeLessThanOrEqual(last + 1e-9);
      expect(e.scale).toBeGreaterThanOrEqual(1);
      expect(e.scale).toBeLessThanOrEqual(1.25);
      last = e.scale;
    }
    expect(snapEffects(placed, 10.06, view)[0].scale, 'part-way it is between').toBeLessThan(1.25);
    expect(snapEffects(placed, 10.06, view)[0].scale).toBeGreaterThan(1);
    expect(last, 'nearly 1 at the end').toBeLessThan(1.03);
    expect(snapEffects(placed, 10.12 + 1e-6, view), 'ended').toEqual([]);
    expect(snapEffects(placed, 10.3, view), 'long gone').toEqual([]);
  });

  it('AC-M14-12: the ring is round the joint, with the joint’s radius times the scale (M14a’s jointRadiusPx)', () => {
    const zoom = view.camera.snapshot().zoom;
    const c = view.camera.worldToScreen(AT);
    for (const t of [10, 10.05]) {
      const e = snapEffects(placed, t, view)[0];
      const r = jointRadiusPx(zoom) * e.scale;
      expect(e.box.minX, `t ${t}: the box holds the ring`).toBeLessThanOrEqual(c.x - r + 0.5);
      expect(e.box.maxX).toBeGreaterThanOrEqual(c.x + r - 0.5);
      expect(e.box.minY).toBeLessThanOrEqual(c.y - r + 0.5);
      expect(e.box.maxY).toBeGreaterThanOrEqual(c.y + r - 0.5);
      expect(e.box.maxX - e.box.minX, `t ${t}: and not much more`).toBeLessThanOrEqual(2 * r + 12);
      expect(e.alpha).toBeGreaterThan(0);
    }
  });

  it('AC-M14-12: both members of a mirrored pair each pop their own end joint; a later placement starts its own ring', () => {
    const two = [{ source: 'J1', at: { x: 2, y: 0 }, clock: 10 }, { source: 'J2', at: { x: 6, y: 0 }, clock: 10 }];
    expect(snapEffects(two, 10.02, view).map((e) => e.source).sort()).toEqual(['J1', 'J2']);
    // Revised 2026-12-09 (the M14b build found the old read at 10.11 s contradicted "alive while age < duration": J1 was
    // 0.11 s old, still alive). J3 is placed while J1's ring is still going, and read 0.01 s later, after J1's has ended,
    // so J3's scale is checked at the same young age as before, whatever the easing.
    const chain = [...placed, { source: 'J3', at: { x: 4, y: 1 }, clock: 10.115 }];
    expect(snapEffects(chain, 10.116, view).map((e) => e.source).sort(), 'J3 starts its own ring while J1’s is still going').toEqual(['J1', 'J3']);
    const es = snapEffects(chain, 10.125, view);
    expect(es.map((e) => e.source), 'J1 has ended; J3 has begun').toEqual(['J3']);
    expect(es[0].scale).toBeGreaterThan(1.2);
  });

  it('AC-M14-12: with reduced motion there is no ring pop', () => {
    expect(snapEffects(placed, 10.01, { ...view, reducedMotion: true })).toEqual([]);
  });
});
