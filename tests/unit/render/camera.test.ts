import { describe, expect, it } from 'vitest';
import { Camera, frameScene, sceneScreenBox } from '../../../src/render/camera';

const VIEW = { width: 800, height: 600 };

function cam(overrides: Partial<ConstructorParameters<typeof Camera>[0]> = {}) {
  return new Camera({ center: { x: 0, y: 0 }, zoom: 50, minZoom: 5, maxZoom: 400, viewport: VIEW, ...overrides });
}

describe('Camera coordinate conversion', () => {
  it('maps the camera centre to the middle of the viewport', () => {
    expect(cam({ center: { x: 3, y: -2 } }).worldToScreen({ x: 3, y: -2 })).toEqual({ x: 400, y: 300 });
  });

  it('uses y-up world coordinates and y-down screen coordinates', () => {
    const c = cam();
    expect(c.worldToScreen({ x: 1, y: 1 })).toEqual({ x: 450, y: 250 });
  });

  it('round-trips world → screen → world', () => {
    const c = cam({ center: { x: 7.25, y: -1.5 }, zoom: 37.3 });
    for (const p of [{ x: 0, y: 0 }, { x: -12.5, y: 4.75 }, { x: 100, y: -100 }]) {
      const back = c.screenToWorld(c.worldToScreen(p));
      expect(back.x).toBeCloseTo(p.x, 9);
      expect(back.y).toBeCloseTo(p.y, 9);
    }
  });
});

describe('Camera zoom', () => {
  it('keeps the world point under the anchor fixed while zooming', () => {
    const c = cam();
    const anchor = { x: 123, y: 456 };
    const world = c.screenToWorld(anchor);
    c.zoomAt(anchor, 1.8);
    expect(c.zoom).toBeCloseTo(90, 9);
    const s = c.worldToScreen(world);
    expect(s.x).toBeCloseTo(anchor.x, 9);
    expect(s.y).toBeCloseTo(anchor.y, 9);
  });

  it('clamps zoom to its limits and stays anchored at the limit', () => {
    const c = cam();
    const anchor = { x: 700, y: 100 };
    const world = c.screenToWorld(anchor);
    c.zoomAt(anchor, 1e6);
    expect(c.zoom).toBe(400);
    const s = c.worldToScreen(world);
    expect(s.x).toBeCloseTo(anchor.x, 9);
    expect(s.y).toBeCloseTo(anchor.y, 9);
    c.zoomAt(anchor, 1e-6);
    expect(c.zoom).toBe(5);
  });

  it('rejects invalid limits', () => {
    expect(() => cam({ minZoom: 10, maxZoom: 5 })).toThrow(/minZoom/);
  });
});

describe('Camera panning', () => {
  it('moves the camera so a grabbed world point sits under a new screen point', () => {
    const c = cam();
    const grabbed = c.screenToWorld({ x: 400, y: 300 });
    c.keepWorldPointAt(grabbed, { x: 520, y: 250 });
    const s = c.worldToScreen(grabbed);
    expect(s.x).toBeCloseTo(520, 9);
    expect(s.y).toBeCloseTo(250, 9);
  });
});

describe('Camera setView', () => {
  it('sets centre and/or zoom, clamping zoom', () => {
    const c = cam();
    c.setView({ center: { x: 3, y: 4 } });
    expect(c.center).toEqual({ x: 3, y: 4 });
    expect(c.zoom).toBe(50);
    c.setView({ zoom: 1000 });
    expect(c.zoom).toBe(400);
    expect(c.center).toEqual({ x: 3, y: 4 });
  });
});

describe('Camera fitting and bounds', () => {
  it('fits bounds inside the viewport with a margin', () => {
    const c = cam();
    c.fitBounds({ minX: -6, minY: -8, maxX: 18, maxY: 2 }, 40);
    expect(c.center).toEqual({ x: 6, y: -3 });
    // width-limited: (800 - 80) / 24 = 30; height: (600 - 80) / 10 = 52 → 30
    expect(c.zoom).toBeCloseTo(30, 9);
  });

  it('reports the visible world bounds', () => {
    const b = cam().visibleBounds();
    expect(b).toEqual({ minX: -8, maxX: 8, minY: -6, maxY: 6 });
  });

  it('keeps the centre when the viewport is resized', () => {
    const c = cam({ center: { x: 2, y: 3 } });
    c.setViewport(1000, 500);
    expect(c.worldToScreen({ x: 2, y: 3 })).toEqual({ x: 500, y: 250 });
  });

  it('snapshot returns an independent copy', () => {
    const c = cam();
    const snap = c.snapshot();
    snap.center.x = 99;
    expect(c.center.x).toBe(0);
    expect(snap).toMatchObject({ zoom: 50, minZoom: 5, maxZoom: 400 });
  });
});

describe('frameScene (AC-M13-02)', () => {
  const scene = { minX: 0, minY: 0, maxX: 10, maxY: 4 };
  it('frames the scene in the free rectangle, centred on its tighter axis, at the largest zoom that fits', () => {
    const cam = new Camera({ viewport: { width: 1000, height: 800 } });
    const free = { x: 300, y: 100, width: 600, height: 500 };
    const box = frameScene(cam, scene, free);
    expect(cam.zoom).toBeCloseTo(60, 6); // 600 / 10: the width is the tighter axis
    expect(box.width).toBeCloseTo(600, 6);
    expect(box.x).toBeCloseTo(300, 6);
    expect(box.y + box.height / 2).toBeCloseTo(100 + 250, 6);
  });
  it('uses the height when it is the tighter axis, and respects the zoom limits', () => {
    const cam = new Camera({ viewport: { width: 1000, height: 800 }, maxZoom: 40 });
    frameScene(cam, { minX: 0, minY: 0, maxX: 2, maxY: 20 }, { x: 0, y: 0, width: 1000, height: 400 });
    expect(cam.zoom).toBe(20);
    frameScene(cam, scene, { x: 0, y: 0, width: 1000, height: 800 });
    expect(cam.zoom).toBe(40);
  });
  it('sceneScreenBox gives the same box after panning', () => {
    const cam = new Camera({ viewport: { width: 800, height: 600 } });
    frameScene(cam, scene, { x: 0, y: 0, width: 800, height: 600 });
    const before = sceneScreenBox(cam, scene);
    cam.keepWorldPointAt({ x: 5, y: 2 }, { x: 100, y: 100 });
    expect(sceneScreenBox(cam, scene).x).not.toBeCloseTo(before.x, 1);
  });
});
