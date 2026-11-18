import { describe, expect, it } from 'vitest';
import { DEMO_SCENE } from '../../../src/core/scene';
import { Camera } from '../../../src/render/camera';
import { createTestHook } from '../../../src/testing/test-hook';
// Checks the parts of the contract that are built so far (M2). Switch to
// BridgeTestHook once the M3 builder hook is implemented.
import type { SceneCameraHook as BridgeTestHook } from '../../support/hook';

function setup() {
  const camera = new Camera({ center: { x: 1, y: 2 }, zoom: 40, minZoom: 5, maxZoom: 400, viewport: { width: 640, height: 480 } });
  // Compile-time check: the app's hook satisfies the contract the browser tests rely on.
  const hook: BridgeTestHook = createTestHook({ camera, scene: DEMO_SCENE });
  return { camera, hook };
}

describe('createTestHook', () => {
  it('reports the scene in the contract shape', () => {
    const { hook } = setup();
    const scene = hook.getScene();
    expect(scene.grid.spacing).toBe(DEMO_SCENE.gridSpacing);
    expect(scene.terrain.banks.map((b) => b.polygon)).toEqual(DEMO_SCENE.banks.map((b) => b.polygon));
  });

  it('returns copies so tests cannot mutate the game', () => {
    const { hook } = setup();
    hook.getScene().terrain.banks[0].polygon[0].x = 999;
    hook.getCamera().center.x = 999;
    expect(DEMO_SCENE.banks[0].polygon[0].x).not.toBe(999);
    expect(hook.getCamera().center.x).toBe(1);
  });

  it('reflects live camera state and conversions', () => {
    const { camera, hook } = setup();
    camera.zoomAt({ x: 320, y: 240 }, 2);
    expect(hook.getCamera()).toMatchObject({ zoom: 80, minZoom: 5, maxZoom: 400 });
    const p = { x: 3.5, y: -1 };
    expect(hook.screenToWorld(hook.worldToScreen(p)).x).toBeCloseTo(3.5, 9);
  });
});
