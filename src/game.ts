// The current level with its editor, builder state and Force Analysis view, and the
// game loop around it (M6): screens, levels and the sandbox, progress, and results.
// DOM-free; the app wires it to the canvas, input, menus and toolbar.
import type { Design } from './core/design';
import { Editor } from './core/editor';
import type { Vec2 } from './core/geometry';
import { DEFAULT_LEVEL, sceneOf, type LevelSpec, type LoadedLevel } from './core/level';
import { VEHICLES, choiceVehicles, isVehicleId, vehicleChoiceOf, type VehicleChoice } from './core/vehicles';
import type { Scene } from './core/scene';
import { LEVELS } from './levels';
import { CLEARED_MESSAGE, HINT_COUNT, LOADED_MESSAGE, type GuideKind } from './learning/hints';
import { guideParts, referenceOf } from './learning/solution';
import { failureBanner } from './scoring/banner';
import { evaluateLevel } from './scoring/objectives';
import { starStates, type StarState } from './scoring/stars';
import { MAX_HINTS, Progress } from './storage/progress';
import { AnalysisView } from './ui/analysis-view';
import { Builder } from './ui/builder';
import { ReplayView } from './ui/replay-view';
import { TestSession } from './ui/test-session';

export type Screen = 'menu' | 'levels' | 'build';

/** What is open in Build: a bundled level, the sandbox, or a level loaded some other way (tests, later the editor). */
export type Place = { kind: 'level'; index: number } | { kind: 'sandbox' } | { kind: 'custom' };

export const SANDBOX_ID = 'sandbox';

/** The result panel's content (AC-M6-13). */
export interface ResultInfo {
  passed: boolean;
  stars: 0 | 1 | 2 | 3;
  cost: number;
  overBudgetBy: number | null;
  outcome: 'win' | 'lose';
  reason: string;
  vehicle: string;
  banner: string | null;
  failure: null | { memberId: string | null; anchorId: string | null; material: string | null; mode: string; utilisation: number; vehicleXRatio: number | null };
  /** Thresholds to show, for levels that have them (not the sandbox). */
  thresholds: { two: number; three: number } | null;
  /** A next level exists and is now unlocked. */
  canGoNext: boolean;
  /** The pass was assisted: the visit saw the solution, or the design came from it (AC-M8-23). */
  assisted: boolean;
  /** Hints revealed on the level when the run was scored. */
  hintsUsed: number;
}

/** The three levels of the visit's guide (AC-M8-01). */
export type GuideState = 'off' | GuideKind;

/** Saves and restores state the Game doesn't own (the camera) around a test. */
export interface TestStateKeeper {
  save(): unknown;
  restore(saved: unknown): void;
}

export class Game {
  level: LevelSpec;
  editor: Editor;
  builder: Builder;
  /** Survives level changes, keeping its open state and load case. */
  readonly analysis: AnalysisView;
  /** The Test run, or null while building. */
  test: TestSession | null = null;
  /** The replay of the stopped run, while it's open over the result panel (M7). */
  replay: ReplayView | null = null;
  /** The vehicle picked in the sandbox (used only when the level allows a choice). */
  vehicleChoice: VehicleChoice = 'car';
  /** Speed a test starts at: 1, or SLOW_MOTION (AC-M5-24). */
  startSpeed = 1;
  /** Which screen is showing. Build covers Test mode and the result panel. */
  screen: Screen = 'build';
  place: Place = { kind: 'custom' };
  /** Saved stars, unlocks and designs (M6). Without storage nothing is saved, but the session still plays. */
  progress: Progress;
  /** The result panel's content once a run has stopped; null otherwise. */
  result: ResultInfo | null = null;
  /** Restores the camera after a test (set by the app). */
  keeper: TestStateKeeper | null = null;
  private beforeTest: { analysisOpen: boolean; kept: unknown } | null = null;

  // ---- the visit's help state (M8, AC-M8-23). None of it is saved. ----
  /** True from accepting the confirmation until the visit ends. */
  visitAssisted = false;
  /** Which guide is on. */
  guide: GuideState = 'off';
  /** The confirmation that is open, if any. */
  confirm: GuideKind | null = null;
  /** The hint panel is collapsed to its one row. */
  hintsCollapsed = false;
  /** Hint 3 and hint 4 are expanded on this visit (they start collapsed on a new visit). */
  expanded: { partial: boolean; full: boolean } = { partial: false, full: false };
  /** The Clear confirmation is open (AC-M8-24). Not part of the visit's help state, but it ends with it. */
  clearConfirm = false;
  /** What accepting the confirmation does: reveal the next hint, or just turn a guide on. */
  private pendingConfirm: { kind: GuideKind; reveal: boolean } | null = null;
  /** Hints revealed on a custom level: in memory only. */
  private customHints = 0;
  private readonly listeners = new Set<(kind: 'change' | 'level' | 'screen') => void>();
  private unsubscribe: (() => void)[] = [];

  constructor(level: LevelSpec = DEFAULT_LEVEL, progress: Progress = new Progress(null, LEVELS.map((l) => l.id))) {
    this.progress = progress;
    this.level = level;
    this.editor = new Editor(level);
    this.builder = new Builder(this.editor);
    this.analysis = new AnalysisView(this);
    this.analysis.subscribe(() => this.emit('change'));
    this.vehicleChoice = defaultChoice(level);
    this.wire();
  }

  /** True when the player picks the vehicle (the sandbox). */
  get canChooseVehicle(): boolean {
    return this.level.vehicleChoice === true;
  }

  /** The level as Test mode and Force Analysis see it: with the chosen vehicles where the level allows a choice. */
  get vehicleLevel(): LevelSpec {
    return this.canChooseVehicle ? { ...this.level, vehicles: choiceVehicles(this.vehicleChoice) } : this.level;
  }

  setVehicleChoice(choice: VehicleChoice): void {
    if (this.test || !this.canChooseVehicle || choice === this.vehicleChoice) return;
    this.vehicleChoice = choice;
    this.analysis.invalidate();
    this.emit('change');
  }

  setStartSpeed(speed: number): void {
    this.startSpeed = speed;
    this.emit('change');
  }

  get scene(): Scene {
    return sceneOf(this.level);
  }

  /** Replace the level; clears the design, history and builder state. */
  loadLevel(level: LevelSpec): void {
    this.test = null;
    this.replay = null;
    this.result = null;
    this.customHints = 0;
    this.resetVisit();
    for (const off of this.unsubscribe) off();
    this.level = level;
    this.vehicleChoice = defaultChoice(level);
    this.editor = new Editor(level);
    this.builder = new Builder(this.editor);
    this.wire();
    this.analysis.invalidate();
    this.emit('level');
  }

  /** Start Test mode on the current design (the design itself is never changed). */
  startTest(): void {
    if (this.test || this.screen !== 'build') return;
    this.beforeTest = { analysisOpen: this.analysis.open, kept: this.keeper?.save() };
    this.confirm = null;
    this.pendingConfirm = null;
    this.clearConfirm = false;
    this.builder.cancel();
    this.analysis.setOpen(false);
    this.result = null;
    this.test = new TestSession(this.vehicleLevel, this.editor.design, this.startSpeed);
    this.emit('change');
  }

  /** Back to Build mode, with the design, camera and Force Analysis exactly as they were before the test. */
  resetTest(): void {
    if (!this.test) return;
    this.test = null;
    this.replay = null;
    this.result = null;
    const before = this.beforeTest;
    this.beforeTest = null;
    if (before) {
      this.analysis.setOpen(before.analysisOpen);
      if (before.kept !== undefined) this.keeper?.restore(before.kept);
    }
    this.emit('change');
  }

  /** The run has stopped: score it, save progress, and show the result panel (AC-M6-13). */
  finishTest(): void {
    const t = this.test;
    if (!t || this.result || !t.sim.outcome) return;
    const sim = t.sim;
    const r = sim.result();
    const design = this.editor.design;
    const cost = this.editor.cost();
    const level = this.vehicleLevel;
    const names = (id: string) => (isVehicleId(id) ? VEHICLES[id].name.toLowerCase() : id);
    const vehicles = sim.vehicles;
    const sandbox = this.place.kind === 'sandbox';
    const hintsUsed = sandbox ? 0 : this.hintsRevealed();
    const assisted = !sandbox && (this.visitAssisted || design.origin === 'solution');
    const evaluation = sandbox ? null : evaluateLevel({ level, design, result: r, cost, hintsUsed, assisted });
    const passed = evaluation ? evaluation.passed : r.outcome === 'win';
    const stars = evaluation?.stars ?? 0;
    if (this.place.kind === 'level' && evaluation) this.progress.recordResult(this.level.id, { stars, cost, design, assisted });
    const next = this.place.kind === 'level' ? this.place.index + 1 : -1;
    const f = r.failure;
    this.result = {
      passed,
      stars,
      cost,
      overBudgetBy: evaluation?.overBudgetBy ?? null,
      outcome: r.outcome ?? 'lose',
      reason: r.reason ?? 'timeout',
      vehicle: names(vehicles[0]?.id ?? 'car'),
      banner: failureBanner(r, vehicles, names),
      failure: f ? { memberId: f.memberId, anchorId: f.anchorId, material: f.material, mode: f.mode, utilisation: f.utilisation, vehicleXRatio: f.vehicleXRatio } : null,
      thresholds: sandbox || !this.level.stars ? null : { ...this.level.stars },
      canGoNext: passed && next > 0 && next < LEVELS.length && this.progress.unlocked(LEVELS[next].id),
      assisted,
      hintsUsed,
    };
    this.emit('change');
  }

  /** Open the replay over the stopped run (AC-M7-09). The result panel comes back when it closes. */
  openReplay(): void {
    if (!this.test || !this.result || this.replay) return;
    this.replay = new ReplayView(this.test, this.test.design, this.result.banner, this.startSpeed);
    this.emit('change');
  }

  /** Back from the replay to the result panel, exactly as it was (AC-M7-07). */
  closeReplay(): void {
    if (!this.replay) return;
    this.replay = null;
    this.emit('change');
  }

  /** Leave the result panel. Every way out returns to Build first (AC-M6-13). */
  leaveResult(action: 'back' | 'next' | 'levels'): void {
    if (!this.test) return;
    const canGoNext = this.result?.canGoNext ?? false;
    this.resetTest();
    if (action === 'next' && canGoNext && this.place.kind === 'level') this.openLevel(this.place.index + 1);
    else if (action === 'levels') this.navigate('levels');
  }

  // ---- screens and places (AC-M6-06) ----

  /** Show a screen (and, for Build, a place). Every navigation goes through here. */
  navigate(screen: Screen, place: Place = this.place): void {
    if (this.test) this.resetTest();
    this.resetVisit(); // every navigation ends the visit; one that opens Build begins a new one (AC-M8-23)
    if (screen === 'build') {
      if (place.kind === 'level') {
        const level = LEVELS[place.index];
        if (!level || !this.progress.unlocked(level.id)) return;
        this.enter(place, level, this.progress.last(level.id));
      } else if (place.kind === 'sandbox') {
        this.enter(place, DEFAULT_LEVEL, this.progress.last(SANDBOX_ID));
      }
    }
    this.screen = screen;
    this.emit('screen');
    this.emit('change');
  }

  openLevel(index: number): void {
    this.navigate('build', { kind: 'level', index });
  }

  openSandbox(): void {
    this.navigate('build', { kind: 'sandbox' });
  }

  /** Open any level straight in Build, outside progress (the test hook; later the level editor). */
  openCustom(level: LevelSpec): void {
    if (this.test) this.resetTest();
    this.place = { kind: 'custom' };
    this.loadLevel(level);
    this.screen = 'build';
    this.emit('screen');
    this.emit('change');
  }

  /** One screen back: Build → level select (or menu from the sandbox), level select → menu. */
  back(): void {
    if (this.screen === 'levels') this.navigate('menu');
    else if (this.screen === 'build') this.navigate(this.place.kind === 'sandbox' ? 'menu' : 'levels');
  }

  /** The bundled levels with their progress (level select). */
  levelList(): { id: string; name: string; stars: number; ownStars: number; assistedStars: number; hintsUsed: number; unlocked: boolean; bestCost: number | null }[] {
    return LEVELS.map((l) => ({
      id: l.id,
      name: l.name ?? l.id,
      stars: this.progress.stars(l.id),
      ownStars: this.progress.ownStars(l.id),
      assistedStars: this.progress.assistedStars(l.id),
      hintsUsed: this.progress.hintsRevealed(l.id),
      unlocked: this.progress.unlocked(l.id),
      bestCost: this.progress.best(l.id)?.cost ?? null,
    }));
  }

  /** How the result panel draws its three stars (AC-M8-08): after an assisted pass, your own stars solid and the rest of the run's semi-solid. */
  resultStarStates(): StarState[] {
    const r = this.result;
    if (!r) return starStates(0, 0);
    const own = r.assisted ? (this.place.kind === 'level' ? this.progress.ownStars(this.level.id) : 0) : r.stars;
    return starStates(own, r.stars);
  }

  // ---- hints and the guide (M8) ----

  /** The level has hints: not the sandbox, and the level lists them. */
  get hintsAvailable(): boolean {
    return this.place.kind !== 'sandbox' && !!this.level.hints;
  }

  /** Hints revealed on the current level (from progress on a bundled level, from memory on a custom one). */
  hintsRevealed(): number {
    if (!this.hintsAvailable) return 0;
    return this.place.kind === 'level' ? this.progress.hintsRevealed(this.level.id) : this.customHints;
  }

  /** The hint panel is showing (expanded or collapsed): Build, not testing, and at least one hint revealed. */
  get hintPanelShown(): boolean {
    return this.screen === 'build' && !this.test && this.hintsAvailable && this.hintsRevealed() > 0;
  }

  /** The guide as drawn: off in Test mode, the result panel, the replay and Force Analysis (AC-M8-13). */
  get guideShown(): GuideState {
    if (this.screen !== 'build' || this.test || this.replay || this.analysis.open || !this.hintsAvailable) return 'off';
    return this.guide;
  }

  /** The joints the guide shows, as world points: snap points while it's drawn (AC-M8-14). */
  guideJoints(): Vec2[] {
    const kind = this.guideShown;
    if (kind === 'off') return [];
    return guideParts(this.level, kind)?.joints.map((j) => ({ x: j.x, y: j.y })) ?? [];
  }

  /** A confirmation dialog is open: the canvas and the keyboard shortcuts are left alone until it's answered. */
  get modalOpen(): boolean {
    return this.confirm !== null || this.clearConfirm;
  }

  /** There is something to clear: a member, a joint or a bought pier. */
  get hasDesign(): boolean {
    const d = this.editor.design;
    return d.members.length > 0 || d.joints.length > 0 || !!d.piers?.length;
  }

  /** The Clear button can be pressed (AC-M8-24). */
  get canClear(): boolean {
    return this.screen === 'build' && !this.test && !this.modalOpen && this.hasDesign;
  }

  /** The Clear button: cancel any placement and ask first. */
  clearDesign(): void {
    if (!this.canClear) return;
    this.builder.abort();
    this.clearConfirm = true;
    this.emit('change');
  }

  /** Clear (true) or Cancel (false). Clearing is one undo step. */
  answerClear(ok: boolean): void {
    if (!this.clearConfirm) return;
    this.clearConfirm = false;
    if (ok) {
      this.builder.selection = null;
      if (this.editor.clear().changed) this.builder.say(CLEARED_MESSAGE);
    }
    this.emit('change');
  }

  /** The Hint button: reveal the next hint. Hints 3 and 4 ask first until the visit is assisted. */
  revealHint(): void {
    if (this.test || this.screen !== 'build' || !this.hintsAvailable || this.modalOpen) return;
    const next = this.hintsRevealed() + 1;
    if (next > HINT_COUNT) return;
    if (next <= 2) {
      this.revealNext();
    } else {
      const kind: GuideKind = next === 3 ? 'partial' : 'full';
      if (!this.visitAssisted) {
        this.confirm = kind;
        this.pendingConfirm = { kind, reveal: true };
        this.emit('change');
        return;
      }
      this.revealNext();
      this.showGuide(kind);
    }
    this.hintsCollapsed = false;
    this.emit('change');
  }

  /** A hint's Show guide / Hide guide button (asks first while the visit isn't assisted). */
  toggleGuide(kind: GuideKind): void {
    if (this.test || this.screen !== 'build' || !this.hintsAvailable || this.modalOpen) return;
    if (this.guide === kind) {
      this.guide = 'off';
    } else if (!this.visitAssisted) {
      this.confirm = kind;
      this.pendingConfirm = { kind, reveal: false };
    } else {
      this.showGuide(kind);
    }
    this.emit('change');
  }

  /** Show it (true) or Cancel (false). Cancelling changes nothing. */
  answerConfirm(ok: boolean): void {
    const pending = this.pendingConfirm;
    if (!this.confirm || !pending) return;
    this.confirm = null;
    this.pendingConfirm = null;
    if (ok) {
      this.visitAssisted = true;
      if (pending.reveal) this.revealNext();
      this.showGuide(pending.kind);
      this.hintsCollapsed = false;
    }
    this.emit('change');
  }

  /** Hide hints / Show hints. */
  toggleHints(): void {
    this.hintsCollapsed = !this.hintsCollapsed;
    this.emit('change');
  }

  /** Load into editor: the reference replaces the design, as one undoable step (AC-M8-06). */
  loadSolution(): void {
    if (this.test || this.screen !== 'build' || this.guide !== 'full' || this.modalOpen) return;
    const ref = referenceOf(this.level);
    if (!ref) return;
    this.builder.cancel();
    this.builder.selection = null;
    const r = this.editor.loadSolution(ref);
    if (r.ok) this.builder.say(LOADED_MESSAGE);
  }

  private revealNext(): void {
    if (this.place.kind === 'level') this.progress.revealHint(this.level.id);
    else this.customHints = Math.min(MAX_HINTS, this.customHints + 1);
  }

  private showGuide(kind: GuideKind): void {
    this.guide = kind;
    this.expanded[kind] = true;
  }

  /** A visit begins or ends: nothing of the help state is kept (AC-M8-23). */
  private resetVisit(): void {
    this.visitAssisted = false;
    this.clearConfirm = false;
    this.guide = 'off';
    this.confirm = null;
    this.pendingConfirm = null;
    this.hintsCollapsed = false;
    this.expanded = { partial: false, full: false };
  }

  /** The key a design is saved under, or null where nothing is saved. */
  private get saveKey(): string | null {
    return this.place.kind === 'level' ? this.level.id : this.place.kind === 'sandbox' ? SANDBOX_ID : null;
  }

  private enter(place: Place, level: LevelSpec | LoadedLevel, saved: Design | null): void {
    const same = this.place.kind === place.kind && (place.kind !== 'level' || (this.place.kind === 'level' && this.place.index === place.index)) && this.level.id === level.id;
    if (same) return; // already open: keep the design, history and camera
    this.place = place;
    this.loadLevel(level);
    if (saved) {
      try {
        this.editor.restore(saved);
      } catch {
        // A saved design that no longer fits the level: start empty.
      }
    }
  }

  /** Called with 'level' after loadLevel, 'screen' after a screen change, and 'change' after any edit or UI-state change. */
  subscribe(fn: (kind: 'change' | 'level' | 'screen') => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private wire(): void {
    this.builder.guidePoints = () => this.guideJoints();
    this.unsubscribe = [
      this.editor.subscribe(() => {
        this.analysis.invalidate();
        const key = this.saveKey;
        if (key) this.progress.saveLast(key, this.editor.design);
        this.emit('change');
      }),
      this.builder.subscribe(() => this.emit('change')),
    ];
  }

  private emit(kind: 'change' | 'level' | 'screen'): void {
    for (const fn of this.listeners) fn(kind);
  }
}

function defaultChoice(level: LevelSpec): VehicleChoice {
  return vehicleChoiceOf((level.vehicles ?? []).filter(isVehicleId)) ?? 'car';
}
