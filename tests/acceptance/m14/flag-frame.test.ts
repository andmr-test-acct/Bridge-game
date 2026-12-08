// M14e2 acceptance, the flag's cloth is never cut (AC-M14-38, the [Logic] half). docs/acceptance/M14-visual-polish.md, "M14e2".
//
// Contract (tests/support/hook-m14e.ts): src/render/camera.ts FLAG_CLEAR_PX = 30 and
//   frameScene(camera, scene, free, { clearRightOfX?: worldX, clearPx?: px } = {}): the box that is framed is the scene of interest widened on
//   the right so that the pole (clearRightOfX) has clearPx (default 30) of screen to its right inside `free`; centring and the largest zoom
//   apply to that box; the camera's zoom limits win. Where the pole already has the room, the camera is exactly the one without the option.
// The 40 framings (ten levels x laptop 1280 x 800 / iPad 1024 x 768 x rail open / collapsed, free rectangle from `layoutRects` with top bars
// of 83.8 and 104 px) are built by tests/support/m14e-framing.ts from the app's own functions.
// Probed 2026-12-08 (scratch probe over these 40 framings, and `flag.spec.ts` in pass 2): without the option the pole has under 30 px on 8 of
// them (Last crossing x4, The canyon x3, Heavy river on the iPad with the rail open); with it, the zoom changes by at most 1.6%.
import { describe, expect, it } from 'vitest';
import { Camera, FLAG_CLEAR_PX, type ScreenRect } from '../../../src/render/camera';
import { frame, framings } from '../../support/m14e-framing';

const right = (r: ScreenRect) => r.x + r.width;

describe('AC-M14-38: the flag’s cloth is never cut', () => {
  it('AC-M14-38: FLAG_CLEAR_PX is 30', () => {
    expect(FLAG_CLEAR_PX).toBe(30);
  });

  it('AC-M14-38: on all 40 framings the pole is at least 30 px (29.5 with the tolerance) left of the free rectangle’s right edge', () => {
    const all = framings();
    expect(all.length, 'ten levels, two sizes, two rail states').toBe(40);
    for (const f of all) {
      expect(right(f.free) - f.poleX, `${f.where}: the clearance right of the pole`).toBeGreaterThanOrEqual(FLAG_CLEAR_PX - 0.5);
    }
  });

  it('AC-M14-38: the framed box is the scene widened to 30 px past the pole: all four corners inside, centred within 1 px on its tighter axis, at the largest zoom', () => {
    for (const f of framings()) {
      const cam = f.camera;
      const tl = cam.worldToScreen({ x: f.scene.minX, y: f.scene.maxY });
      const br = cam.worldToScreen({ x: f.scene.maxX, y: f.scene.minY });
      // The scene on screen, widened on the right to reach 30 px past the pole (as AC-M14-38 says).
      const box: ScreenRect = { x: tl.x, y: tl.y, width: Math.max(br.x, f.poleX + FLAG_CLEAR_PX) - tl.x, height: br.y - tl.y };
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

  it('AC-M14-38: where the pole already had 30 px the camera is the same as without the option, to the last bit; where it hadn’t, the option changes it by at most 2% of zoom', () => {
    let already = 0;
    let widened = 0;
    for (const f of framings()) {
      const had = right(f.free) - f.plainPoleX;
      if (had >= FLAG_CLEAR_PX) {
        already++;
        expect(f.camera.snapshot(), `${f.where}: the pole had ${had.toFixed(1)} px, so the camera is unchanged`).toEqual(f.plain.snapshot());
      } else {
        widened++;
        expect(f.camera.zoom, `${f.where}: it had ${had.toFixed(1)} px, so it zooms out a little`).toBeLessThan(f.plain.zoom);
        expect(f.camera.zoom / f.plain.zoom, `${f.where}: by at most 2% (probed: 1.6%)`).toBeGreaterThan(0.98);
      }
    }
    // Fixture check: the sweep meets both cases (probed 2026-12-08: 8 framings under 30 px, 32 with room).
    expect(widened, 'framings where the option does something').toBeGreaterThanOrEqual(5);
    expect(already, 'framings that already had the room').toBeGreaterThanOrEqual(20);
  });

  it('AC-M14-38: clearPx sets the room (60 px gives 60), and the zoom limits win over the 30 px', () => {
    const f = framings().find((x) => x.level.id === 'last-crossing' && x.where.includes('iPad') && x.rail === 'open')!;
    const cam = new Camera({ minZoom: 5, maxZoom: 400, viewport: f.viewport });
    frame(cam, f.scene, f.free, { clearRightOfX: f.level.goal.x, clearPx: 60 });
    expect(right(f.free) - cam.worldToScreen({ x: f.level.goal.x, y: 0 }).x, 'clearPx 60').toBeGreaterThanOrEqual(59.5);

    // A free rectangle so narrow that even the smallest zoom (5 px per metre) can't leave 30 px: the limit wins, nothing throws.
    const tiny = { x: 0, y: 0, width: 150, height: 600 };
    const small = new Camera({ minZoom: 5, maxZoom: 400, viewport: { width: 1280, height: 800 } });
    frame(small, f.scene, tiny, { clearRightOfX: f.level.goal.x });
    expect(small.zoom, 'at the smallest zoom').toBe(5);
    expect(Number.isFinite(small.center.x) && Number.isFinite(small.center.y), 'a usable camera').toBe(true);
  });
});
