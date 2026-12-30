import { describe, expect, it, vi } from 'vitest';
import { backdropRect, drawCityTowers, drawCity, onBackdropReady } from '../../../src/render/backdrop';
import { Camera } from '../../../src/render/camera';
import { BRIDGES } from '../../../src/discover/bridges';
import { sceneryOf } from '../../../src/render/scenery';

const camera = new Camera({ zoom: 50, center: { x: 0, y: 0 }, viewport: { width: 1000, height: 800 } });

describe('Discover backdrop', () => {
  it('aligns the expanded image frames to the road anchor, including after panning and zooming', () => {
    expect(backdropRect(camera, 'brooklyn')).toEqual([-700, -1100, 4000, 2100]);
    expect(backdropRect(camera, 'sea-link')).toEqual([-750, -1000, 3800, 2100]);
    expect(backdropRect(camera, 'stone')).toEqual([800, -30, 1000, 615]);
    expect(backdropRect(camera, 'golden-gate')).toEqual([-680, -1000, 4160, 2100]);
    backdropRect(camera, 'red-towers').forEach((v, i) => expect(v).toBeCloseTo([740, -85, 1760, 795][i]));
    const moved = new Camera({ zoom: 25, center: { x: 16, y: -4 }, viewport: camera.viewport });
    expect(backdropRect(moved, 'brooklyn')).toEqual([-500, -450, 2000, 1050]);
    expect(backdropRect(moved, 'sea-link')).toEqual([-525, -400, 1900, 1050]);
    expect(backdropRect(moved, 'stone')).toEqual([250, 85, 500, 307.5]);
  });
  it('preserves Sydney and suppresses the generated sun, clouds and props for the new cities', () => {
    for (const bridge of BRIDGES) {
      const s = sceneryOf(bridge.level, camera, { look: 'build', clock: 0, reducedMotion: false, gridSize: 0.5, coarsePointer: false });
      expect(s.backdrop).toBe(bridge.id);
      expect(s.props).toEqual([]);
      if (bridge.id !== 'sydney') {
        expect(s.sun).toBeNull();
        expect(s.clouds).toEqual([]);
      }
    }
  });
  it('fills the entire view even if images are unavailable and extends both sides of a loaded city', () => {
    const ctx = { fillStyle: '', fillRect: vi.fn(), drawImage: vi.fn() };
    const c = ctx as unknown as CanvasRenderingContext2D;
    const wide = new Camera({ zoom: 5, center: { x: 16, y: -4 }, viewport: camera.viewport });
    drawCity(c, wide, 'brooklyn');
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 1000, 800);
    expect(ctx.drawImage).not.toHaveBeenCalled();
    expect(drawCityTowers(c, wide, 'brooklyn')).toBe(false);
    const made: FakeImage[] = [];
    class FakeImage {
      complete = false;
      naturalWidth = 4000;
      naturalHeight = 2100;
      onload = () => {};
      src = '';
      constructor() { made.push(this); }
    }
    vi.stubGlobal('Image', FakeImage);
    const ready = vi.fn();
    const off = onBackdropReady(ready);
    try {
      drawCity(c, wide, 'brooklyn');
      expect(made).toHaveLength(1);
      expect(decodeURIComponent(made[0].src)).toContain('viewBox="-800 -800 4000 2100"');
      made[0].complete = true;
      made[0].onload();
      expect(ready).toHaveBeenCalledOnce();
      drawCity(c, wide, 'brooklyn');
      expect(ctx.drawImage).toHaveBeenCalledTimes(3);
      expect(ctx.drawImage).toHaveBeenLastCalledWith(made[0], ...backdropRect(wide, 'brooklyn'));
      expect(made).toHaveLength(1);
    } finally {
      off();
      vi.unstubAllGlobals();
    }
  });
});

describe('the water of the Sea Link and the Golden Gate', () => {
  const floorOn = (id: string, look: 'build' | 'test' | 'replay') =>
    sceneryOf(BRIDGES.find((b) => b.id === id)!.level, camera, { look, clock: 0, reducedMotion: false, gridSize: 0.5, coarsePointer: false }).floor;

  it.each(['sea-link', 'golden-gate'])('%s: in a test or replay, falling things are hidden, and splash, at the drawn waterline, 5.6 m below the road', (id) => {
    for (const look of ['test', 'replay'] as const) {
      const floor = floorOn(id, look);
      expect(floor.lineY).toBe(-5.6);
      expect(floor.clipY).toBe(camera.worldToScreen({ x: 0, y: -5.6 }).y);
      expect(floor.y + floor.depth).toBeCloseTo(-5.6);
    }
    expect(floorOn(id, 'build').lineY).toBe(-4.4);
  });
});
