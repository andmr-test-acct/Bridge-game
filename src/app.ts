// Wires the game (level, editor, builder), camera, input, renderers and
// toolbar together and runs the frame loop.
import type { LevelSpec } from './core/level';
import type { Scene } from './core/scene';
import { Game } from './game';
import { MOODS, moodOf } from './core/moods';
import { Camera, FLAG_CLEAR_PX, FLAG_CLOTH_M, FLAG_GAP_PX, frameBox, frameScene, sceneScreenBox, type ScreenRect } from './render/camera';
import { sceneOfInterest } from './render/scene-of-interest';
import { mountLayout, type LayoutController } from './ui/layout-dom';
import { backingSize } from './render/canvas-size';
import { drawDesign } from './render/design-renderer';
import { tagBoxOf } from './render/structure';
import { buildSceneryLayers, drawScenery } from './render/scenery-draw';
import { onBackdropReady } from './render/backdrop';
import { groundCamera } from './render/ground-shift';
import { FrameRecorder, type FrameStatsInfo } from './render/frame-stats';
import { cacheStep, INITIAL_CACHE_RULE, REBUILD_AFTER_MS, layersOf, type CacheRule, type SceneryLayers } from './render/scenery-cache';
import { placeSun, sceneryOf, type SceneryLook } from './render/scenery';
import type { SnapPlacement } from './render/effects';
import { onReducedMotionChange, sceneryClockIsFixed, sceneryEnv } from './render/scenery-env';
import { BuilderInput } from './ui/builder-input';
import { CameraInput } from './ui/input';
import { mountAnalysisPanel, type AnalysisPanel } from './ui/analysis-panel';
import { mountToolbar, type Toolbar } from './ui/toolbar';
import { applyChrome } from './ui/chrome';
import { mountHintPanel, type HintPanel } from './ui/hint-panel';
import { mountGuidePanel, type GuidePanel } from './ui/guide-panel';
import { mountIntroPanel, type IntroPanel } from './ui/intro-panel';
import { mountDemoPanel, type DemoPanel } from './ui/demo-panel';
import { mountHelpPanel, type HelpPanel } from './ui/help-panel';
import { mountClearDialog, type ClearDialog } from './ui/clear-dialog';
import { mountFixPanel, type FixPanel } from './ui/fix-panel';
import { mountCompareView, type CompareView } from './ui/compare-view';
import { mountScreens, type Screens } from './ui/screens';
import { mountBridgeCard, type BridgeCardView } from './ui/bridge-card';
import { mountReplayBar, type ReplayBar } from './ui/replay-bar';
import { ALL_LEVELS } from './levels/packs';
import { Progress } from './storage/progress';
import type { Screen, Place } from './game';
import type { Vec2 } from './core/geometry';
import { anchorSizePx } from './render/looks';
import { drawnVehicles } from './render/vehicle-looks';

export interface App {
  game: Game;
  /** The compare view, when the UI is mounted (the test hook reads it). */
  compare: CompareView | null;
  readonly scene: Scene;
  camera: Camera;
  /** Where every panel is, the free scene rectangle and the scene of interest (the test hook reads it). Not in shipped builds (M25). */
  layoutInfo?(): LayoutInfo;
  /** Frame the scene of interest in the free scene rectangle again (Fit view). */
  fitView(): void;
  /** Redraw on the next frame (e.g. after moving the camera programmatically). */
  requestRender(): void;
  /** Draw now if something changed since the last frame (the test hook reads the last frame drawn). */
  flushRender(): void;
  /** Test hook (M14d): frame times, cache rebuilds and state. */
  frameStats?(): FrameStatsInfo;
  resetFrameStats?(): void;
  setSceneryCache?(on: boolean): void;
  dispose(): void;
}

export interface LayoutInfo {
  viewport: { width: number; height: number };
  freeRect: ScreenRect;
  regions: { id: string; rect: ScreenRect; open: boolean }[];
  /** The scene of interest, in screen pixels. */
  sceneBox: ScreenRect;
  /** The level's build area on screen at the last framing (M14e2, AC-M14-39), and the sun's centre placed then. */
  framedBuildArea: ScreenRect | null;
  sunPlacedAt: { x: number; y: number } | null;
  /** True until you pan or zoom: the camera then re-frames when the free space changes. */
  autoFrame: boolean;
}

export interface AppOptions {
  /** Container for the toolbar and HUD; omitted in tests that only need the canvas. */
  ui?: HTMLElement | null;
  level?: LevelSpec;
  /** Start on the main menu with saved progress (the real app). Off for tests that drive a bare game. */
  gameLoop?: boolean;
}

/** localStorage, or null where it can't be read (private modes, blocked storage, file:// in some browsers). */
function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function startApp(canvas: HTMLCanvasElement, opts: AppOptions = {}): App {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser.');

  const storage = opts.gameLoop ? safeStorage() : null;
  const progress = opts.gameLoop ? new Progress(storage, ALL_LEVELS.map((l) => l.id)) : undefined;
  progress?.probe();
  const game = new Game(opts.level, progress, storage ?? undefined);
  game.keeper = {
    save: () => camera.snapshot(),
    restore: (saved) => {
      const c = saved as ReturnType<Camera['snapshot']>;
      camera.setView({ center: c.center, zoom: c.zoom });
    },
  };
  game.reducedMotion = () => sceneryEnv().reducedMotion;
  const camera = new Camera({ minZoom: 5, maxZoom: 400 });
  let dirty = true;
  let needsFit = true;
  // The ring pop on each member you place (M14b, AC-M14-12): none while the clock is fixed or motion is reduced.
  const snaps: SnapPlacement[] = [];
  game.onPlaced = (ends) => {
    const env = sceneryEnv();
    if (sceneryClockIsFixed() || env.reducedMotion) return;
    for (let i = snaps.length - 1; i >= 0; i--) if (env.clock - snaps[i].clock > 1) snaps.splice(i, 1);
    for (const e of ends) snaps.push({ source: e.id, at: e.at, clock: env.clock });
    dirty = true;
  };
  let frame = 0;

  let sunStale = false;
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
    if (resized) {
      camera.setViewport(rect.width, rect.height);
      sunStale = true;
    }
    return resized;
  };

  // Framing (AC-M13-02): the scene of interest in the free scene rectangle, re-framed when the free space changes
  // unless you have moved the camera since the last framing.
  let autoFrame = true;
  type View = { x: number; y: number; zoom: number };
  let framed: View | null = null;
  let lastFree: ScreenRect | null = null;
  // The bottom edge of a level's card (M23), or 0.
  let lastCover = 0;
  const cover = () => layoutCtl?.current().cover ?? 0;
  const sceneBounds = () => sceneOfInterest(
    game.screen === 'destroy' ? game.vehicleLevel
      : game.vehicleChoice === 'train' ? game.level
      : game.canChooseVehicle && game.vehicleChoice === 'truck-convoy' ? { ...game.level, vehicles: ['truck'] }
      : game.vehicleLevel);
  const freeRect = (): ScreenRect => game.screen === 'destroy' && screens ? screens.destroyFree() : layoutCtl?.current().freeRect ?? { x: 0, y: 0, width: camera.viewport.width, height: camera.viewport.height };
  const sameRect = (a: ScreenRect, b: ScreenRect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
  // The camera and free rectangle from before the free rectangle last changed, and the camera after we adjusted it.
  let shifted: { free: ScreenRect; before: { x: number; y: number; zoom: number }; after: { x: number; y: number; zoom: number } } | null = null;
  const centreOf = (r: ScreenRect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
  // The sun is placed when the camera frames and when the viewport is resized, and stays fixed on the screen otherwise (AC-M14-39).
  let framedBuildArea: ScreenRect | null = null;
  let sunAt: { x: number; y: number } | null = null;
  const placeSunNow = () => {
    const b = game.level.buildArea;
    const a = camera.worldToScreen({ x: b.minX, y: b.maxY });
    const c = camera.worldToScreen({ x: b.maxX, y: b.minY });
    framedBuildArea = { x: a.x, y: a.y, width: c.x - a.x, height: c.y - a.y };
    sunAt = placeSun(MOODS[moodOf(game.level).id], freeRect(), framedBuildArea)?.at ?? null;
  };
  const frameNow = () => {
    // The goal flag's cloth gets its room right of the pole (AC-M14-38).
    const goal = game.level.goal;
    frameScene(camera, sceneBounds(), freeRect(), goal ? { clearRightOfX: goal.x, clearPx: FLAG_CLEAR_PX, clearM: FLAG_CLOTH_M, gapPx: FLAG_GAP_PX } : {});
    // A level's card that would cover the build area: the view moves down by what it needs (AC-M23-04).
    const under = cover() && cover() + 8 - camera.worldToScreen({ x: 0, y: game.level.buildArea.maxY }).y;
    if (under > 0) camera.setView({ center: { x: camera.center.x, y: camera.center.y + under / camera.zoom } });
    placeSunNow();
    autoFrame = true;
    framed = { x: camera.center.x, y: camera.center.y, zoom: camera.zoom };
    lastFree = freeRect();
  };
  const updatePanels = () => {
    toolbar?.update();
    hintPanel?.update();
    fixPanel?.update();
    compareView?.update();
    panel?.update();
    introPanel?.update();
    demoPanel?.update();
    helpPanel?.update();
    screens?.update();
    bridgeCard?.update();
    replayBar?.update();
    guidePanel?.update(); // last: it outlines controls the others have just drawn
  };
  // Help me fix it's strip covers nothing that matters (M23, AC-M23-41): the view moves up if it has to, and goes back on Close.
  let lift: { view: View; framed: View | null; points: [Vec2, number][]; top?: number } | null = null;
  const viewNow = (): View => ({ x: camera.center.x, y: camera.center.y, zoom: camera.zoom });
  const moveTo = ({ x, y, zoom }: View) => camera.setView({ center: { x, y }, zoom });
  /** What the strip mustn't cover: world points, each with the room it needs below it (px). */
  const mustShow = () => {
    const sim = game.resultScene!.player?.sim ?? game.test!.sim;
    const out: [Vec2, number][] = drawnVehicles(game, camera, 'test').flatMap((v) => v.box.map((q): [Vec2, number] => [camera.screenToWorld(q), 4]));
    const { memberId, anchorId } = game.result!.failure ?? {};
    for (const id of [...(game.fix!.marks?.ids ?? []), memberId, anchorId]) {
      const m = game.editor.design.members.find((q) => q.id === id);
      // A piece's ends; a support reaches down to its footing and its "32 kN".
      for (const end of m ? [m.a, m.b] : id ? [id] : []) {
        const p = sim.nodes.includes(end) ? sim.position(end) : game.editor.positions().get(end);
        if (p) out.push([p, m ? 18 : 3 * anchorSizePx(camera.zoom) + 20]);
      }
    }
    return out;
  };
  const keepClearOfStrip = () => {
    const strip = game.fixStep && opts.ui?.querySelector('.fix-panel');
    if (!strip) {
      if (lift) {
        if (game.result) moveTo(lift.view);
        framed = lift.framed;
        lift = null;
        dirty = true;
      }
      return;
    }
    const top = strip.getBoundingClientRect().top - 8;
    lift ??= { view: viewNow(), framed, points: mustShow() };
    if (top === lift.top) return;
    lift.top = top;
    moveTo(lift.view);
    const over = Math.max(0, ...lift.points.map(([p, below]) => camera.worldToScreen(p).y + below - top));
    moveTo({ ...viewNow(), y: camera.center.y - over / camera.zoom });
    framed = viewNow();
    dirty = true;
  };
  // Force Analysis's strip covers no piece, joint, support or vehicle when it opens (M23, AC-M23-64): the view moves up if it has to.
  let forcesTop = 0;
  const keepClearOfForces = () => {
    const free = freeRect();
    const top = layoutCtl && game.analysis.open && !game.compareOpen && game.screen === 'build' && !game.test ? free.y + free.height : 0;
    if (top === forcesTop) return;
    forcesTop = top;
    if (!top) return;
    const { editor } = game;
    let bottom = top;
    for (const [id, p] of editor.positions()) {
      const below = editor.isAnchor(id) ? 3 * anchorSizePx(camera.zoom) : 18;
      bottom = Math.max(bottom, camera.worldToScreen(p).y + below);
    }
    for (const { box } of drawnVehicles(game, camera, 'fa')) {
      for (const p of box) bottom = Math.max(bottom, p.y + 4);
    }
    const over = bottom - top;
    liftView(over);
  };
  let tipOpen = false;
  const keepClearOfTip = () => {
    const tip = game.fixNote && opts.ui?.querySelector('[data-testid="fix-note"]:not([hidden])');
    if (!!tip === tipOpen) return;
    tipOpen = !!tip;
    if (!tip) return;
    const { level } = game;
    const y = (p: Vec2) => camera.worldToScreen(p).y;
    const top = tip.getBoundingClientRect().top - 4;
    const over =
      Math.max(
        y({ x: 0, y: level.buildArea.minY }),
        ...level.anchors.map((a) => y(a) + 1.5 * anchorSizePx(camera.zoom)),
        ...(level.pierSlots ?? []).map((s) => {
          const b = tagBoxOf(level, s, camera);
          return b ? b.y + b.h : 0;
        }),
      ) - top;
    const room = y({ x: 0, y: level.buildArea.maxY }) - opts.ui!.querySelector('.top-bar')!.getBoundingClientRect().bottom;
    liftView(Math.min(over, room));
  };
  const liftView = (by: number) => {
    if (!(by > 0)) return;
    moveTo({ ...viewNow(), y: camera.center.y - by / camera.zoom });
    if (autoFrame) framed = viewNow();
    if (shifted) shifted.after = viewNow();
    dirty = true;
  };
  // Destroy it (S4): the bridge between its strip and its dock. Leaving it, or its Edit, frames the scene again.
  let roomFree: ScreenRect | null = null;
  const frameRoom = () => {
    syncSize();
    updatePanels();
    layoutCtl?.update();
    const free = freeRect();
    if (!needsFit && !sunStale && roomFree && sameRect(roomFree, free)) return;
    needsFit = sunStale = false;
    roomFree = { ...free };
    frameNow();
    dirty = true;
  };
  const refresh = () => {
    if (game.screen === 'destroy') return frameRoom();
    if (roomFree) needsFit = true;
    roomFree = null;
    settleView();
    keepClearOfForces();
    keepClearOfTip();
  };
  const settleView = () => {
    syncSize();
    updatePanels();
    layoutCtl?.update();
    keepClearOfStrip();
    // A resized viewport places the sun again (before any re-framing, which places it too).
    if (sunStale) {
      sunStale = false;
      if (!needsFit) placeSunNow();
    }
    if (autoFrame && framed && (camera.center.x !== framed.x || camera.center.y !== framed.y || camera.zoom !== framed.zoom)) autoFrame = false;
    const free = freeRect();
    const covered = cover() > lastCover; // a card has just come up
    lastCover = cover();
    if (game.frameRequest && !needsFit) {
      // See it: zoom on what it marks, in the free rectangle as the panels have left it (AC-M13-17). The camera is then
      // the player's own: opening panels moves it by the usual rule and doesn't frame the scene again.
      frameBox(camera, game.frameRequest, free);
      game.frameRequest = null;
      autoFrame = false;
      framed = null;
      shifted = null;
      lastFree = free;
      dirty = true;
      return;
    }
    if (needsFit) {
      if (camera.viewport.width > 1 && camera.viewport.height > 1) {
        frameNow();
        needsFit = false;
      }
    } else if (game.test) {
      // Test mode, the result panel and the replay leave the camera where it is, whatever the panels do to the free
      // rectangle (AC-M13-13); `lastFree` stays as it was in Build, so closing them goes back as before.
    } else if (lastFree && (!sameRect(lastFree, free) || (covered && autoFrame))) {
      if (autoFrame) {
        shifted = null;
        frameNow();
      } else {
        // Keep the world point at the old centre. If the free rectangle then returns to the size it had (a panel opened and
        // closed), put the camera back exactly, so that the round trip doesn't leave rounding error behind.
        const same = (v: { x: number; y: number; zoom: number }) => camera.center.x === v.x && camera.center.y === v.y && camera.zoom === v.zoom;
        if (shifted && same(shifted.after) && sameRect(free, shifted.free)) {
          camera.setView({ center: { x: shifted.before.x, y: shifted.before.y }, zoom: shifted.before.zoom });
          shifted = null;
        } else {
          const before = shifted && same(shifted.after) ? shifted.before : { x: camera.center.x, y: camera.center.y, zoom: camera.zoom };
          const origin = shifted && same(shifted.after) ? shifted.free : lastFree;
          camera.keepWorldPointAt(camera.screenToWorld(centreOf(lastFree)), centreOf(free));
          shifted = { free: origin, before, after: { x: camera.center.x, y: camera.center.y, zoom: camera.zoom } };
        }
        lastFree = free;
      }
    }
  };
  /** The same, then what sits on the scene goes where the camera has put it. */
  const refreshAll = () => {
    refresh();
    introPanel?.place(freeRect());
  };
  // AC-M13-13: the camera doesn't move for the result scene, except up by the least amount that brings the failed
  // member's ends (or the anchor) inside the free rectangle, out from under the bottom band.
  const keepFailureInView = () => {
    const scene = game.resultScene;
    const player = scene?.player;
    const h = scene?.highlight;
    if (!scene || !player || !h) return;
    refresh();
    const free = freeRect();
    const bottom = free.y + free.height - 24;
    let over = 0;
    for (const id of h.joints) {
      const p = camera.worldToScreen(player.sim.position(id));
      over = Math.max(over, p.y - bottom);
    }
    if (over <= 0) return;
    const c = camera.center;
    camera.setView({ center: { x: c.x, y: c.y - over / camera.zoom } });
    // Still the framed view as far as the free rectangle is concerned: closing the panel frames it afresh.
    framed = { x: camera.center.x, y: camera.center.y, zoom: camera.zoom };
  };
  const onFitView = () => {
    refresh();
    frameNow();
    dirty = true;
  };
  opts.ui?.addEventListener('fit-view', onFitView);

  const cameraInput = new CameraInput(canvas, window, camera, () => (dirty = true), () => game.screen === 'build');
  const builderInput = new BuilderInput(canvas, window, game, camera, () => (dirty = true));
  if (opts.ui) applyChrome(opts.ui);
  const toolbar: Toolbar | null = opts.ui ? mountToolbar(opts.ui, game, camera) : null;
  const panel: AnalysisPanel | null = opts.ui ? mountAnalysisPanel(opts.ui, game, camera) : null;
  const guidePanel: GuidePanel | null = opts.ui ? mountGuidePanel(opts.ui, game) : null;
  const introPanel: IntroPanel | null = opts.ui ? mountIntroPanel(opts.ui, game, camera) : null;
  const demoPanel: DemoPanel | null = opts.ui && opts.gameLoop ? mountDemoPanel(opts.ui, game) : null;
  const helpPanel: HelpPanel | null = opts.ui && opts.gameLoop ? mountHelpPanel(opts.ui, game) : null;
  // Mounted after the analysis bar, so the hint panel sits below it and never pushes it down over the scene.
  const hintPanel: HintPanel | null = opts.ui ? mountHintPanel(opts.ui, game) : null;
  const clearDialog: ClearDialog | null = opts.ui ? mountClearDialog(opts.ui, game) : null;
  const fixPanel: FixPanel | null = opts.ui ? mountFixPanel(opts.ui, game) : null;
  const compareView: CompareView | null = opts.ui ? mountCompareView(opts.ui, game, canvas, () => (dirty = true)) : null;
  const layoutCtl: LayoutController | null = opts.ui ? mountLayout(opts.ui, game, refreshAll) : null;
  // Browser history: each screen is a history entry, so Back goes back a screen (AC-M6-06). The replay is an entry
  // of its own over the result panel, so Back from the replay goes back to the panel (AC-M7-07).
  let restoring = false;
  let ignorePop = false;
  type HistoryState = { screen?: Screen; place?: Place; replay?: boolean };
  const historyState = (): HistoryState => ({ screen: game.screen, place: game.place });
  /** Leave the replay by its own controls (or Esc): drop its history entry too, so Back isn't spent on it. */
  const leaveReplay = (to: 'result' | 'build') => {
    if (!game.replay) return;
    game.closeReplay();
    if (opts.gameLoop && (history.state as HistoryState | null)?.replay) {
      ignorePop = true;
      history.back();
    }
    if (to === 'build') game.leaveResult('back');
  };
  const screens: Screens | null = opts.ui && opts.gameLoop ? mountScreens(opts.ui, game, camera, () => leaveReplay('result')) : null;
  const bridgeCard: BridgeCardView | null = opts.ui && opts.gameLoop ? mountBridgeCard(opts.ui, game) : null;
  const replayBar: ReplayBar | null = opts.ui ? mountReplayBar(opts.ui, game, leaveReplay) : null;
  const onPop = (e: PopStateEvent) => {
    if (ignorePop) {
      ignorePop = false;
      return;
    }
    if (screens?.back(e.state)) return;
    const st = e.state as HistoryState | null;
    if (!st?.screen) return;
    if (game.replay) {
      // Back from the replay: the result panel again, as it was.
      game.closeReplay();
      if (st.screen === game.screen && JSON.stringify(st.place) === JSON.stringify(game.place)) return;
    }
    if (st.replay) return; // forward into a replay that has gone: stay where we are
    restoring = true;
    game.navigate(st.screen, st.place ?? game.place);
    restoring = false;
  };
  let replayOpen = false;
  if (opts.gameLoop) {
    game.navigate('menu');
    history.replaceState(historyState(), '');
    window.addEventListener('popstate', onPop);
  }
  let lastChoice = game.vehicleChoice;
  const offGame = game.subscribe((kind) => {
    // Keep the DOM panels in step at once (they are cheap); the canvas redraws on the next frame.
    if (kind === 'change') {
      toolbar?.update();
      hintPanel?.update();
      clearDialog?.update();
      fixPanel?.update();
      compareView?.update();
      panel?.update();
      replayBar?.update();
      if (!replayOpen && game.replay && !game.destroy && opts.gameLoop) history.pushState({ ...historyState(), replay: true }, '');
      replayOpen = !!game.replay;
    }
    if (kind === 'screen' && opts.gameLoop && !restoring && !screens?.saveHistory()) {
      const cur = history.state as { screen?: Screen; place?: Place } | null;
      if (JSON.stringify(cur) !== JSON.stringify(historyState())) history.pushState(historyState(), '');
    }
    if (kind === 'level') needsFit = true;
    if (lastChoice !== game.vehicleChoice) {
      lastChoice = game.vehicleChoice;
      // Fit the selected vehicle before Test, but preserve the player's own view.
      if (!game.test && autoFrame && framed && camera.center.x === framed.x && camera.center.y === framed.y && camera.zoom === framed.zoom) needsFit = true;
    }
    refreshAll();
    dirty = true;
  });

  const render = () => {
    refreshAll();
    draw();
  };
  /** Draws the frame without touching the panels or the framing: all that moving clouds and water need. */
  let drawnReduced: boolean | null = null;
  // The scenery cache (M14d): drawn live while the view moves, rebuilt once it has been still for 150 ms.
  const recorder = new FrameRecorder();
  let cacheOn = true;
  let cacheRule: CacheRule = INITIAL_CACHE_RULE;
  let cacheLayers: SceneryLayers | null = null;
  let cacheState: 'valid' | 'stale' | 'off' = 'stale';
  const draw = () => {
    const t0 = performance.now();
    const dpr = window.devicePixelRatio || 1;
    const env = sceneryEnv();
    drawnReduced = env.reducedMotion;
    const look: SceneryLook = game.replay ? 'replay' : game.test ? 'test' : game.analysis.open ? 'fa' : 'build';
    const scenery = sceneryOf(game.level, camera, { sunAt, look, clock: env.clock, reducedMotion: env.reducedMotion, gridSize: game.builder.gridSize, coarsePointer: env.coarsePointer });
    // With the sandbox's chosen vehicle, so the land runs on under its train too.
    const land = game.vehicleLevel;
    let cache: SceneryLayers | null = null;
    if (!cacheOn) cacheState = 'off';
    else if (game.screen !== 'build' && game.screen !== 'destroy') cacheState = 'stale'; // the menu and the level list cover the canvas: no rebuild behind them
    else {
      const vp = camera.viewport;
      const step = cacheStep(cacheRule, { level: game.level, train: land.vehicles?.[0] === 'locomotive', width: vp.width, height: vp.height, dpr, centerX: camera.center.x, centerY: camera.center.y, zoom: camera.zoom }, t0);
      cacheRule = step.rule;
      cacheState = step.state;
      if (step.rebuild) {
        cacheLayers = typeof document === 'undefined' ? null : layersOf(cacheLayers, canvas.width, canvas.height);
        if (cacheLayers) buildSceneryLayers(cacheLayers, camera, land, scenery, dpr);
        recorder.rebuild(performance.now() - t0);
      }
      if (step.state === 'valid') cache = cacheLayers;
    }
    drawScenery(ctx, camera, land, scenery, dpr, { cache, ground: groundCamera(camera, game) });
    // Everything after the grid is drawn only above the water line, so a pier stands in the river (AC-M14-20).
    drawDesign(ctx, camera, game, scenery.floor.clipY, { scenery, freeRect: freeRect(), reducedMotion: env.reducedMotion, clock: env.clock, snaps });
    canvas.classList?.toggle('erasing', game.builder.eraseIds().size > 0);
    compareView?.draw(dpr);
    recorder.frame(t0, performance.now());
  };
  // Clouds and water move on the wall clock, so the canvas redraws every frame unless motion is off or the clock is fixed.
  const offMotion = onReducedMotionChange(() => (dirty = true));
  const offBackdrop = onBackdropReady(() => { cacheRule = INITIAL_CACHE_RULE; dirty = true; });

  const onTouch = () => game.touch();
  window.addEventListener('pointerdown', onTouch, true);
  window.addEventListener('keydown', onTouch, true);
  let lastTime: number | null = null;
  const loop = (now: number = performance.now()) => {
    // Test mode: advance the simulation by the real time since the last frame.
    const elapsed = lastTime === null ? 0 : (now - lastTime) / 1000;
    lastTime = now;
    game.tick(Math.min(elapsed, 1)); // out of sight, the page draws no frames, and that time doesn't count
    // Redraw every frame while testing, so the Test bar always shows the current state.
    if (game.replay) {
      game.replay.player.advance(elapsed);
      dirty = true;
    } else if (game.test) {
      game.test.advance(elapsed);
      game.resultScene?.advance(elapsed); // Rewatch (M23)
      // The run has stopped: score it and show the result panel (AC-M6-13).
      if (game.test.ended && !game.result) game.finishTest();
      const scene = game.resultScene;
      if (scene && !scene.ready) {
        if (scene.work()) keepFailureInView();
      }
      dirty = true;
    }
    if (syncSize()) dirty = true;
    if (game.builder.hold) dirty = true; // the ring fills
    if (game.compareOpen) dirty = true; // the split screen's panes follow the sliders and the layout every frame
    if (dirty) {
      render();
      dirty = false;
    } else if ((cacheState === 'stale' && game.screen === 'build' && performance.now() - cacheRule.changedAt >= REBUILD_AFTER_MS) || (!sceneryClockIsFixed() && !sceneryEnv().reducedMotion)) {
      draw(); // clouds and water move on the wall clock (AC-M14-21); a stale cache asks for the frame that rebuilds it
    }
    frame = requestAnimationFrame(loop);
  };
  syncSize();
  loop();

  return {
    game,
    compare: compareView,
    get scene() {
      return game.scene;
    },
    camera,
    // Only the test hook calls these, so shipped builds leave them out (M25).
    ...(typeof __BRIDGE_TEST_HOOK__ === 'undefined' || __BRIDGE_TEST_HOOK__
      ? {
          layoutInfo() {
            refresh();
            const l = layoutCtl?.current();
            const vp = { width: camera.viewport.width, height: camera.viewport.height };
            return {
              viewport: l?.viewport ?? vp,
              freeRect: { ...freeRect() },
              regions: (l?.regions ?? []).map((r) => ({ id: r.id, rect: { ...r.rect }, open: r.open })),
              sceneBox: sceneScreenBox(camera, sceneBounds()),
              framedBuildArea: framedBuildArea && { ...framedBuildArea },
              sunPlacedAt: sunAt && { ...sunAt },
              autoFrame,
            };
          },
          frameStats() {
            return { ...recorder.report(), cache: { state: cacheState, width: cacheState === 'off' ? 0 : (cacheLayers?.back.width ?? 0), height: cacheState === 'off' ? 0 : (cacheLayers?.back.height ?? 0) } };
          },
          resetFrameStats() {
            recorder.reset();
          },
          setSceneryCache(on: boolean) {
            cacheOn = on;
            cacheRule = INITIAL_CACHE_RULE;
            cacheState = on ? 'stale' : 'off';
            dirty = true;
          },
        }
      : {}),
    fitView: onFitView,
    requestRender() {
      dirty = true;
    },
    flushRender() {
      // A change of the reduced-motion setting counts as a change, whether or not its event has arrived yet.
      // So does a replay: moving it only shows on the next animation frame, which may not have come yet (CI failure of AC-M14-10, 2026-12-24).
      if (!dirty && !game.replay && !game.resultScene?.player?.playing && sceneryEnv().reducedMotion === drawnReduced) return;
      render();
      dirty = false;
    },
    dispose() {
      cancelAnimationFrame(frame);
      cameraInput.dispose();
      builderInput.dispose();
      offGame();
      offMotion();
      offBackdrop();
      opts.ui?.removeEventListener('fit-view', onFitView);
      layoutCtl?.dispose();
      toolbar?.dispose();
      hintPanel?.dispose();
      clearDialog?.dispose();
      fixPanel?.dispose();
      compareView?.dispose();
      panel?.dispose();
      screens?.dispose();
      bridgeCard?.dispose();
      replayBar?.dispose();
      guidePanel?.dispose();
      introPanel?.dispose();
      demoPanel?.dispose();
      helpPanel?.dispose();
      window.removeEventListener('pointerdown', onTouch, true);
      window.removeEventListener('keydown', onTouch, true);
      window.removeEventListener('popstate', onPop);
    },
  };
}
