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

// ---- M3 additions (docs/acceptance/M03-builder.md) ----

export interface BoundsInfo {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface LevelInfo {
  anchors: { id: string; x: number; y: number }[];
  buildArea: BoundsInfo;
  budget: number;
  /** Material IDs the level allows, e.g. ["road", "wood"]. */
  materials: string[];
  mirrorAxisX: number;
}

export interface DesignInfo {
  /** Player-made joints only; anchors are level data (see LevelInfo.anchors). */
  joints: { id: string; x: number; y: number }[];
  /** Members reference joint or anchor IDs. `length` is in metres. */
  members: { id: string; a: string; b: string; material: string; length: number }[];
}

export interface EditorInfo {
  tool: 'build' | 'select';
  /** Currently selected build material. */
  material: string;
  mirror: boolean;
  /** Grid size in metres: 1, 0.5 or 0.25. */
  gridSize: number;
  /** Non-null while a member is being placed (after the first click). */
  placing: { from: Vec2 } | null;
  /** The member preview while placing; `reason` explains why it is invalid. */
  preview: { to: Vec2; valid: boolean; reason?: string } | null;
  selection: { kind: 'member' | 'joint'; id: string } | null;
  canUndo: boolean;
  canRedo: boolean;
}

/** M2: scene and camera. */
export interface SceneCameraHook {
  getScene(): SceneInfo;
  getCamera(): CameraInfo;
  worldToScreen(p: Vec2): Vec2;
  screenToWorld(p: Vec2): Vec2;
}

/** M3: level, design and editor state. */
export interface BuilderHook {
  /** Replace the current level (and clear the design). Accepts level JSON. */
  loadLevel(level: unknown): void;
  getLevel(): LevelInfo;
  getDesign(): DesignInfo;
  getEditor(): EditorInfo;
  /** Current design cost in $ (rounded to whole dollars). */
  getCost(): number;
  /** Set the camera directly so tests can work in known pixel distances. */
  setCamera(camera: { center?: Vec2; zoom?: number }): void;
}

/** The full hook as browser tests see it. Each milestone adds a part. */
export type BridgeTestHook = SceneCameraHook & BuilderHook;

declare global {
  interface Window {
    __bridgeTest?: BridgeTestHook;
  }
}

/** Selector for the main scene canvas. */
export const SCENE_CANVAS = '[data-testid="scene-canvas"]';
