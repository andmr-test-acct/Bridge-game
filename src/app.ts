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
import { mountScreens, type Screens } from './ui/screens';
import { LEVELS } from './levels';
import { Progress, type StorageLike } from './storage/progress';
import type { Screen, Place } from './game';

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
  /** Start on the main menu with saved progress (the real app). Off for tests that drive a bare game. */
  gameLoop?: boolean;
}

/** localStorage, or null where it can't be used (private modes, blocked storage, file:// in some browsers). */
function safeStorage(): StorageLike | null {
  try {
    const s = window.localStorage;
    const probe = 'bridge-game.probe';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

/** Margin around the build area in the initial view (metres). */
const VIEW_MARGIN_M = 1;

export function startApp(canvas: HTMLCanvasElement, opts: AppOptions = {}): App {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser.');

  const game = new Game(opts.level, opts.gameLoop ? new Progress(safeStorage(), LEVELS.map((l) => l.id)) : undefined);
  game.keeper = {
    save: () => camera.snapshot(),
    restore: (saved) => {
      const c = saved as ReturnType<Camera['snapshot']>;
      camera.setView({ center: c.center, zoom: c.zoom });
    },
  };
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
  const screens: Screens | null = opts.ui && opts.gameLoop ? mountScreens(opts.ui, game) : null;

  // Browser history: each screen is a history entry, so Back goes back a screen (AC-M6-06).
  let restoring = false;
  const historyState = () => ({ screen: game.screen, place: game.place });
  const onPop = (e: PopStateEvent) => {
    const st = e.state as { screen?: Screen; place?: Place } | null;
    if (!st?.screen) return;
    restoring = true;
    game.navigate(st.screen, st.place ?? game.place);
    restoring = false;
  };
  if (opts.gameLoop) {
    game.navigate('menu');
    history.replaceState(historyState(), '');
    window.addEventListener('popstate', onPop);
  }
  const offGame = game.subscribe((kind) => {
    // Keep the DOM panels in step at once (they are cheap); the canvas redraws on the next frame.
    if (kind === 'change') {
      toolbar?.update();
      panel?.update();
    }
    if (kind === 'screen' && opts.gameLoop && !restoring) {
      const cur = history.state as { screen?: Screen; place?: Place } | null;
      if (JSON.stringify(cur) !== JSON.stringify(historyState())) history.pushState(historyState(), '');
    }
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
    screens?.update();
  };

  let lastTime: number | null = null;
  const loop = (now: number = performance.now()) => {
    // Test mode: advance the simulation by the real time since the last frame.
    const elapsed = lastTime === null ? 0 : (now - lastTime) / 1000;
    lastTime = now;
    // Redraw every frame while testing, so the Test bar always shows the current state.
    if (game.test) {
      game.test.advance(elapsed);
      // The run has stopped: score it and show the result panel (AC-M6-13).
      if (game.test.ended && !game.result) game.finishTest();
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
      screens?.dispose();
      window.removeEventListener('popstate', onPop);
    },
  };
}
