// Revised 2026-12-08 for AC-M14-39: the sun is placed by `placeSun` in the free scene rectangle and handed to `sceneryOf` as `sunAt` (AC-M14-22's 12% / 88% x 22% of the canvas goes; the new
// placement is tested in tests/acceptance/m14/sun-place.test.ts). Only the sun test below changes; `view` passes a `sunAt` (the tests that don't look at the sun use a fixed one).
// M14c acceptance, what sceneryOf reports for the sky, motion, parallax, the wash and the grid (AC-M14-21 to 24, logic halves).
// Logic only; docs/acceptance/M14-visual-polish.md, "M14c: moods and scenery".
//
// Contract (tests/support/hook-m14c.ts has the full list):
//   sceneryOf(level, camera, { look, clock, reducedMotion, gridSize, coarsePointer }): Scenery  (src/render/scenery.ts)
//   `clouds[i].at`, `sun.at`, `sky.horizonY` and `parallax` are CSS px on a canvas the size of the camera's viewport; `grid.area` is
//   the level's build area in metres (the criterion: "`area` is the build area").
// Clouds are matched by index between two calls (same level, same camera), so their order must be stable.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { LEVELS } from '../../../src/levels';
import { Camera } from '../../../src/render/camera';
import { FA_WASH, MOODS, moodOf } from '../../../src/render/moods';
import { sceneryOf } from '../../../src/render/scenery';
import type { MoodId, SceneryLook } from '../../support/hook-m14c';
import { byId } from '../../support/level-ids';

const W = 1280;
const H = 700;
const camera = (zoom = 40, cx = 6, cy = 0) => new Camera({ center: { x: cx, y: cy }, zoom, viewport: { width: W, height: H } });
const view = (
  level: LevelSpec,
  cam: Camera,
  o: Partial<{ look: SceneryLook; clock: number; reducedMotion: boolean; gridSize: number; coarsePointer: boolean; sunAt: { x: number; y: number } | null }> = {},
) => sceneryOf(level, cam, { look: 'build', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false, sunAt: SUN_AT, ...o } as Parameters<typeof sceneryOf>[2]);
/** Where the app would have placed the sun at the last framing (AC-M14-39); these tests only need it to be somewhere. */
const SUN_AT = { x: 1126.4, y: 154 };
const moodOfLevel = (level: LevelSpec): MoodId => moodOf(level).id as MoodId;

// ---- AC-M14-21 ----

describe('AC-M14-21: water and clouds move on the clock; reduced motion stills them', () => {
  it('AC-M14-21: each cloud drifts 20 to 40 px between clock 0 and clock 10 s (a wrapped cloud jumps instead), sideways only, and motionClock is the clock', () => {
    for (const level of LEVELS) {
      const a = view(level, camera(), { clock: 0 });
      const b = view(level, camera(), { clock: 10 });
      expect([a.motionClock, b.motionClock], `${level.id}: motionClock follows the clock`).toEqual([0, 10]);
      expect(a.clouds.length, `${level.id}: has clouds`).toBeGreaterThan(0);
      expect(b.clouds.length).toBe(a.clouds.length);
      let drifted = 0;
      a.clouds.forEach((c, i) => {
        const d = b.clouds[i].at.x - c.at.x;
        expect(b.clouds[i].at.y, `${level.id} cloud ${i}: sideways only`).toBeCloseTo(c.at.y, 6);
        if (d >= 20 - 1e-6 && d <= 40 + 1e-6) drifted++;
        else expect(Math.abs(d), `${level.id} cloud ${i} moved ${d} px: neither a drift of 20 to 40 nor a wrap`).toBeGreaterThan(W / 2);
      });
      expect(drifted, `${level.id}: at least all but one cloud drifted without wrapping`).toBeGreaterThanOrEqual(a.clouds.length - 1);
    }
  });

  it('AC-M14-21: with reduced motion, motionClock is 0 whatever the clock, and the clouds don’t move; reducedMotion is reported', () => {
    const level = byId(LEVELS, 'first-crossing');
    const still0 = view(level, camera(), { clock: 0, reducedMotion: true });
    const still10 = view(level, camera(), { clock: 10, reducedMotion: true });
    const moving0 = view(level, camera(), { clock: 0 });
    const moving10 = view(level, camera(), { clock: 10 });
    expect([still10.reducedMotion, still10.motionClock, moving10.reducedMotion]).toEqual([true, 0, false]);
    expect(still10.clouds, 'reduced motion: the clouds stand still').toEqual(still0.clouds);
    expect(still0.clouds, 'reduced motion: the clouds are where the clock-0 clouds are').toEqual(moving0.clouds);
    expect(moving10.clouds, 'fixture check: without reduced motion they do move').not.toEqual(moving0.clouds);
  });
});

// ---- AC-M14-22 ----

describe('AC-M14-22: the sky, a sun, clouds and parallax', () => {
  it('AC-M14-22: the sky has the mood’s three stops, and its horizon is road level’s screen y (3 m above it on the canyons)', () => {
    for (const level of LEVELS) {
      const mood = MOODS[moodOfLevel(level)];
      for (const zoom of [20, 40, 80]) {
        const cam = camera(zoom);
        const s = view(level, cam);
        expect(s.sky.stops.map((c) => c.toLowerCase()), `${level.id} stops`).toEqual(mood.sky.map((c) => c.toLowerCase()));
        const roadY = level.road!.start.y + (mood.floor.kind === 'canyon' ? 3 : 0);
        expect(s.sky.horizonY, `${level.id} horizon at zoom ${zoom}`).toBeCloseTo(cam.worldToScreen({ x: 0, y: roadY }).y, 3);
      }
    }
  });

  it('AC-M14-22: the sun (as revised by AC-M14-39): none in Marsh; else a 26 px disc on the side the mood says (left: morning, sunset; right: midday, afternoon, dusk), in the mood’s colour, centred where sceneryOf was told (sunAt)', () => {
    const sides: Record<string, 'left' | 'right'> = { morning: 'left', sunset: 'left', midday: 'right', afternoon: 'right', dusk: 'right' };
    for (const level of LEVELS) {
      const mood = MOODS[moodOfLevel(level)];
      const s = view(level, camera());
      if (mood.timeOfDay === 'overcast') {
        expect(s.sun, `${level.id}: no sun when overcast`).toBeNull();
        continue;
      }
      expect(s.sun, level.id).not.toBeNull();
      const side = sides[mood.timeOfDay];
      expect([s.sun!.side, mood.sun!.side], `${level.id} (${mood.timeOfDay})`).toEqual([side, side]);
      expect(s.sun!.radius).toBe(26);
      expect(s.sun!.colour.toLowerCase()).toBe(mood.sun!.colour.toLowerCase());
      expect(s.sun!.at, `${level.id}: at sunAt`).toEqual(SUN_AT);
    }
  });

  it('AC-M14-22: clouds: 2 at midday, 3 in the morning, afternoon, dusk and sunset, 5 when overcast; day, dusk and sunset colours; in the top 40% of the canvas', () => {
    const count: Record<string, number> = { midday: 2, morning: 3, afternoon: 3, dusk: 3, sunset: 3, overcast: 5 };
    const colours: Record<string, [string, string]> = {
      midday: ['#ffffff', '#cfe4f4'],
      morning: ['#ffffff', '#cfe4f4'],
      afternoon: ['#ffffff', '#cfe4f4'],
      overcast: ['#ffffff', '#cfe4f4'],
      dusk: ['#f0a0a0', '#a8607e'],
      sunset: ['#f4a6a0', '#a86a88'],
    };
    for (const level of LEVELS) {
      const mood = MOODS[moodOfLevel(level)];
      const s = view(level, camera());
      expect(s.clouds.length, `${level.id} (${mood.timeOfDay})`).toBe(count[mood.timeOfDay]);
      expect([mood.clouds.fill.toLowerCase(), mood.clouds.shade.toLowerCase()], `${level.id}: the mood's cloud colours`).toEqual(colours[mood.timeOfDay]);
      for (const c of s.clouds) {
        expect([c.fill.toLowerCase(), c.shade.toLowerCase()], `${level.id} cloud colours`).toEqual(colours[mood.timeOfDay]);
        expect(c.at.y, `${level.id}: in the top 40%`).toBeLessThanOrEqual(H * 0.4);
        expect(c.at.y).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('AC-M14-22: panning by d px moves the far ridge’s origin 0.3 d and the near ridge’s 0.6 d (0.5 px), the terrain d; the sky, sun and clouds stay put; the horizon stays at road level', () => {
    for (const id of ['first-crossing', 'heavy-river', 'last-crossing']) {
      const level = byId(LEVELS, id);
      const zoom = 40;
      const a = view(level, camera(zoom, 6));
      for (const d of [100, -250]) {
        // Dragging the scene d px to the right moves the camera's centre left by d / zoom.
        const b = view(level, camera(zoom, 6 - d / zoom));
        expect(b.parallax.far - a.parallax.far, `${id}: far ridge after a ${d} px pan`).toBeCloseTo(0.3 * d, 0);
        expect(Math.abs(b.parallax.far - a.parallax.far - 0.3 * d), `${id}: far within 0.5 px`).toBeLessThanOrEqual(0.5);
        expect(Math.abs(b.parallax.near - a.parallax.near - 0.6 * d), `${id}: near within 0.5 px`).toBeLessThanOrEqual(0.5);
        expect(b.sun, `${id}: the sun doesn't move`).toEqual(a.sun);
        expect(b.clouds, `${id}: the clouds don't move`).toEqual(a.clouds);
        expect(b.sky, `${id}: the sky doesn't move`).toEqual(a.sky);
      }
      const bank = (s: ReturnType<typeof view>) => s.floor.clipY;
      expect(bank(view(level, camera(zoom, 6 - 100 / zoom))), 'a sideways pan leaves the floor where it was vertically').toBeCloseTo(bank(a), 6);
    }
  });
});

// ---- AC-M14-23 ----

describe('AC-M14-23: Force Analysis washes the scenery, never the bridge', () => {
  it('AC-M14-23: wash is FA_WASH (0.65) in the Force Analysis look and in the compare view’s panes, and 0 in Build, Test mode and the replay', () => {
    expect(FA_WASH).toBe(0.65);
    const level = byId(LEVELS, 'first-crossing');
    const want: Record<SceneryLook, number> = { build: 0, test: 0, replay: 0, fa: 0.65, compare: 0.65 };
    for (const look of Object.keys(want) as SceneryLook[]) {
      const s = view(level, camera(), { look });
      expect([s.look, s.wash], look).toEqual([look, want[look]]);
    }
  });

  it('AC-M14-23: the wash is the same on every level, whatever the mood', () => {
    for (const level of LEVELS) expect(view(level, camera(), { look: 'fa' }).wash, level.id).toBe(0.65);
  });
});

// ---- AC-M14-24 ----

describe('AC-M14-24: the grid shows where joints will land, only while you build', () => {
  const first = byId(LEVELS, 'first-crossing');

  it('AC-M14-24: grid is set in Build, inside the build area, and null in Test mode, the replay, Force Analysis and the compare view', () => {
    const g = view(first, camera(), { look: 'build' }).grid;
    expect(g, 'a grid in Build').not.toBeNull();
    expect(g!.area).toEqual(first.buildArea);
    for (const look of ['test', 'replay', 'fa', 'compare'] as const) expect(view(first, camera(), { look }).grid, look).toBeNull();
  });

  it('AC-M14-24: the look: ink at 12% for minor lines and 20% for major, 1 px wide', () => {
    const g = view(first, camera(), { look: 'build' }).grid!;
    expect([g.minor.colour.toLowerCase(), g.minor.alpha], 'minor').toEqual(['#1e1b2e', 0.12]);
    expect([g.major.colour.toLowerCase(), g.major.alpha], 'major').toEqual(['#1e1b2e', 0.2]);
    expect(g.width).toBe(1);
  });

  it('AC-M14-24: step is the smallest of 0.25 … 50 m at least the snap size that keeps lines minPx apart (8 px, or 12 px under a coarse pointer), as probed for the default zooms', () => {
    const cases: { zoom: number; snap: number; coarse: boolean; step: number; why: string }[] = [
      { zoom: 67.6, snap: 0.25, coarse: false, step: 0.25, why: 'First crossing on the laptop, 0.25 m snap (16.9 px)' },
      { zoom: 67.6, snap: 0.5, coarse: false, step: 0.5, why: 'laptop 0.5 m snap' },
      { zoom: 67.6, snap: 1, coarse: false, step: 1, why: 'laptop 1 m snap' },
      { zoom: 22.8, snap: 0.25, coarse: false, step: 0.5, why: 'Last crossing on the laptop, 0.25 m snap: 0.25 m is only 5.7 px, so 0.5 m (11.4 px)' },
      { zoom: 22.8, snap: 1, coarse: false, step: 1, why: 'Last crossing, 1 m snap' },
      { zoom: 17.8, snap: 0.25, coarse: true, step: 1, why: 'Last crossing on the iPad with touch (12 px), 0.25 m snap: 1 m lines' },
      { zoom: 52.7, snap: 0.25, coarse: true, step: 0.25, why: 'First crossing on the iPad, 0.25 m snap (13.2 px)' },
      { zoom: 17.8, snap: 1, coarse: true, step: 1, why: 'iPad, 1 m snap' },
      { zoom: 5, snap: 1, coarse: false, step: 2, why: 'zoomed right out, 8 px: 1 m is 5 px, 2 m is 10 px' },
      { zoom: 5, snap: 1, coarse: true, step: 5, why: 'zoomed right out, 12 px: 2 m is 10 px, so 5 m' },
    ];
    for (const c of cases) {
      const g = view(first, camera(c.zoom), { gridSize: c.snap, coarsePointer: c.coarse }).grid!;
      expect([g.step, g.minPx], c.why).toEqual([c.step, c.coarse ? 12 : 8]);
    }
  });

  it('AC-M14-24: it follows the snap size at once (the next frame), and never draws finer than the snap', () => {
    const cam = camera(67.6);
    expect([1, 0.5, 0.25].map((snap) => view(first, cam, { gridSize: snap }).grid!.step)).toEqual([1, 0.5, 0.25]);
  });

  it('AC-M14-24: major lines are on whole metres below a 1 m step, and every 5th line from 1 m up', () => {
    const cam = camera(67.6);
    expect(view(first, cam, { gridSize: 0.25 }).grid!.majorEvery, '0.25 m step: every 4th line is a whole metre').toBe(4);
    expect(view(first, cam, { gridSize: 0.5 }).grid!.majorEvery, '0.5 m step: every 2nd').toBe(2);
    expect(view(first, cam, { gridSize: 1 }).grid!.majorEvery, '1 m step: every 5th (every 5 m)').toBe(5);
    expect(view(first, camera(5), { gridSize: 1 }).grid!.majorEvery, '2 m step: every 5th line').toBe(5);
  });
});
