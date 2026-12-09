// M14e2 acceptance, contrast as framed, on every level (AC-M14-40). docs/acceptance/M14-visual-polish.md, "M14e2". Logic only.
//
// Contract (tests/support/hook-m14e.ts): the 40 framings of tests/support/m14e-framing.ts (layoutRects, frameScene with clearRightOfX = the goal's
// x), then placeSun(MOODS[mood], free, framed build area) and sceneryOf(level, framedCamera, { ..., sunAt }). `Scenery.sky` is M14c's: the gradient
// runs from the mood's top colour at the canvas's top, through the middle colour halfway down to `horizonY`, to the bottom colour at `horizonY`
// and below (AC-M14-22); sampled here every 4 px of screen y down the framed build area's height, colours mixed linearly in sRGB (`mix`).
// Revised 2026-12-09 (flag cloth in metres): the pole-clearance check is max(30, cloth width + 6) at the framing's zoom (`flagRoom`), and the
// 40 framings use `flagOpts` (the zoom-dependent room). Sun numbers: re-probed 2026-12-09, see the sun line below.
// Probed 2026-12-08 (pass 1, sampled every 1% between the stops): never worse than at the stops: lowest 3.09:1 against ink (canyon-sunset)
// and lowest ΔE2000 19.8 (canyon-sunset, against danger). The sun moved up on 11 of 36 framings in pass 1; re-probed 2026-12-09 with the cloth-in-metres room it is still 11 of 40; before that, with
// AC-M14-38's framing (scratch probe, 40 framings): it moves on 11 of 40 (Soft ground x4, Heavy river x4, Wider gap x1, The canyon x2), is
// always inside the free rectangle (at least 11.6 px below its top, Soft ground, laptop, rail collapsed) and exactly 8.00 px clear where it moved.
import { describe, expect, it } from 'vitest';
import { contrastRatio, deltaE2000, INK, mix } from '../../../src/render/looks';
import { MOODS, moodOf } from '../../../src/render/moods';
import { placeSun, sceneryOf } from '../../../src/render/scenery';
import { STRESS_COLOURS } from '../../../src/render/stress-colours';
import { discGap, flagRoom, framings } from '../../support/m14e-framing';
import type { MoodId } from '../../support/hook-m14c';

const sceneryFor = (f: ReturnType<typeof framings>[number], sunAt: { x: number; y: number } | null) =>
  sceneryOf(f.level, f.camera, { look: 'build', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false, sunAt } as Parameters<typeof sceneryOf>[2]);

describe('AC-M14-40: contrast as framed, on every level', () => {
  it('AC-M14-40: on all 40 framings the sun’s whole disc is inside the free rectangle and at least 8 px outside the framed build area; Marsh has none', () => {
    const all = framings();
    expect(all.length).toBe(40);
    let moved = 0;
    let marsh = 0;
    for (const f of all) {
      const mood = MOODS[moodOf(f.level).id as MoodId];
      const sun = placeSun(mood, f.free, f.buildArea);
      if (mood.timeOfDay === 'overcast') {
        marsh++;
        expect(sun, `${f.where}: Marsh has no sun`).toBeNull();
        continue;
      }
      expect(sun, f.where).not.toBeNull();
      const { at, radius } = sun!;
      expect(at.x - radius, `${f.where}: disc inside, left`).toBeGreaterThanOrEqual(f.free.x - 0.01);
      expect(at.x + radius, `${f.where}: disc inside, right`).toBeLessThanOrEqual(f.free.x + f.free.width + 0.01);
      expect(at.y - radius, `${f.where}: disc inside, top`).toBeGreaterThanOrEqual(f.free.y - 0.01);
      expect(at.y + radius, `${f.where}: disc inside, bottom`).toBeLessThanOrEqual(f.free.y + f.free.height + 0.01);
      expect(discGap(at, radius, f.buildArea), `${f.where}: at least 8 px from the framed build area (rule C5)`).toBeGreaterThanOrEqual(8 - 0.01);
      const home = placeSun(mood, f.free, { x: -1e6, y: 1e6, width: 1, height: 1 })!; // nothing in the way
      if (at.y < home.at.y - 1e-6) moved++;
    }
    expect(marsh, 'Marsh on all four sizes').toBe(4);
    // Fixture check: the move up is exercised (probed: 11 of 40; at least 5 so a later level change doesn't break it).
    expect(moved, 'framings where the sun had to move up').toBeGreaterThanOrEqual(5);
  });

  it('AC-M14-40: Scenery.sun.at is that place when sceneryOf is given it', () => {
    for (const f of framings().filter((x) => ['soft-ground', 'heavy-river', 'first-crossing'].includes(x.level.id))) {
      const sun = placeSun(MOODS[moodOf(f.level).id as MoodId], f.free, f.buildArea)!;
      expect(sceneryFor(f, sun.at).sun!.at, f.where).toEqual(sun.at);
    }
  });

  it('AC-M14-40: on all 40 framings the flag pole has at least max(30, cloth width + 6) px to its right (0.5 less with the tolerance)', () => {
    for (const f of framings()) {
      expect(f.free.x + f.free.width - f.poleX, f.where).toBeGreaterThanOrEqual(flagRoom(f.camera.zoom) - 0.5);
    }
  });

  it('AC-M14-40: the sky, sampled every 4 px down the framed build area, is at least 3.0:1 against ink (rule C1) and ΔE2000 15 from every stress colour (rule C3)', () => {
    let samples = 0;
    let lowestC1 = Infinity;
    let lowestC3 = Infinity;
    for (const f of framings()) {
      const placed = placeSun(MOODS[moodOf(f.level).id as MoodId], f.free, f.buildArea);
      const { stops, horizonY } = sceneryFor(f, placed?.at ?? null).sky;
      const top = f.buildArea.y;
      const bottom = f.buildArea.y + f.buildArea.height;
      for (let y = top; y <= bottom + 1e-9; y += 4) {
        // top at the canvas's top, middle halfway to the horizon, bottom at the horizon and below it
        const t = horizonY > 0 ? Math.min(1, Math.max(0, y / horizonY)) : 1;
        const colour = t <= 0.5 ? mix(stops[0], stops[1], t / 0.5) : mix(stops[1], stops[2], (t - 0.5) / 0.5);
        const c1 = contrastRatio(INK, colour);
        lowestC1 = Math.min(lowestC1, c1);
        expect(c1, `${f.where}: the sky ${colour} at y = ${y.toFixed(0)} against ink`).toBeGreaterThanOrEqual(3.0);
        for (const [band, stress] of Object.entries(STRESS_COLOURS)) {
          const de = deltaE2000(stress, colour);
          lowestC3 = Math.min(lowestC3, de);
          expect(de, `${f.where}: the sky ${colour} at y = ${y.toFixed(0)} against ${band} ${stress}`).toBeGreaterThanOrEqual(15);
        }
        samples++;
      }
    }
    expect(samples, 'the build areas were sampled (about 40 framings x 40 samples)').toBeGreaterThan(40 * 10);
    // Probed: lowest 3.09 and 19.8 over the stops; sampling can't be worse (to a small tolerance for the sampled y).
    expect(lowestC1).toBeGreaterThanOrEqual(3.0);
    expect(lowestC3).toBeGreaterThanOrEqual(15);
  });
});
