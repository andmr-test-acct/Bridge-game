// Test hook (window.__bridgeTest). Only compiled into test builds and the dev
// server: main.ts installs it behind the __BRIDGE_TEST_HOOK__ build constant, so
// production builds drop this module entirely (AC-M2-14).
// The shape must satisfy tests/support/hook.ts (checked at compile time by
// tests/unit/testing/test-hook.test.ts).
import type { Vec2 } from '../core/geometry';
import type { Scene } from '../core/scene';
import type { Camera, CameraState } from '../render/camera';

export interface TestHook {
  getScene(): { terrain: { banks: { polygon: Vec2[] }[] }; grid: { spacing: number } };
  getCamera(): CameraState;
  worldToScreen(p: Vec2): Vec2;
  screenToWorld(p: Vec2): Vec2;
}

export function createTestHook(app: { camera: Camera; scene: Scene }): TestHook {
  return {
    getScene: () => ({
      terrain: { banks: app.scene.banks.map((b) => ({ polygon: b.polygon.map((v) => ({ ...v })) })) },
      grid: { spacing: app.scene.gridSpacing },
    }),
    getCamera: () => app.camera.snapshot(),
    worldToScreen: (p) => app.camera.worldToScreen(p),
    screenToWorld: (p) => app.camera.screenToWorld(p),
  };
}

export function installTestHook(hook: TestHook): void {
  (window as unknown as { __bridgeTest: TestHook }).__bridgeTest = hook;
}
