// M14e2 acceptance, the sun sits in the free sky, clear of the bridge (AC-M14-39, the [Logic] half). docs/acceptance/M14-visual-polish.md.
//
// Contract (tests/support/hook-m14e.ts): src/render/scenery.ts
//   SUN_PLACE = { x: { left: 0.12, right: 0.88 }, y: { morning: 0.30, sunset: 0.30, dusk: 0.30, afternoon: 0.20, midday: 0.12 }, clearPx: 8 }
//   placeSun(mood: Mood, free: Rect, buildArea: Rect): { at: Vec2; radius: number } | null, all CSS px: null for overcast; else at
//     (free.x + x * free.width, free.y + y * free.height), then moved straight up until the disc (radius 26, M14c) is at least `clearPx` from buildArea.
//   sceneryOf(level, camera, { ..., sunAt: Vec2 | null }): `Scenery.sun.at` equals `sunAt`; `sun` is null on an overcast mood.
// The side is M14c's (`Mood.sun.side`): morning and sunset left; midday, afternoon and dusk right. Timing: well under 1 s.
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../src/levels';
import { Camera, type ScreenRect } from '../../../src/render/camera';
import { MOODS, moodOf } from '../../../src/render/moods';
import { placeSun, sceneryOf, SUN_PLACE } from '../../../src/render/scenery';
import { discGap } from '../../support/m14e-framing';
import type { MoodId } from '../../support/hook-m14c';
import { byId } from '../../support/level-ids';

const FREE: ScreenRect = { x: 300, y: 84, width: 980, height: 716 };
/** A build area far from every sun (the bottom of the free rectangle). */
const FAR: ScreenRect = { x: 400, y: 640, width: 400, height: 100 };
const YFRAC: Record<string, number> = { morning: 0.3, sunset: 0.3, dusk: 0.3, afternoon: 0.2, midday: 0.12 };
const ids = Object.keys(MOODS) as MoodId[];

describe('AC-M14-39: placeSun', () => {
  it('AC-M14-39: SUN_PLACE holds the fractions and the 8 px clearance', () => {
    expect(SUN_PLACE).toEqual({
      x: { left: 0.12, right: 0.88 },
      y: { morning: 0.3, sunset: 0.3, dusk: 0.3, afternoon: 0.2, midday: 0.12 },
      clearPx: 8,
    });
  });

  it('AC-M14-39: with nothing in the way, the sun is at 12% (left) or 88% (right) of the free rectangle’s width and 30%, 20% or 12% of its height, radius 26', () => {
    let sunny = 0;
    for (const id of ids) {
      const mood = MOODS[id];
      const s = placeSun(mood, FREE, FAR);
      if (mood.timeOfDay === 'overcast') {
        expect(s, `${id}: overcast has no sun`).toBeNull();
        continue;
      }
      sunny++;
      expect(s, id).not.toBeNull();
      expect(s!.radius, `${id} radius`).toBe(26);
      const side = mood.sun!.side;
      expect(side, `${id} (${mood.timeOfDay}): M14c's side`).toBe(['morning', 'sunset'].includes(mood.timeOfDay) ? 'left' : 'right');
      expect(s!.at.x, `${id} x`).toBeCloseTo(FREE.x + (side === 'left' ? 0.12 : 0.88) * FREE.width, 6);
      expect(s!.at.y, `${id} y`).toBeCloseTo(FREE.y + YFRAC[mood.timeOfDay] * FREE.height, 6);
    }
    expect(sunny, 'fixture check: nine sunny moods and Marsh').toBe(9);
  });

  it('AC-M14-39: it follows the free rectangle (a rail-collapsed rectangle puts it elsewhere in proportion)', () => {
    const wide: ScreenRect = { x: 44, y: 104, width: 980, height: 664 };
    const mood = MOODS['farmland-afternoon'];
    const s = placeSun(mood, wide, { x: 0, y: 700, width: 10, height: 10 })!;
    expect([s.at.x, s.at.y]).toEqual([expect.closeTo(44 + 0.88 * 980, 6), expect.closeTo(104 + 0.2 * 664, 6)]);
  });

  it('AC-M14-39: a build area under the sun moves it straight up until the disc is 8 px clear (x unchanged, no further than needed)', () => {
    const mood = MOODS['farmland-afternoon']; // right, 20%
    const home = placeSun(mood, FREE, FAR)!;
    for (const top of [home.at.y + 100, home.at.y + 36, home.at.y + 10, home.at.y, home.at.y - 20]) {
      const area: ScreenRect = { x: home.at.x - 200, y: top, width: 400, height: 150 };
      const s = placeSun(mood, FREE, area)!;
      expect(s.at.x, `build area top at ${top - home.at.y} px below the sun: x unchanged`).toBeCloseTo(home.at.x, 6);
      expect(s.at.y, 'only ever moved up').toBeLessThanOrEqual(home.at.y + 1e-9);
      const gap = discGap(s.at, s.radius, area);
      expect(gap, 'at least 8 px clear').toBeGreaterThanOrEqual(8 - 0.01);
      if (top - home.at.y < 36) {
        expect(gap, 'and no further than needed').toBeLessThanOrEqual(8 + 0.05);
        expect(s.at.y, 'it did move up').toBeLessThan(home.at.y - 1e-6);
      } else {
        expect(s.at.y, `a gap of ${top - home.at.y - 26} px already: it stays`).toBeCloseTo(home.at.y, 6);
      }
    }
  });

  it('AC-M14-39: a build area beside the sun (its corner nearest) is cleared by distance, not by a box 8 px taller', () => {
    const mood = MOODS['farmland-afternoon'];
    const home = placeSun(mood, FREE, FAR)!;
    // The area's top-left corner is 20 px right of the sun's x and 3 px below its centre: the disc overlaps the corner.
    const area: ScreenRect = { x: home.at.x + 20, y: home.at.y + 3, width: 300, height: 200 };
    expect(discGap(home.at, 26, area), 'fixture check: the home place is too close').toBeLessThan(8);
    const s = placeSun(mood, FREE, area)!;
    expect(s.at.x).toBeCloseTo(home.at.x, 6);
    const gap = discGap(s.at, s.radius, area);
    expect(gap).toBeGreaterThanOrEqual(8 - 0.01);
    expect(gap, 'it stops as soon as the disc is 8 px from the corner').toBeLessThanOrEqual(8 + 0.05);
  });

  it('AC-M14-39: a build area above the sun, or to one side and out of reach, leaves it where it is', () => {
    const mood = MOODS['river-morning']; // left, 30%
    const home = placeSun(mood, FREE, FAR)!;
    for (const area of [
      { x: home.at.x - 100, y: FREE.y, width: 200, height: 20 }, // above, 50+ px clear
      { x: home.at.x + 80, y: home.at.y - 50, width: 200, height: 100 }, // beside, 54 px from the centre
    ] as ScreenRect[]) {
      expect(discGap(home.at, 26, area), 'fixture check: already clear').toBeGreaterThanOrEqual(8);
      expect(placeSun(mood, FREE, area)!.at).toEqual(home.at);
    }
  });
});

describe('AC-M14-39: sceneryOf reports the sun where it was placed', () => {
  const camera = new Camera({ center: { x: 6, y: 0 }, zoom: 40, viewport: { width: 1280, height: 700 } });
  const view = (id: string, sunAt: { x: number; y: number } | null) =>
    sceneryOf(byId(LEVELS, id), camera, { look: 'build', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false, sunAt } as Parameters<typeof sceneryOf>[2]);

  it('AC-M14-39: Scenery.sun.at is the sunAt it was given; the radius, colour and side are the mood’s; Marsh has no sun whatever sunAt says', () => {
    for (const level of LEVELS) {
      const mood = MOODS[moodOf(level).id as MoodId];
      const at = { x: 321.5, y: 123.25 };
      const s = view(level.id, at);
      if (mood.timeOfDay === 'overcast') {
        expect(s.sun, `${level.id}: no sun when overcast`).toBeNull();
        continue;
      }
      expect(s.sun, level.id).not.toBeNull();
      expect(s.sun!.at, `${level.id}: placed where sunAt says`).toEqual(at);
      expect(s.sun!.radius).toBe(26);
      expect(s.sun!.side).toBe(mood.sun!.side);
      expect(s.sun!.colour.toLowerCase()).toBe(mood.sun!.colour.toLowerCase());
    }
  });
});
