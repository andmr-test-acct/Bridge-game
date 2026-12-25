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
  /** M6: the level's ID ('sandbox' for the sandbox). */
  id: string;
  /** M6 (AC-M6-04): pier slots, and whether each is bought. */
  pierSlots: { id: string; x: number; y: number; bottomY: number; cost: number; bought: boolean }[];
  /** `support` added in M4 (AC-M4-25): 'pin' unless the level says 'roller'. */
  anchors: { id: string; x: number; y: number; support: 'pin' | 'roller' }[];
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
  tool: 'build' | 'select' | 'erase';
  /** Currently selected build material. */
  material: string;
  mirror: boolean;
  /** Grid size in metres: 1, 0.5 or 0.25. */
  gridSize: number;
  /** Non-null while a member is being placed (after the first click). */
  placing: { from: Vec2 } | null;
  /** The member preview while placing; `reason` explains why it is invalid. */
  preview: { to: Vec2; valid: boolean; reason?: string } | null;
  selection: { kind: 'member' | 'joint' | 'pier'; id: string } | null;
  canUndo: boolean;
  canRedo: boolean;
  /**
   * M12 (AC-M12-05): what the end being placed will connect to: an existing joint or anchor, or a member's span.
   * null when it would make a new free joint.
   */
  snapTarget: null | { kind: 'joint' | 'member'; id: string };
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

// ---- M4 additions (docs/acceptance/M04-force-analysis.md) ----

export type LoadCase = 'self-weight' | 'vehicle' | 'envelope';

export interface AnalysisMemberInfo {
  id: string;
  state: 'tension' | 'compression' | 'slack';
  /** kN, + tension / − compression. For the envelope, the governing (higher-utilisation) extreme. */
  force: number;
  capacity: number;
  utilisation: number;
  /** Colour the member is drawn in, '#rrggbb'. */
  colour: string;
  dashed: boolean;
}

export interface AnalysisInfo {
  open: boolean;
  loadCase: LoadCase;
  /** Vehicle position s, 0..1 (used by the 'vehicle' load case). */
  vehiclePosition: number;
  /** null while the view is closed. */
  stable: boolean | null;
  /** e.g. "Structure is unstable — add bracing"; null when there is nothing to say. */
  message: string | null;
  freeJoints: string[];
  /** Empty when closed or unstable. */
  members: AnalysisMemberInfo[];
  reactions: { id: string; fx: number; fy: number; capacity: number | null; utilisation: number | null }[];
  /** The vehicle drawn on the bridge (AC-M4-19/20); null for self-weight or with no deck. */
  vehicle: null | { id: string; name: string; s: number; wheels: Vec2[] };
  /** What is highlighted by hovering a free body diagram row or a member (AC-M4-24). */
  highlight: null | { kind: 'member' | 'load' | 'reaction'; id: string };
  /** Free body diagram of the selected joint (Select tool), if any. */
  fbd: null | {
    joint: string;
    arrows: { kind: 'member' | 'load' | 'reaction'; id: string; fx: number; fy: number }[];
    sumFx: number;
    sumFy: number;
    /** AC-M5-26: what the applied load is made of (kN): the joint's self-weight and each wheel pressing on it. */
    loadParts: { kind: 'self-weight' | 'wheel'; label: string; fx: number; fy: number }[];
  };
  /** Increments every time the analysis is recomputed. */
  revision: number;
}

/** An arrow drawn on the canvas in the last frame, in screen pixels. */
export interface DrawnArrow {
  kind: 'member' | 'load' | 'reaction';
  /** Member ID, loaded joint ID, or anchor ID. */
  id: string;
  from: Vec2;
  to: Vec2;
  /** Arrowhead length in px, drawn at `to` (AC-M4-22). */
  head: number;
  /** Drawn highlighted (AC-M4-24). */
  highlighted: boolean;
}

/** An ID label drawn on the canvas in the last frame (AC-M4-23), in screen pixels. */
export interface DrawnLabel {
  /** 'force' labels (the kN values) join the ID labels from AC-M13-17; tests/support/hook-m13.ts has the full shape. */
  kind: 'member' | 'joint' | 'force';
  id: string;
  /** Centre of the label. */
  at: Vec2;
}

export interface AnalysisHook {
  /** Replace the design with design JSON (as Editor#loadDesign). */
  loadDesign(json: string): void;
  getAnalysis(): AnalysisInfo;
  getDrawnArrows(): DrawnArrow[];
  getDrawnLabels(): DrawnLabel[];
  /** The symbol drawn for each anchor (AC-M4-26). */
  getDrawnAnchors(): { id: string; symbol: 'pin' | 'roller' }[];
}

// ---- M5 additions (docs/acceptance/M05-simulation.md) ----

export interface SimInfo {
  /** True while in Test mode (until Reset). */
  running: boolean;
  paused: boolean;
  /** Simulated seconds per real second: 1, or 0.25 in slow motion. */
  speed: number;
  /** Simulated seconds since Test was pressed. */
  time: number;
  members: { id: string; utilisation: number; band: 'ok' | 'warn' | 'danger'; colour: string; broken: boolean }[];
  outcome: null | { outcome: 'win' | 'lose'; reason: string };
  /** AC-M5-20: the vehicles driving across, in order, e.g. ["truck", "truck"]. */
  vehicles: string[];
  /** AC-M5-22: true once the run has stopped (1 simulated second after a win, 2 after a loss). `time` stops at the result. */
  ended: boolean;
}

export interface SimHook {
  /** null while building. */
  getSim(): SimInfo | null;
}

// ---- M6 additions (docs/acceptance/M06-game-loop.md) ----

export type Screen = import('../../src/game').Screen;

export interface ProgressInfo {
  id: string;
  name: string;
  stars: number;
  unlocked: boolean;
  bestCost: number | null;
}

/** The result panel's content; null while it isn't shown. */
export interface ResultInfo {
  passed: boolean;
  /** 0–3; 0 in the sandbox. */
  stars: number;
  cost: number;
  overBudgetBy: number | null;
  outcome: 'win' | 'lose';
  reason: string;
  /** The vehicle's name in lower case, e.g. 'truck'. */
  vehicle: string;
  /** The failure banner's text; null after a pass. */
  banner: string | null;
  failure: null | { memberId: string | null; anchorId: string | null; material: string | null; mode: string; utilisation: number; vehicleXRatio: number | null };
}

export interface GameLoopHook {
  getScreen(): Screen;
  /** Every bundled level, in order. */
  getProgress(): ProgressInfo[];
  getResult(): ResultInfo | null;
  /** The saved best design for a level, as design JSON, or null. */
  getBestDesign(levelId: string): string | null;
}

// ---- M19b2 additions (docs/acceptance/M19-usability.md; the types and accessors are in hook-m19b2.ts) ----

export interface GuidedLevelHook {
  /** Null when the guide isn't showing; else the numbered marks drawn on the main canvas in the last frame. */
  getGuide(): import('./hook-m19b2').GuideInfo | null;
}

/** The full hook as browser tests see it. Each milestone adds a part. */
export type BridgeTestHook = SceneCameraHook & BuilderHook & AnalysisHook & SimHook & GameLoopHook & GuidedLevelHook;

declare global {
  interface Window {
    __bridgeTest?: BridgeTestHook;
  }
}

/** Selector for the main scene canvas. */
export const SCENE_CANVAS = '[data-testid="scene-canvas"]';
