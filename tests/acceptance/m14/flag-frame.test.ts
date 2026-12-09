// M14e2 acceptance, the flag's cloth is never cut (AC-M14-38, the [Logic] half). docs/acceptance/M14-visual-polish.md, "M14e2".
//
// Contract (tests/support/hook-m14e.ts): src/render/camera.ts FLAG_CLEAR_PX = 30 and
//   frameScene(camera, scene, free, { clearRightOfX?: worldX, clearPx?: px } = {}): the box that is framed is the scene of interest widened on
//   the right so that the pole (clearRightOfX) has clearPx (default 30) of screen to its right inside `free`; centring and the largest zoom
//   apply to that box; the camera's zoom limits win. Where the pole already has the room, the camera is exactly the one without the option.
// The 40 framings (ten levels x laptop 1280 x 800 / iPad 1024 x 768 x rail open / collapsed, free rectangle from `layoutRects` with top bars
// of 83.8 and 104 px) are built by tests/support/m14e-framing.ts from the app's own functions.
// Revised 2026-12-09 (flag cloth in metres; the user agreed): the cloth is 0.9 x 0.6 m, never under 24 x 16 px, so the room right of the pole is
// max(30, flagClothPx(zoom).width + 6) at the zoom the framing chooses. Contract added: src/render/camera.ts also exports FLAG_CLOTH_M = 0.9,
// FLAG_GAP_PX = 6, FLAG_MIN_CLOTH_PX = 24 and flagClothPx(zoom) = { width: max(24, 0.9 x zoom), height: width x 2/3 }; frameScene's options are
// { clearRightOfX, clearPx = 30, clearM = 0, gapPx = 0 } with room(zoom) = max(clearPx, clearM x zoom + gapPx) (the app passes the constants;
// see tests/support/m14e-framing.ts `flagOpts`). `getDrawnStructure().goal.cloth` is tested here too (src/render/structure.ts).
// Probed 2026-12-08 (scratch probe over these 40 framings, and `flag.spec.ts` in pass 2): without the option the pole has under 30 px on 8 of
// them (Last crossing x4, The canyon x3, Heavy river on the iPad with the rail open); with it, the zoom changes by at most 1.6%.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { Camera, FLAG_CLEAR_PX, FLAG_CLOTH_M, FLAG_GAP_PX, FLAG_MIN_CLOTH_PX, flagClothPx, type ScreenRect } from '../../../src/render/camera';
import { drawnStructure } from '../../../src/render/structure';
import type { DrawnStructure } from '../../support/hook-m14';
import { CLOTH_M, clothWidth, FLOOR_PX, flagRoom as pureRoom, GAP_PX, MIN_CLOTH_PX } from '../../support/m14e-flag';
import { flagOpts, flagRoom, frame, framings } from '../../support/m14e-framing';

const right = (r: ScreenRect) => r.x + r.width;

describe('AC-M14-38: the flag’s cloth is never cut', () => {
  it('AC-M14-38: FLAG_CLEAR_PX is 30', () => {
    expect(FLAG_CLEAR_PX).toBe(30);
  });

  it('AC-M14-38: the cloth is 0.9 x 0.6 m, never under 24 x 16 px: flagClothPx(zoom) = { max(24, 0.9 x zoom), width x 2/3 }', () => {
    expect([FLAG_CLOTH_M, FLAG_GAP_PX, FLAG_MIN_CLOTH_PX]).toEqual([0.9, 6, 24]);
    for (const zoom of [5, 18, 26, 26.6, 26.7, 27, 40, 68, 100]) {
      const c = flagClothPx(zoom);
      expect(c.width, `width at ${zoom} px/m`).toBeCloseTo(Math.max(24, 0.9 * zoom), 9);
      expect(c.height, `height at ${zoom} px/m`).toBeCloseTo((c.width * 2) / 3, 9);
    }
    expect(flagClothPx(20), 'below 26.7 px/m the 24 x 16 px minimum applies').toEqual({ width: 24, height: 16 });
    expect(flagClothPx(60).width, 'at 60 px/m: 54 px').toBeCloseTo(54, 9);
    expect(flagClothPx(60).height).toBeCloseTo(36, 9);
  });

  it('AC-M14-38: guard: tests/support/m14e-flag.ts (used by the browser spec) agrees with the app’s constants and flagClothPx', () => {
    expect([FLOOR_PX, CLOTH_M, GAP_PX, MIN_CLOTH_PX], 'the copy’s constants are the app’s').toEqual([FLAG_CLEAR_PX, FLAG_CLOTH_M, FLAG_GAP_PX, FLAG_MIN_CLOTH_PX]);
    expect(flagOpts(7), 'what the helper passes frameScene').toEqual({ clearRightOfX: 7, clearPx: FLAG_CLEAR_PX, clearM: FLAG_CLOTH_M, gapPx: FLAG_GAP_PX });
    for (const zoom of [5, 18, 26.7, 40, 68, 120]) {
      expect(clothWidth(zoom), `cloth width at ${zoom}`).toBeCloseTo(flagClothPx(zoom).width, 9);
      expect(pureRoom(zoom), `room at ${zoom}`).toBeCloseTo(Math.max(FLAG_CLEAR_PX, flagClothPx(zoom).width + FLAG_GAP_PX), 9);
    }
  });

  it('AC-M14-38: getDrawnStructure().goal.cloth is flagClothPx at the camera’s zoom, on a level that has a flag', () => {
    const level = LEVELS.find((l) => l.id === 'first-crossing')!;
    for (const zoom of [18, 26, 40, 68]) {
      const cam = new Camera({ center: { x: 10, y: 0 }, zoom, viewport: { width: 1000, height: 600 } });
      const goal = (drawnStructure(new Game(level), cam) as DrawnStructure & { goal: { cloth: { width: number; height: number } } }).goal;
      expect(goal, 'fixture check: the level has a flag').not.toBeNull();
      const want = flagClothPx(zoom);
      expect(goal.cloth.width, `cloth width at ${zoom}`).toBeCloseTo(want.width, 9);
      expect(goal.cloth.height, `cloth height at ${zoom}`).toBeCloseTo(want.height, 9);
    }
    // Fixture check: the sweep has a zoom with the minimum and one without.
    expect(flagClothPx(18).width).toBe(24);
    expect(flagClothPx(68).width).toBeGreaterThan(24);
  });

  it('AC-M14-38: on all 40 framings the pole has at least max(30, cloth width + 6) px (less 0.5) to the free rectangle’s right edge, at the zoom the framing chose', () => {
    const all = framings();
    expect(all.length, 'ten levels, two sizes, two rail states').toBe(40);
    for (const f of all) {
      expect(right(f.free) - f.poleX, `${f.where}: the clearance right of the pole`).toBeGreaterThanOrEqual(flagRoom(f.camera.zoom) - 0.5);
    }
    // Fixture check: the cloth's 6 px matter somewhere (a framing whose room is more than 30 px).
    expect(all.some((f) => flagRoom(f.camera.zoom) > FLAG_CLEAR_PX + 1), 'a framing where the cloth is wider than 24 px').toBe(true);
  });

  it('AC-M14-38: the framed box is the scene widened to reach the room past the pole: all four corners inside, centred within 1 px on its tighter axis, at the largest zoom', () => {
    for (const f of framings()) {
      const cam = f.camera;
      const tl = cam.worldToScreen({ x: f.scene.minX, y: f.scene.maxY });
      const br = cam.worldToScreen({ x: f.scene.maxX, y: f.scene.minY });
      // The scene on screen, widened on the right to reach the room (30, or the cloth's width + 6) past the pole (as AC-M14-38 says).
      const box: ScreenRect = { x: tl.x, y: tl.y, width: Math.max(br.x, f.poleX + flagRoom(cam.zoom)) - tl.x, height: br.y - tl.y };
      const free = f.free;
      expect(box.x, `${f.where}: left edge inside`).toBeGreaterThanOrEqual(free.x - 1);
      expect(box.y, `${f.where}: top edge inside`).toBeGreaterThanOrEqual(free.y - 1);
      expect(right(box), `${f.where}: right edge inside`).toBeLessThanOrEqual(right(free) + 1);
      expect(box.y + box.height, `${f.where}: bottom edge inside`).toBeLessThanOrEqual(free.y + free.height + 1);
      const atLimit = cam.zoom <= cam.minZoom + 1e-9 || cam.zoom >= cam.maxZoom - 1e-9;
      if (box.width / free.width >= box.height / free.height) {
        expect(Math.abs(box.x + box.width / 2 - (free.x + free.width / 2)), `${f.where}: centred across`).toBeLessThanOrEqual(1);
        if (!atLimit) expect(Math.abs(box.width - free.width), `${f.where}: the largest zoom (width)`).toBeLessThanOrEqual(1);
      } else {
        expect(Math.abs(box.y + box.height / 2 - (free.y + free.height / 2)), `${f.where}: centred down`).toBeLessThanOrEqual(1);
        if (!atLimit) expect(Math.abs(box.height - free.height), `${f.where}: the largest zoom (height)`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('AC-M14-38: where the pole already had its room the camera is the same as without the option, to the last bit; where it hadn’t, the option changes it by a little', () => {
    let already = 0;
    let widened = 0;
    for (const f of framings()) {
      const had = right(f.free) - f.plainPoleX;
      if (had >= flagRoom(f.plain.zoom)) {
        already++;
        expect(f.camera.snapshot(), `${f.where}: the pole had ${had.toFixed(1)} px, so the camera is unchanged`).toEqual(f.plain.snapshot());
      } else {
        widened++;
        expect(f.camera.zoom, `${f.where}: it had ${had.toFixed(1)} px, so it zooms out a little`).toBeLessThan(f.plain.zoom);
        expect(f.camera.zoom / f.plain.zoom, `${f.where}: by a little (probed 2026-12-09: at most 1.6%, 2% allowed)`).toBeGreaterThan(0.98);
      }
    }
    // Fixture check: the sweep meets both cases (probed 2026-12-09: 24 framings short of their room, 16 with it).
    expect(widened, 'framings where the option does something').toBeGreaterThanOrEqual(5);
    expect(already, "framings that already had the room").toBeGreaterThanOrEqual(10);
  });

  it('AC-M14-38: clearPx sets the room (60 px gives 60), clearM and gapPx make it zoom-dependent, and the zoom limits win', () => {
    const f = framings().find((x) => x.level.id === 'last-crossing' && x.where.includes('iPad') && x.rail === 'open')!;
    const cam = new Camera({ minZoom: 5, maxZoom: 400, viewport: f.viewport });
    frame(cam, f.scene, f.free, { ...flagOpts(f.level.goal.x), clearPx: 60, clearM: 0, gapPx: 0 });
    expect(right(f.free) - cam.worldToScreen({ x: f.level.goal.x, y: 0 }).x, 'clearPx 60').toBeGreaterThanOrEqual(59.5);

    // clearM x zoom + gapPx beats clearPx where the zoom is large: 1 m of cloth and 6 px, with a 30 px floor.
    for (const [clearM, gapPx] of [[1, 6], [0.5, 0], [0.9, 6]] as const) {
      const c = new Camera({ minZoom: 5, maxZoom: 400, viewport: f.viewport });
      frame(c, f.scene, f.free, { clearRightOfX: f.level.goal.x, clearPx: 30, clearM, gapPx });
      const room = Math.max(30, clearM * c.zoom + gapPx);
      expect(right(f.free) - c.worldToScreen({ x: f.level.goal.x, y: 0 }).x, `clearM ${clearM}, gapPx ${gapPx}: room ${room.toFixed(1)}`).toBeGreaterThanOrEqual(room - 0.5);
    }

    // A free rectangle so narrow that even the smallest zoom (5 px per metre) can't leave 30 px: the limit wins, nothing throws.
    const tiny = { x: 0, y: 0, width: 150, height: 600 };
    const small = new Camera({ minZoom: 5, maxZoom: 400, viewport: { width: 1280, height: 800 } });
    frame(small, f.scene, tiny, flagOpts(f.level.goal.x));
    expect(small.zoom, 'at the smallest zoom').toBe(5);
    expect(Number.isFinite(small.center.x) && Number.isFinite(small.center.y), 'a usable camera').toBe(true);
  });
});
