import { tornadoPose } from '../render/tornado';
// Test hook (window.__bridgeTest). Only compiled into test builds and the dev
// server: main.ts installs it behind the __BRIDGE_TEST_HOOK__ build constant, so
// production builds drop this module entirely (AC-M2-14).
// The shape must satisfy tests/support/hook.ts (checked at compile time by
// tests/unit/testing/test-hook.test.ts).
import { getGroundCamera, getDrawOrder, getDrawnStructure, getDrawnVehicles, getEffects, getFixMarks, getReach, getTourMarks, markRadiusPx } from '../render/design-renderer';
import type { DrawnFixMark } from '../render/design-renderer';
import type { FixStep } from '../learning/fix';
import type { RuleId } from '../learning/diagnosis';
import type { Effect } from '../render/effects';
import type { DrawnVehicle } from '../render/vehicle-looks';
import { ERASE_DASH, type DrawnStructure, type PxBox } from '../render/structure';
import { INK } from '../render/looks';
import { waterLineOf } from '../core/moods';
import { pierTapAreas } from '../ui/pier-taps';
import { getLastScenery } from '../render/scenery-draw';
import { lineCrossings, type Crossing, type Scenery } from '../render/scenery';
import { setSceneryClock } from '../render/scenery-env';
import { frameStatsOf, type FrameStatsInfo } from '../render/frame-stats';
import { frameOf, type ReplayFrame } from '../replay/frame';
import type { DestroyRoom } from '../ui/sandbox/destroy-room';
import type { MonsterLook } from '../core/event-plan';
import { monsterPose } from '../render/monster';
import { rockPose } from '../render/rocks';
import { snowPose } from '../render/snow';
import type { DisasterRun } from '../ui/sandbox/disaster-run';
import type { ResultSceneInfo } from '../ui/result-scene';
import type { ReplayInfo } from '../ui/replay-view';
import type { Bounds, Vec2 } from '../core/geometry';
import { mirrorAxisOf, parseLevelSpec, type LevelSpec } from '../core/level';
import { loadLevel as loadLevelJson } from '../core/level-schema';
import { serializeDesign } from '../core/design';
import type { Game } from '../game';
import { sandboxPictureLog } from '../ui/sandbox/bridge-picture';
import { pictureLog } from '../ui/level-pictures';
import { startState, type StartState } from '../ui/start-state';
import type { GuideMark } from '../learning/guide';
import type { LayoutInfo } from '../app';
import { analysisArrows, type DrawnArrow } from '../render/analysis-arrows';
import { analysisLabels, type DrawnLabel } from '../render/analysis-labels';
import { anchorSymbols } from '../render/design-renderer';
import type { AnalysisInfo } from '../ui/analysis-view';
import type { ForcesInfo } from '../learning/forces';
import type { Camera, CameraState } from '../render/camera';
import type { Focus } from '../learning/diagnosis';
import type { CompareInfo } from '../ui/compare-view';
import type { LeftRoad } from '../physics/dynamic/simulation';
import { overlayShapes, type DrawnOverlay } from '../render/solution-overlay';
import { partialIds, solutionCost } from '../learning/solution';
import type { StarState } from '../scoring/stars';
import type { Tool } from '../ui/builder';
import { TestSession, type SimInfo } from '../ui/test-session';
import { ReplayView } from '../ui/replay-view';
import type { EventMoment, EventPlan } from '../core/event-plan';
import { levelRoad } from '../physics/dynamic/simulation';

export interface TestHook {
  getScene(): { terrain: { banks: { polygon: Vec2[] }[] }; grid: { spacing: number } };
  getCamera(): CameraState;
  /** M13: where every panel is, the free scene rectangle, the scene of interest on screen, and whether the camera re-frames. */
  getLayout(): LayoutInfo;
  getDrawOrder(): string[];
  /** What the last frame drew on the main canvas: members, joints, anchors, piers, flag, build area (AC-M14-02 to 07). */
  getDrawnStructure(): DrawnStructure;
  /** M19a: what the last frame drew faded because Erase would remove it, and the ring of a held joint (AC-M19-01). */
  getErase(): {
    faded: { kind: 'member' | 'joint' | 'pier'; id: string; alpha: number; outline: { colour: string; dash: number[] } | null }[];
    hold: { jointId: string; progress: number } | null;
  };
  /** M16b: the Build tool's pier tap areas at the current camera, in CSS px (AC-M16-11). */
  getPierTapAreas(): { id: string; rects: PxBox[] }[];
  /** What the last frame drew on the main canvas as vehicles, in drawing order (AC-M14-10, 11). */
  getDrawnVehicles(): DrawnVehicle[];
  /** The effects the last frame drew on the main canvas, in priority order (AC-M14-12 to 16). */
  getEffects(): Effect[];
  /** What the last frame drew on the main canvas behind the bridge, and the line crossings of the run or replay so far (AC-M14-19 to 24). */
  getScenery(): Scenery & { crossings: Crossing[] };
  /** Fix the clouds' and water's clock at `seconds`, or null to let it run (AC-M14-21). */
  setSceneryClock(seconds: number | null): void;
  /** M14d: frame times, cache rebuilds and the cache's state; never draws a frame. */
  getFrameStats(): FrameStatsInfo;
  resetFrameStats(): void;
  setSceneryCache(on: boolean): void;
  getResultScene(): ResultSceneInfo | null;
  /** M19b2: the guided First crossing's marks on the last frame, or null while neither card is showing (AC-M19-18). */
  getGuide(): { marks: (GuideMark & { screen: Vec2; radius: number })[] } | null;
  worldToScreen(p: Vec2): Vec2;
  screenToWorld(p: Vec2): Vec2;
  loadLevel(level: unknown): void;
  getLevel(): {
    id: string;
    towers?: import('../core/level').Tower[];
    shipChannel?: import('../core/level').ShipChannel;
    pierSlots: { id: string; x: number; y: number; bottomY: number; cost: number; bought: boolean }[];
    anchors: { id: string; x: number; y: number; support: 'pin' | 'roller' }[];
    buildArea: Bounds;
    budget: number;
    materials: string[];
    mirrorAxisX: number;
  };
  getDesign(): {
    joints: { id: string; x: number; y: number }[];
    members: { id: string; a: string; b: string; material: string; length: number }[];
    /** M8: 'solution' after Load into editor (until no members are left), else 'player'. */
    origin: 'player' | 'solution';
  };
  getEditor(): {
    tool: Tool;
    material: string;
    mirror: boolean;
    gridSize: number;
    placing: { from: Vec2 } | null;
    chain: Vec2 | null;
    preview: { to: Vec2; valid: boolean; reason?: string } | null;
    selection: { kind: 'member' | 'joint' | 'pier'; id: string } | null;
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
  /** The replay, or null unless it's open (M7). */
  getReplay(): ReplayInfo | null;
  /** S3: test the current design with this earthquake for `frames` frames at once, and open their replay, paused on frame 0. */
  openEventReplay(plan: EventPlan, frames: number): void;
  /** S4: Destroy it's run and what it shows; null while it's closed. */
  getDestroyState(): DestroyState | null;
  /** S4: this many frames of its live run, at once. */
  stepDestroy(frames: number): void;
  /** S3: what the ground is doing on the replay's frame, or null. */
  getReplayEvent(): EventMoment | null;
  /** S3: how far the last frame drew the ground from its place, and the road's two ends, in CSS px. */
  getDrawnGround(): { shift: Vec2; roadEnds: Vec2[] };
  getScreen(): Game['screen'];
  /** M18: every pack's levels, main first; `pack` is the pack's id and `number` the level's place within it, from 1. */
  getProgress(): { id: string; name: string; stars: number; ownStars: number; assistedStars: number; hintsUsed: number; unlocked: boolean; bestCost: number | null; pack: string; number: number }[];
  /** M18: one entry per registered pack, in registry order (`have` and `need` are null for an always-open pack). */
  getPacks(): { id: string; title: string; open: boolean; have: number | null; need: number | null; levels: string[] }[];
  getResult(): {
    passed: boolean;
    stars: number;
    cost: number;
    overBudgetBy: number | null;
    outcome: 'win' | 'lose';
    reason: string;
    vehicle: string;
    banner: string | null;
    failure: null | { memberId: string | null; anchorId: string | null; material: string | null; mode: string; utilisation: number; vehicleXRatio: number | null };
    assisted: boolean;
    hintsUsed: number;
    starStates: StarState[];
    /** M9: the first vehicle to leave the road, if any. */
    leftRoad: LeftRoad | null;
    /** M18: the title of the pack this result opened, else null. */
    packOpened: string | null;
    /** M18b1: this run's result gave the level its first star. */
    firstPass: boolean;
    /** M18b1: the level's bridge card name on a pass of a world level, else null. */
    card: string | null;
  } | null;
  /** M18b1: the bridge card; levelId and from are null while it is closed. */
  getCard(): { open: boolean; levelId: string | null; from: 'result' | 'book' | null };
  /** M18b1: the bridge book; its entries are the open book's pack's levels, in order. */
  getBook(): { open: boolean; page: number | null; levelId: string | null; entries: { levelId: string; state: 'open' | 'locked' }[] };
  /** M23: what Help me fix it shows; null while the strip is closed. */
  getFix(): { step: FixStep; rule: RuleId | null; variant: string | null; rewatch: { frame: number; to: number; playing: boolean; speed: number } | null } | null;
  /** M23: the Force Analysis strip's state and plain text. */
  getForces(): ForcesInfo | null;
  /** M23: what the last frame outlined for Where or Force Analysis, in screen pixels. */
  getFixMarks(): DrawnFixMark[];
  /** M23: the reach circle on the last frame, in screen pixels, with the build area it's kept inside; or null. */
  getReach(): ReturnType<typeof getReach>;
  /** M9: what See it marks in Build, or null. */
  getFocus(): Focus | null;
  /** M9: "Why this works" in hint 4: its text, facts and what they mark on the guide; null unless it is open. */
  getWhy(): { text: string; facts: { kind: 'tension' | 'compression' | 'utilisation' | 'reaction'; id: string; text: string; value: number }[]; highlighted: { members: string[]; anchors: string[] } } | null;
  /** M9: the split screen; null unless it is open. */
  getCompare(): CompareInfo | null;
  /** M8: the current level's hints and the visit's help state. */
  getHints(): {
    available: boolean;
    revealed: number;
    texts: string[];
    panelOpen: boolean;
    guide: 'off' | 'partial' | 'full';
    confirmOpen: boolean;
    visitAssisted: boolean;
    partialMembers: string[];
    partialSource: 'first-third' | 'override' | null;
    solutionCost: number | null;
  };
  /** M8: the see-through guide as drawn, in screen pixels; null whenever it isn't drawn. */
  getDrawnOverlay(): DrawnOverlay | null;
  getBestDesign(levelId: string): string | null;
  /** M20c1: what the opening is worked out from (src/ui/start-state.ts). */
  getStartState(): StartState;
  /** M22: open a sandbox save that's in storage, as the sandbox's screens will. */
  openSandboxSave(saveId: string): void;
  /** M20c2: the level pictures drawn since the page loaded, in order. */
  getSandboxPictures(): { drawn: string[]; ms: number[]; maxPerFrame: number };
  getLevelPictures(): { drawn: string[]; ms: number[]; maxPerFrame: number };
}

type DestroyState = Pick<DisasterRun, 'phase' | 'strength' | 'traffic' | 'frame' | 'firstBreak' | 'ending' | 'tally' | 'closest' | 'history' | 'disaster' | 'spot' | 'look'> & {
  bridge: DestroyRoom['bridge'];
  edited: boolean;
  monster: ({ look: MonsterLook } & ReturnType<typeof monsterPose>) | null;
  rocks: ReturnType<typeof rockPose>;
  snow: ReturnType<typeof snowPose>;
  tornado: ReturnType<typeof tornadoPose>;
  replaying: boolean;
  still: number | null;
  cardButtons: string[];
};

/** Level JSON in any version: current levels go through the schema; older v1 test fixtures that predate it still load. */
function levelFromJson(raw: unknown): LevelSpec {
  try {
    return loadLevelJson(raw);
  } catch (e) {
    if ((raw as { schemaVersion?: unknown } | null)?.schemaVersion === 1) return parseLevelSpec(raw);
    throw e;
  }
}

export interface HookTarget {
  game: Game;
  camera: Camera;
  requestRender(): void;
  flushRender?(): void;
  layoutInfo?(): LayoutInfo;
  frameStats?(): FrameStatsInfo;
  resetFrameStats?(): void;
  setSceneryCache?(on: boolean): void;
  /** The compare view's info, when the UI is mounted. */
  compare?: { info(): CompareInfo | null; drawnVehicles(): DrawnVehicle[] | null } | null;
}

/** The crossings of the current run, or of the replay up to the frame shown; none otherwise. Re-runs the simulation, so it's for tests only. */
function crossingsNow(app: HookTarget, s: Scenery): Crossing[] {
  const game = app.game;
  const source = game.replay ? game.replay.player.source : game.test ? game.test.replaySource : null;
  const upTo = game.replay ? game.replay.player.frame : game.test ? game.test.sim.frameIndex : 0;
  if (!source) return [];
  const sim = source.make();
  const frames: ReplayFrame[] = [frameOf(sim)];
  while (sim.frameIndex < upTo) {
    sim.step();
    frames.push(frameOf(sim));
  }
  const free = app.layoutInfo?.().freeRect ?? { x: 0, y: 0, ...app.camera.viewport };
  const viewBottomY = app.camera.screenToWorld({ x: 0, y: free.y + free.height }).y;
  return lineCrossings(frames, [...sim.nodes], s.floor, viewBottomY);
}

export function createTestHook(app: HookTarget): TestHook {
  return {
    getScene: () => ({
      terrain: { banks: app.game.scene.banks.map((b) => ({ polygon: b.polygon.map((v) => ({ ...v })) })) },
      grid: { spacing: app.game.scene.gridSpacing },
    }),
    getCamera: () => app.camera.snapshot(),
    getLayout: () => app.layoutInfo?.() ?? { viewport: app.camera.viewport, freeRect: { x: 0, y: 0, ...app.camera.viewport }, regions: [], sceneBox: { x: 0, y: 0, width: 0, height: 0 }, framedBuildArea: null, sunPlacedAt: null, autoFrame: true },
    getDrawOrder: () => getDrawOrder(),
    getDrawnStructure: () => {
      app.flushRender?.(); // the view can move (Help me fix it, M23) before the next frame draws it
      return getDrawnStructure();
    },
    getErase: () => {
      const d = getDrawnStructure();
      const dashed = { colour: INK, dash: [...ERASE_DASH] };
      return {
        faded: [
          ...d.members.filter((m) => m.erase).map((m) => ({ kind: 'member' as const, id: m.id!, alpha: m.alpha, outline: dashed })),
          ...d.joints.filter((j) => j.alpha !== undefined).map((j) => ({ kind: 'joint' as const, id: j.id, alpha: j.alpha!, outline: null })),
          ...d.piers.filter((q) => q.erase).map((q) => ({ kind: 'pier' as const, id: q.id, alpha: q.alpha, outline: { colour: q.outline.colour, dash: [6, 5] } })),
        ],
        hold: d.hold ? { jointId: d.hold.jointId, progress: d.hold.progress } : null,
      };
    },
    getPierTapAreas: () => {
      const level = app.game.level;
      const camera = app.camera;
      return pierTapAreas(level, waterLineOf(level), 1 / camera.zoom, (id) => app.game.editor.isPierBought(id)).map((a) => ({
        id: a.id,
        rects: a.rects.map((r) => {
          const tl = camera.worldToScreen({ x: r.minX, y: r.maxY });
          const br = camera.worldToScreen({ x: r.maxX, y: r.minY });
          return { x: tl.x, y: tl.y, w: br.x - tl.x, h: br.y - tl.y };
        }),
      }));
    },
    getDrawnVehicles: () => {
      app.flushRender?.();
      return structuredClone(app.compare?.drawnVehicles() ?? getDrawnVehicles());
    },
    getEffects: () => {
      app.flushRender?.();
      return getEffects();
    },
    getScenery: () => {
      app.flushRender?.(); // the last frame drawn includes a camera move that its frame hasn't drawn yet
      const s = getLastScenery();
      if (!s) throw new Error('getScenery: nothing has been drawn yet');
      return JSON.parse(JSON.stringify({ ...s, crossings: crossingsNow(app, s) })) as Scenery & { crossings: Crossing[] };
    },
    getFrameStats: () => app.frameStats?.() ?? { frames: frameStatsOf([]), intervals: frameStatsOf([]), rebuilds: { count: 0, maxMs: 0 }, cache: { state: 'off', width: 0, height: 0 } },
    resetFrameStats: () => app.resetFrameStats?.(),
    setSceneryCache: (on) => app.setSceneryCache?.(on),
    setSceneryClock: (seconds) => {
      setSceneryClock(seconds);
      app.requestRender(); // the next frame is drawn at the new clock
    },
    getResultScene: () => (app.game.result ? (app.game.resultScene?.info() ?? null) : null),
    getGuide: () => {
      app.flushRender?.();
      return app.game.tourShown ? { marks: (app.game.test ? [] : getTourMarks()).map((m) => ({ ...m, screen: app.camera.worldToScreen(m), radius: markRadiusPx(m.state) })) } : null;
    },
    worldToScreen: (p) => app.camera.worldToScreen(p),
    screenToWorld: (p) => app.camera.screenToWorld(p),

    loadLevel: (level) => app.game.openCustom(levelFromJson(level)),
    getLevel: () => {
      const l = app.game.level;
      return {
        id: l.id,
        ...(l.towers && { towers: l.towers }),
        ...(l.shipChannel && { shipChannel: l.shipChannel }),
        pierSlots: (l.pierSlots ?? []).map((p) => ({ ...p, bought: app.game.editor.isPierBought(p.id) })),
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
        origin: d.origin === 'solution' ? 'solution' : 'player',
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
    getReplay: () => app.game.replay?.info() ?? null,
    openEventReplay: (plan, frames) => {
      const { game } = app;
      game.startTest();
      const t = (game.test = new TestSession(game.vehicleLevel, game.editor.design, 1, plan));
      for (let i = 0; i < frames; i++) t.advance(t.sim.dt);
      const replay = new ReplayView(t, t.design, null, 1);
      replay.player.pause();
      replay.player.seek(0);
      game.replay = replay;
      app.requestRender();
    },
    getDestroyState: () => {
      const room = app.game.destroy;
      if (!room) return null;
      const { phase, strength, traffic, frame, firstBreak, ending, tally, closest, history, disaster, spot, look, span } = room.run;
      // The monster as it's drawn: null when it isn't.
      const visit = room.view === 'edit' ? undefined : app.game.replay?.player.current().event?.monster;
      const monster = visit ? { look: visit.look, ...monsterPose(visit.since, visit.aim, span, app.game.reducedMotion()) } : null;
      const cardButtons = [...document.querySelectorAll('[data-testid=destroy-card] button')].map((b) => b.textContent ?? '');
      return { phase, strength: phase === 'ready' ? room.chosen : strength, traffic, frame, firstBreak, ending, tally, closest, history: { frames: history.frames, firstBreak: history.firstBreak } as DisasterRun['history'], bridge: room.bridge, edited: room.edited, replaying: room.view === 'replay', still: room.clip?.still ?? null, cardButtons, disaster, spot, look, monster, rocks: rockPose(app.game), snow: snowPose(app.game), tornado: tornadoPose(app.game) };
    },
    stepDestroy: (frames) => {
      app.game.destroy?.step(frames);
      app.requestRender();
      app.flushRender?.();
    },
    getReplayEvent: () => structuredClone(app.game.replay?.player.current().event ?? null),
    getDrawnGround: () => {
      app.flushRender?.();
      const ground = getGroundCamera() ?? app.camera;
      const [still, moved] = [app.camera, ground].map((c) => c.worldToScreen({ x: 0, y: 0 }));
      const road = levelRoad(app.game.level);
      return { shift: { x: moved.x - still.x, y: moved.y - still.y }, roadEnds: road ? [road.start, road.end].map((p) => ground.worldToScreen(p)) : [] };
    },
    getScreen: () => app.game.screen,
    getProgress: () => app.game.levelList(),
    getPacks: () => app.game.packList(),
    getResult: () => {
      const r = app.game.screen === 'build' ? app.game.result : null;
      if (!r) return null;
      const { thresholds: _t, canGoNext: _n, ...rest } = r;
      void _t;
      void _n;
      return { ...structuredClone(rest), starStates: app.game.resultStarStates() };
    },
    getCard: () => {
      const v = app.game.cardView;
      const open = !!v && (v.from === 'book' || !app.game.replay);
      return { open, levelId: v?.levelId ?? null, from: v?.from ?? null };
    },
    getBook: () => {
      const entries = app.game.bookEntries().map((e) => ({ levelId: e.levelId, state: e.state }));
      const open = app.game.bookPack !== null;
      return { open, page: open ? app.game.bookPage : null, levelId: open ? (entries[app.game.bookPage]?.levelId ?? null) : null, entries };
    },
    getHints: () => {
      const g = app.game;
      const available = g.hintsAvailable;
      const revealed = g.hintsRevealed();
      return {
        available,
        revealed,
        texts: available ? g.level.hints!.text.slice(0, Math.min(revealed, 2)) : [],
        panelOpen: g.hintPanelShown && !g.hintsCollapsed,
        guide: available ? g.guide : 'off',
        confirmOpen: g.confirm !== null,
        visitAssisted: g.visitAssisted,
        partialMembers: partialIds(g.level) ?? [],
        partialSource: available ? (g.level.hints!.partial ? 'override' : 'first-third') : null,
        solutionCost: solutionCost(g.level),
      };
    },
    getDrawnOverlay: () => overlayShapes(app.game, app.camera),
    getFix: () => {
      const { fixStep: step, fix } = app.game;
      if (!step || !fix) return null;
      const scene = app.game.resultScene;
      const p = scene?.player;
      const to = scene?.rewatchTo;
      const rewatch = step === 'rewatch' && p && to != null ? { frame: p.frame, to, playing: p.playing, speed: p.speed } : null;
      return { step, rule: fix.rule, variant: fix.variant, rewatch };
    },
    getForces: () => {
      const f = app.game.analysis.forces();
      return f && { ...f, text: f.text.replace(/<\/?b>/g, '') };
    },
    getFixMarks: () => {
      app.flushRender?.();
      return getFixMarks();
    },
    getReach: () => {
      app.flushRender?.();
      return getReach();
    },
    getFocus: () => (app.game.focus ? structuredClone(app.game.focus) : null),
    getWhy: () => {
      const g = app.game;
      const w = g.whyOpen && g.whyAvailable ? g.why() : null;
      return w ? { text: g.level.why ?? '', facts: structuredClone(w.facts), highlighted: structuredClone(w.highlighted) } : null;
    },
    getCompare: () => app.compare?.info() ?? null,
    getBestDesign: (id) => {
      const b = app.game.progress.best(id);
      return b ? serializeDesign(b.design) : null;
    },
    getStartState: () => startState(app.game.progress),
    openSandboxSave: (saveId) => app.game.navigate('build', { kind: 'sandbox-save', saveId }),
    getSandboxPictures: () => ({ ...sandboxPictureLog }),
    getLevelPictures: () => ({ drawn: [...pictureLog.drawn], ms: [...pictureLog.ms], maxPerFrame: pictureLog.maxPerFrame }),
  };
}

export function installTestHook(hook: TestHook): void {
  (window as unknown as { __bridgeTest: TestHook }).__bridgeTest = hook;
}
