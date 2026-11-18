// Contract for the test hook (`window.__bridgeTest`) as used by M2 tests.
// The app must implement this shape in test builds only (AC-M2-14).
// Later milestones extend it (design, analysis, simulation, progress).
//
// Coordinate conventions:
//   - World: metres, x to the right, y UP.
//   - Screen: CSS pixels relative to the scene canvas's top-left corner, y DOWN.

export interface Vec2 {
  x: number;
  y: number;
}

export interface SceneInfo {
  terrain: {
    /** Terrain banks as closed polygons in world coordinates. */
    banks: { polygon: Vec2[] }[];
  };
  grid: {
    /** Grid spacing in metres. */
    spacing: number;
  };
}

export interface CameraInfo {
  /** World point at the centre of the canvas. */
  center: Vec2;
  /** Pixels per metre. */
  zoom: number;
  minZoom: number;
  maxZoom: number;
}

export interface BridgeTestHook {
  getScene(): SceneInfo;
  getCamera(): CameraInfo;
  worldToScreen(p: Vec2): Vec2;
  screenToWorld(p: Vec2): Vec2;
}

declare global {
  interface Window {
    __bridgeTest?: BridgeTestHook;
  }
}

/** Selector for the main scene canvas. */
export const SCENE_CANVAS = '[data-testid="scene-canvas"]';
