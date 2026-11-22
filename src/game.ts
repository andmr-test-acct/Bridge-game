// The current level with its editor, builder state and Force Analysis view, and the
// game loop around it (M6): screens, levels and the sandbox, progress, and results.
// DOM-free; the app wires it to the canvas, input, menus and toolbar.
import type { Design } from './core/design';
import { Editor } from './core/editor';
import { DEFAULT_LEVEL, sceneOf, type LevelSpec, type LoadedLevel } from './core/level';
import { VEHICLES, choiceVehicles, isVehicleId, vehicleChoiceOf, type VehicleChoice } from './core/vehicles';
import type { Scene } from './core/scene';
import { LEVELS } from './levels';
import { failureBanner } from './scoring/banner';
import { evaluateLevel } from './scoring/objectives';
import { Progress } from './storage/progress';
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
}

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
    const evaluation = sandbox ? null : evaluateLevel({ level, design, result: r, cost });
    const passed = evaluation ? evaluation.passed : r.outcome === 'win';
    const stars = evaluation?.stars ?? 0;
    if (this.place.kind === 'level' && evaluation) this.progress.recordResult(this.level.id, { stars, cost, design });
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
  leaveResult(action: 'back' | 'retry' | 'next' | 'levels'): void {
    if (!this.test) return;
    const canGoNext = this.result?.canGoNext ?? false;
    this.resetTest();
    if (action === 'retry') this.startTest();
    else if (action === 'next' && canGoNext && this.place.kind === 'level') this.openLevel(this.place.index + 1);
    else if (action === 'levels') this.navigate('levels');
  }

  // ---- screens and places (AC-M6-06) ----

  /** Show a screen (and, for Build, a place). Every navigation goes through here. */
  navigate(screen: Screen, place: Place = this.place): void {
    if (this.test) this.resetTest();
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
  levelList(): { id: string; name: string; stars: number; unlocked: boolean; bestCost: number | null }[] {
    return LEVELS.map((l) => ({ id: l.id, name: l.name ?? l.id, stars: this.progress.stars(l.id), unlocked: this.progress.unlocked(l.id), bestCost: this.progress.best(l.id)?.cost ?? null }));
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
