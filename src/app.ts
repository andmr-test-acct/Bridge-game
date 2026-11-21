// Wires the game (level, editor, builder), camera, input, renderers and
// toolbar together and runs the frame loop.
import type { LevelSpec } from './core/level';
import type { Scene } from './core/scene';
import { Game } from './game';
import { Camera } from './render/camera';
import { backingSize } from './render/canvas-size';
import { drawDesign } from './render/design-renderer';
import { drawScene } from './render/renderer';
import { BuilderInput } from './ui/builder-input';
import { CameraInput } from './ui/input';
import { mountAnalysisPanel, type AnalysisPanel } from './ui/analysis-panel';
import { mountToolbar, type Toolbar } from './ui/toolbar';

export interface App {
  game: Game;
  readonly scene: Scene;
  camera: Camera;
  /** Redraw on the next frame (e.g. after moving the camera programmatically). */
  requestRender(): void;
  dispose(): void;
}

export interface AppOptions {
  /** Container for the toolbar and HUD; omitted in tests that only need the canvas. */
  ui?: HTMLElement | null;
  level?: LevelSpec;
}

/** Margin around the build area in the initial view (metres). */
const VIEW_MARGIN_M = 1;

export function startApp(canvas: HTMLCanvasElement, opts: AppOptions = {}): App {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser.');

  const game = new Game(opts.level);
  const camera = new Camera({ minZoom: 5, maxZoom: 400 });
  let dirty = true;
  let needsFit = true;
  let frame = 0;

  const fit = () => {
    const b = game.level.buildArea;
    camera.fitBounds({ minX: b.minX - VIEW_MARGIN_M, maxX: b.maxX + VIEW_MARGIN_M, minY: b.minY - VIEW_MARGIN_M, maxY: b.maxY + VIEW_MARGIN_M });
  };

  /** Match the canvas backing store to its CSS size × devicePixelRatio. */
  const syncSize = (): boolean => {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const size = backingSize(rect.width, rect.height, dpr);
    const changed = canvas.width !== size.width || canvas.height !== size.height;
    if (changed) {
      canvas.width = size.width;
      canvas.height = size.height;
    }
    const vp = camera.viewport;
    const resized = changed || vp.width !== rect.width || vp.height !== rect.height;
    if (resized) camera.setViewport(rect.width, rect.height);
    if (needsFit && rect.width > 0 && rect.height > 0) {
      fit();
      needsFit = false;
      return true;
    }
    return resized;
  };

  const cameraInput = new CameraInput(canvas, window, camera, () => (dirty = true));
  const builderInput = new BuilderInput(canvas, window, game, camera, () => (dirty = true));
  const toolbar: Toolbar | null = opts.ui ? mountToolbar(opts.ui, game, camera) : null;
  const panel: AnalysisPanel | null = opts.ui ? mountAnalysisPanel(opts.ui, game, camera) : null;
  const offGame = game.subscribe((kind) => {
    if (kind === 'level') {
      needsFit = true;
      syncSize();
    }
    dirty = true;
  });

  const render = () => {
    const dpr = window.devicePixelRatio || 1;
    drawScene(ctx, camera, game.scene, dpr);
    drawDesign(ctx, camera, game);
    toolbar?.update();
    panel?.update();
  };

  let lastTime: number | null = null;
  const loop = (now: number = performance.now()) => {
    // Test mode: advance the simulation by the real time since the last frame.
    const elapsed = lastTime === null ? 0 : (now - lastTime) / 1000;
    lastTime = now;
    // Redraw every frame while testing, so the Test bar always shows the current state.
    if (game.test) {
      game.test.advance(elapsed);
      dirty = true;
    }
    if (syncSize()) dirty = true;
    if (dirty) {
      render();
      dirty = false;
    }
    frame = requestAnimationFrame(loop);
  };
  syncSize();
  loop();

  return {
    game,
    get scene() {
      return game.scene;
    },
    camera,
    requestRender() {
      dirty = true;
    },
    dispose() {
      cancelAnimationFrame(frame);
      cameraInput.dispose();
      builderInput.dispose();
      offGame();
      toolbar?.dispose();
      panel?.dispose();
    },
  };
}
