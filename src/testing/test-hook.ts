// Test hook (window.__bridgeTest). Only compiled into test builds and the dev
// server: main.ts installs it behind the __BRIDGE_TEST_HOOK__ build constant, so
// production builds drop this module entirely (AC-M2-14).
// The shape must satisfy tests/support/hook.ts (checked at compile time by
// tests/unit/testing/test-hook.test.ts).
import type { Bounds, Vec2 } from '../core/geometry';
import { mirrorAxisOf, parseLevelSpec } from '../core/level';
import type { Game } from '../game';
import { analysisArrows, type DrawnArrow } from '../render/analysis-arrows';
import { analysisLabels, type DrawnLabel } from '../render/analysis-labels';
import { anchorSymbols } from '../render/design-renderer';
import type { AnalysisInfo } from '../ui/analysis-view';
import type { Camera, CameraState } from '../render/camera';
import type { Tool } from '../ui/builder';
import type { SimInfo } from '../ui/test-session';

export interface TestHook {
  getScene(): { terrain: { banks: { polygon: Vec2[] }[] }; grid: { spacing: number } };
  getCamera(): CameraState;
  worldToScreen(p: Vec2): Vec2;
  screenToWorld(p: Vec2): Vec2;
  loadLevel(level: unknown): void;
  getLevel(): { anchors: { id: string; x: number; y: number; support: 'pin' | 'roller' }[]; buildArea: Bounds; budget: number; materials: string[]; mirrorAxisX: number };
  getDesign(): {
    joints: { id: string; x: number; y: number }[];
    members: { id: string; a: string; b: string; material: string; length: number }[];
  };
  getEditor(): {
    tool: Tool;
    material: string;
    mirror: boolean;
    gridSize: number;
    placing: { from: Vec2 } | null;
    preview: { to: Vec2; valid: boolean; reason?: string } | null;
    selection: { kind: 'member' | 'joint'; id: string } | null;
    canUndo: boolean;
    canRedo: boolean;
    snapTarget: { kind: 'joint' | 'member'; id: string } | null;
  };
  getCost(): number;
  setCamera(camera: { center?: Vec2; zoom?: number }): void;
  loadDesign(json: string): void;
  getAnalysis(): AnalysisInfo;
  getDrawnArrows(): DrawnArrow[];
  getDrawnLabels(): DrawnLabel[];
  getDrawnAnchors(): { id: string; symbol: 'pin' | 'roller' }[];
  getSim(): SimInfo | null;
}

export interface HookTarget {
  game: Game;
  camera: Camera;
  requestRender(): void;
}

export function createTestHook(app: HookTarget): TestHook {
  return {
    getScene: () => ({
      terrain: { banks: app.game.scene.banks.map((b) => ({ polygon: b.polygon.map((v) => ({ ...v })) })) },
      grid: { spacing: app.game.scene.gridSpacing },
    }),
    getCamera: () => app.camera.snapshot(),
    worldToScreen: (p) => app.camera.worldToScreen(p),
    screenToWorld: (p) => app.camera.screenToWorld(p),

    loadLevel: (level) => app.game.loadLevel(parseLevelSpec(level)),
    getLevel: () => {
      const l = app.game.level;
      return {
        anchors: l.anchors.map((a) => ({ id: a.id, x: a.x, y: a.y, support: a.support ?? 'pin' })),
        buildArea: { ...l.buildArea },
        budget: l.budget,
        materials: [...l.materials],
        mirrorAxisX: mirrorAxisOf(l),
      };
    },
    getDesign: () => {
      const { editor } = app.game;
      const d = editor.design;
      return {
        joints: d.joints.map((j) => ({ id: j.id, x: j.x, y: j.y })),
        members: d.members.map((m) => ({ id: m.id, a: m.a, b: m.b, material: m.material, length: editor.memberLength(m.id) })),
      };
    },
    getEditor: () => app.game.builder.info(),
    getCost: () => app.game.editor.cost(),
    setCamera: (c) => {
      app.camera.setView(c);
      app.requestRender();
    },

    loadDesign: (json) => app.game.editor.loadDesign(json),
    getAnalysis: () => app.game.analysis.info(),
    getDrawnArrows: () => analysisArrows(app.game, app.camera),
    getDrawnLabels: () => analysisLabels(app.game, app.camera),
    getDrawnAnchors: () => anchorSymbols(app.game.level.anchors),
    getSim: () => app.game.test?.info() ?? null,
  };
}

export function installTestHook(hook: TestHook): void {
  (window as unknown as { __bridgeTest: TestHook }).__bridgeTest = hook;
}
