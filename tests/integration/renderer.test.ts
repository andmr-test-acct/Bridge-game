// Integration: renderer + camera + grid + demo scene, drawing into a recording context.
import { describe, expect, it } from 'vitest';
import { DEMO_SCENE } from '../../src/core/scene';
import { Camera } from '../../src/render/camera';
import { COLOURS, drawScene } from '../../src/render/renderer';
import { recordingContext } from '../support/fake-canvas';

function render(dpr = 2) {
  const camera = new Camera({ center: { x: 6, y: -3 }, zoom: 40, viewport: { width: 1000, height: 600 } });
  const { ctx, calls } = recordingContext();
  drawScene(ctx, camera, DEMO_SCENE, dpr);
  return { camera, calls };
}

describe('drawScene', () => {
  it('scales by the device pixel ratio and clears the whole viewport first', () => {
    const { calls } = render(2);
    expect(calls[0]).toEqual({ op: 'setTransform', args: [2, 0, 0, 2, 0, 0] });
    const firstFill = calls.findIndex((c) => c.op === 'fillRect');
    expect(calls[firstFill].args).toEqual([0, 0, 1000, 600]);
    expect(calls.slice(0, firstFill).some((c) => c.op === 'set:fillStyle' && c.args[0] === COLOURS.sky)).toBe(true);
  });

  it('fills one closed polygon per terrain bank at the camera-projected vertices', () => {
    const { camera, calls } = render();
    const fills = calls.filter((c) => c.op === 'set:fillStyle' && c.args[0] === COLOURS.earth);
    expect(fills).toHaveLength(DEMO_SCENE.banks.length);

    const firstVertex = camera.worldToScreen(DEMO_SCENE.banks[0].polygon[0]);
    expect(calls).toContainEqual({ op: 'moveTo', args: [firstVertex.x, firstVertex.y] });
    expect(calls.filter((c) => c.op === 'closePath')).toHaveLength(DEMO_SCENE.banks.length);
  });

  it('draws 1 m grid lines across the visible area at this zoom', () => {
    const { camera, calls } = render();
    const vb = camera.visibleBounds();
    const expectedVertical = Math.floor(vb.maxX) - Math.ceil(vb.minX) + 1;
    const verticalLines = calls.filter((c, i) => c.op === 'moveTo' && calls[i + 1]?.op === 'lineTo' && c.args[1] === 0);
    expect(verticalLines.length).toBe(expectedVertical);
  });

  it('marks each bank top with a grass line', () => {
    const { calls } = render();
    expect(calls.filter((c) => c.op === 'set:strokeStyle' && c.args[0] === COLOURS.grass)).toHaveLength(2);
  });
});
