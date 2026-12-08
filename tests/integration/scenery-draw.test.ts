// Integration: sceneryOf + drawScenery + camera, drawing into a recording context (replaces renderer.test.ts when M14c
// replaced drawScene: the fills of the old sky, earth and grass colours and the 1 m grid across the whole view went with it).
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../src/levels';
import { Camera } from '../../src/render/camera';
import { drawScenery, getSceneryLayers } from '../../src/render/scenery-draw';
import { sceneryOf, type SceneryLook } from '../../src/render/scenery';
import { recordingContext } from '../support/fake-canvas';

const level = LEVELS[0];

function render(look: SceneryLook = 'build', dpr = 2) {
  const camera = new Camera({ center: { x: 4, y: -1 }, zoom: 40, viewport: { width: 1000, height: 600 } });
  const { ctx, calls } = recordingContext();
  const s = sceneryOf(level, camera, { look, clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false });
  drawScenery(ctx, camera, level, s, dpr);
  return { camera, calls, s };
}

describe('drawScenery', () => {
  it('scales by the device pixel ratio and paints the sky over the whole viewport first', () => {
    const { calls } = render('build', 2);
    expect(calls[0]).toEqual({ op: 'setTransform', args: [2, 0, 0, 2, 0, 0] });
    const firstFill = calls.findIndex((c) => c.op === 'fillRect');
    expect(calls[firstFill].args).toEqual([0, 0, 1000, 600]);
    expect(getSceneryLayers()[0]).toBe('sky');
  });

  it('fills each bank with its ground colour at the camera-projected vertices, and outlines it in ink at 2.5 px', () => {
    const { camera, calls, s } = render();
    for (const b of s.banks) expect(calls.filter((c) => c.op === 'set:fillStyle' && c.args[0] === b.fill).length).toBeGreaterThanOrEqual(1);
    const first = camera.worldToScreen(level.terrain.banks[0].polygon[0]);
    expect(calls).toContainEqual({ op: 'moveTo', args: [first.x, first.y] });
    expect(calls.filter((c) => c.op === 'set:strokeStyle' && c.args[0] === '#1e1b2e').length).toBeGreaterThanOrEqual(level.terrain.banks.length);
    expect(calls).toContainEqual({ op: 'set:lineWidth', args: [2.5] });
  });

  it('draws the layers in order, with the grid only in Build and the wash only in Force Analysis', () => {
    render('build');
    expect(getSceneryLayers()).toEqual(['sky', 'far', 'near', 'terrain', 'water', 'grid']);
    render('test');
    expect(getSceneryLayers()).toEqual(['sky', 'far', 'near', 'terrain', 'water']);
    render('fa');
    expect(getSceneryLayers()).toEqual(['sky', 'far', 'near', 'terrain', 'water', 'wash']);
  });

  it('washes with one white rectangle at 65%, and draws grid lines only inside the build area', () => {
    const wash = render('fa').calls;
    expect(wash).toContainEqual({ op: 'set:globalAlpha', args: [0.65] });
    expect(wash.filter((c) => c.op === 'fillRect' && (c.args as number[])[2] === 1000 && (c.args as number[])[3] === 600).length).toBeGreaterThanOrEqual(2);
    const { camera, calls } = render('build', 1);
    const a = level.buildArea;
    const tl = camera.worldToScreen({ x: a.minX, y: a.maxY });
    const br = camera.worldToScreen({ x: a.maxX, y: a.minY });
    expect(calls).toContainEqual({ op: 'rect', args: [tl.x, tl.y, br.x - tl.x, br.y - tl.y] });
  });
});
