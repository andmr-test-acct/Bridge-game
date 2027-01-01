// The current level with its editor, builder state and Force Analysis view, and the
// game loop around it (M6): screens, levels and the sandbox, progress, and results.
// DOM-free; the app wires it to the canvas, input, menus and toolbar.
import { Discover } from './game/discover';
import { designKey, type Design } from './core/design';
import { roadLevel } from './core/ground';
import { Editor } from './core/editor';
import { frontAxleX, deckExtent, vehicleTravel } from './physics/static/vehicle-loads';
import { deckFromDesign, levelVehicle } from './physics/static/analyse';
import type { LeftRoad } from './physics/dynamic/simulation';
import type { Vec2 } from './core/geometry';
import { DEFAULT_LEVEL, designFits, sceneOf, type BridgeCard, type LevelSpec, type LoadedLevel } from './core/level';
import { choiceVehicles, defaultChoice, vehicleWord, type VehicleChoice } from './core/vehicles';
import type { Scene } from './core/scene';
import { ALL_LEVELS, PACKS, levelOpen, packOf, packOpen, packProgress } from './levels/packs';
import { CLEARED_MESSAGE, CLEAR_STRUCTURE_MESSAGE, HINT_COUNT, LOADED_MESSAGE, type GuideKind } from './learning/hints';
import { compareFigures, materialComparison, type CompareFigures, type MaterialComparison } from './learning/compare';
import type { Focus } from './learning/diagnosis';
import { fixFor, type Fix, type FixStep } from './learning/fix';
import { FIX_WORDS } from './learning/fix-words';
import { finishes, GUIDE_LEVEL, guideStep, type GuideStep, type LastResult } from './learning/guide';
import { BELOW_LEVEL, forPointer, introOf, unlockAfter, WORDS, type Intro, type DemoKind } from './learning/intros';
import { guideParts, referenceOf } from './learning/solution';
import { whyFacts, type WhyFacts } from './learning/why';
import { HelpLink } from './game/help-link';
import { failureLine } from './scoring/banner';
import { bestText } from './scoring/best';
import { BADGE_EARNED, engineerText, hasBadge } from './scoring/engineer';
import { evaluateLevel } from './scoring/objectives';
import { goalText, starStates, type StarState } from './scoring/stars';
import { SandboxStore, type SandboxStorage } from './sandbox/store';
import { WhatsNew } from './game/whats-new';
import { campaignView } from './storage/campaign-view';
import { MAX_HINTS, Progress } from './storage/progress';
import { resumeTarget, type Resume } from './ui/start-state';
import { AnalysisView } from './ui/analysis-view';
import type { Moment } from './learning/forces';
import { Builder, type Selection } from './ui/builder';
import { ReplayView } from './ui/replay-view';
import { ResultScene } from './ui/result-scene';
import { outcomeText, TestSession } from './ui/test-session';
import { formatMoney } from './ui/hud';
import { DestroyRoom } from './ui/sandbox/destroy-room';
import { BringBridge } from './game/bring-bridge';
import { siteOf } from './sandbox/sites';
import { MATERIALS } from './core/materials';
import { ToolState, offersPick } from './learning/tool-state';

export type Screen = 'menu' | 'levels' | 'sandbox' | 'discover' | 'destroy' | 'build';

/**
 * What is open in Build: a bundled level, the sandbox, one of its saves (M22), Destroy it's starter bridge (S4: a copy that's never saved),
 * or a level loaded some other way (tests, later the editor).
 */
export type Place = { kind: 'level'; index: number } | { kind: 'sandbox'; site?: string } | { kind: 'sandbox-save'; saveId: string } | { kind: 'sandbox-copy'; ready?: string } | { kind: 'discover'; id: string } | { kind: 'custom' };

/** The default sandbox or one of its saves: no scoring, no help, no Next. */
export function inSandbox(place: Place): boolean {
  return place.kind.startsWith('sandbox');
}

/** No budget, stars or help: the sandbox, and a Discover bridge (M26). */
export function unscored(place: Place): boolean {
  return inSandbox(place) || place.kind === 'discover';
}

/** Where a design is saved; null where nothing is (M22). A new kind of place doesn't compile until it's routed. */
export type SaveDestination =
  | { store: 'campaign'; levelId: string }
  | { store: 'legacy-sandbox' }
  | { store: 'sandbox'; saveId: string }
  | { store: 'discover'; id: string }
  | null;

export function destinationOf(place: Place, levelId: string): SaveDestination {
  switch (place.kind) {
    case 'level':
      return { store: 'campaign', levelId };
    case 'sandbox':
      return { store: 'legacy-sandbox' };
    case 'sandbox-save':
      return { store: 'sandbox', saveId: place.saveId };
    case 'discover':
      return { store: 'discover', id: place.id };
    case 'sandbox-copy':
    case 'custom':
      return null;
  }
}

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
  /** A next level exists, in the same pack, and is now unlocked. */
  canGoNext: boolean;
  /** The title of a pack this result opened (M18, AC-M18-03), else null. */
  packOpened: string | null;
  /** The pass was assisted: the visit saw the solution, or the design came from it (AC-M8-23). */
  assisted: boolean;
  /** Hints revealed on the level when the run was scored. */
  hintsUsed: number;
  /** The first vehicle to leave the road, if any (M9). */
  leftRoad: LeftRoad | null;
  /** This run's result gave the level its first star (M18b1, AC-M18-17); alone it decides whether the card opens by itself. */
  firstPass: boolean;
  /** The name of the level's bridge card on a pass of a world level; null on a failed run, a main level and the sandbox (M18b1). */
  card: string | null;
}

/** Where the open bridge card came from: beside the result panel, or from the bridge book (M18b1). */
export type CardSource = 'result' | 'book';

/** The card opens this long after the result panel (design check item 6). */
export const CARD_DELAY_MS = 600;

/** The message about building below the road shows for this long (AC-M23-09). */
const DISCOVERY_MS = 4000;
/** A hint is offered after this many failed tests in a row, or this long in Build; time doesn't count this long after the last touch (AC-M23-16). In seconds. */
const OFFER = { losses: 3, building: 180, still: 60 };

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
  replay: Pick<ReplayView, 'player' | 'highlight' | 'banner' | 'info'> | null = null;
  /** Destroy it, while it's open, its Edit included (S4). Its run is drawn as `test` and `replay`. */
  destroy: DestroyRoom | null = null;
  /** The vehicle picked in the sandbox (used only when the level allows a choice). */
  vehicleChoice: VehicleChoice = 'car';
  /** Speed a test starts at: 1, or SLOW_MOTION (AC-M5-24). */
  startSpeed = 1;
  /** Which screen is showing. Build covers Test mode and the result panel. */
  screen: Screen = 'build';
  place: Place = { kind: 'custom' };
  /** Saved stars, unlocks and designs (M6). Without storage nothing is saved, but the session still plays. */
  progress: Progress;
  readonly whatsNew: WhatsNew;
  /** The sandbox's saves (M22); null without storage. */
  readonly sandboxStore: SandboxStore | null;
  /** What the sandbox may read of your campaign (M22). */
  readonly campaignView: ReturnType<typeof campaignView>;
  readonly bringBridge = new BringBridge(this, () => this.emit('change'));
  /** Discover's part of the game (M26): the famous bridges. */
  readonly famous: Discover;
  /** Why a sandbox save couldn't be opened or written (M22), or ''. */
  sandboxMessage = '';
  /** Why the open save's last write failed, or ''. */
  private unsaved = '';
  /** The vehicle picked on this visit to a sandbox save: it's written with each change from then on. */
  private picked?: VehicleChoice;
  /** The result panel's content once a run has stopped; null otherwise. */
  result: ResultInfo | null = null;
  /** The line about your best cost for the result showing (AC-M20-32), or ''. */
  bestLine = '';
  /** The line about the engineer's cost, beside it (AC-M17-36), or ''. */
  engineerLine = '';
  /** The next star's target (AC-M23-58), or ''. */
  goalLine = '';
  /** What the scene shows behind the result panel (AC-M13-13). */
  resultScene: ResultScene | null = null;
  /** Restores the camera after a test (set by the app). */
  keeper: TestStateKeeper | null = null;
  beforeTest: { analysisOpen: boolean; kept: unknown } | null = null;
  /** The open bridge card (M18b1): which level's, and whether it came from the result panel or the book. */
  cardView: { levelId: string; from: CardSource } | null = null;
  /** The bridge book is open (M18b1), for this pack. */
  bookPack: string | null = null;
  /** The spread on show in the open book (M18b3, AC-M18-50): a 0-based index into the pack. */
  bookPage = 0;
  private cardTimer: ReturnType<typeof setTimeout> | null = null;

  // ---- the visit's help state (M8, AC-M8-23). None of it is saved. ----
  /** True from accepting the confirmation until the visit ends. */
  visitAssisted = false;
  /** The message about the finer grid, for this visit (M20a, AC-M20-24). */
  gridNote: '' | 'first' | 'again' = '';
  /** This level opened empty because its saved bridge couldn't be used (M21, AC-M21-02). */
  empty = false;
  /** While a saved bridge is put back: opening a level writes nothing (AC-M21-04). */
  private quiet = false;
  /** Which guide is on. */
  guide: GuideState = 'off';
  /** The confirmation that is open, if any. */
  confirm: GuideKind | null = null;
  /** The hint panel is collapsed to its one row. */
  hintsCollapsed = false;
  /** Hint 3 and hint 4 are expanded on this visit, and hint 1's and 2's "Why?" open (all shut on a new visit). */
  expanded: { partial: boolean; full: boolean; 1?: boolean; 2?: boolean } = { partial: false, full: false };
  // ---- the guided First crossing (M19b2). "tour" here, since `guide` is the solution's. ----
  /**
   * For this visit: a piece inspected in Force Analysis (set by its panel), the last test, "Show me the guide" pressed,
   * whether the result on screen is the pass that finished the guide, and whether the welcome card has been met.
   */
  tour: { seen?: boolean; last?: LastResult | null; asked?: boolean; won?: boolean; met?: boolean } = {};
  // ---- what's new (M23) ----
  /** "What's new here?" was pressed, and its card hasn't been closed. */
  private introAsked = false;
  /** What the last result unlocked. */
  private earned: Intro | null = null;
  /** The badge card's words, from the result that earned a level's badge until the card is closed. */
  private badge = '';
  /** Where you've just built below the road for the first time. */
  private found: Vec2 | null = null;
  /** Help is open. */
  helpOpen = false;
  readonly helpLink: HelpLink = new HelpLink(this);
  /** The demo asked for, from Help. */
  private demoAsked: DemoKind | null = null;
  /** A hint is offered, and shows when nothing else does. */
  private offered = false;
  /** Failed tests in a row on this visit; seconds in Build since the last test; seconds since you touched anything. */
  private losses = 0;
  private building = 0;
  private still = 0;
  /** The builder's selection as last seen. */
  private selected: string | null = null;
  private lastSelection: Selection | null = null;
  // ---- Help me fix it (M23). None of it is saved. ----
  /** The step of the strip that's open, or null while it's closed (AC-M23-41). */
  fixStep: FixStep | null = null;
  /** "The physics" is open, under Why. */
  fixPhysics = false;
  /** Show me a hint has been pressed this many times: the hint panel brings hint 2 into view. */
  hintAsked = 0;
  /** Set by the app: with Reduce Motion, Rewatch shows the moment still. */
  reducedMotion: () => boolean = () => false;
  /** What it says about the result on screen, worked out when first asked for. */
  private fixCache?: [ResultInfo, Fix];
  /** The tip that came to Build with you, until "Got it" or Test (AC-M23-48). */
  private tip: Fix['note'] = null;
  /** What Force Analysis picks out after Open Force Analysis, or null. */
  focus: Focus | null = null;
  private focusSelection: string | null = null;
  /** "Why this works" is open in hint 4. */
  whyOpen = false;
  /** The compare view is open (AC-M9-17). */
  compareOpen = false;
  private compareAnalysisWasOpen = false;
  private compareCache: { key: string; data: CompareData } | null = null;
  private whyCache: { id: string; facts: WhyFacts | null } | null = null;
  private materialCache: { key: string; value: MaterialComparison } | null = null;
  private settling = false;
  /** See it asks the app to zoom on these world points once the panels have settled (AC-M13-17). */
  frameRequest: Vec2[] | null = null;

  /** The Clear confirmation is open (AC-M8-24). Not part of the visit's help state, but it ends with it. */
  clearConfirm = false;
  /** What accepting the confirmation does: reveal the next hint, or just turn a guide on. */
  private pendingConfirm: { kind: GuideKind; reveal: boolean } | null = null;
  /** Hints revealed on a custom level: in memory only. */
  private customHints = 0;
  /** Told when a member you place is in the design (the builder is replaced with each level, so this outlives it): the ring pop plays (M14b). */
  onPlaced: ((ends: { id: string; at: { x: number; y: number } }[]) => void) | null = null;
  private readonly listeners = new Set<(kind: 'change' | 'level' | 'screen') => void>();
  private unsubscribe: (() => void)[] = [];

  constructor(level: LevelSpec = DEFAULT_LEVEL, progress: Progress = new Progress(null, ALL_LEVELS.map((l) => l.id)), storage?: SandboxStorage) {
    this.progress = progress;
    this.whatsNew = new WhatsNew(progress, storage ?? null);
    this.sandboxStore = storage ? new SandboxStore(storage, () => new Date()) : null;
    this.campaignView = campaignView(progress);
    this.famous = new Discover(this, storage, () => this.emit('change'));
    this.level = level;
    this.editor = new Editor(level);
    this.builder = new Builder(this.editor);
    this.analysis = new AnalysisView(this);
    this.analysis.subscribe(() => {
      if (!this.analysis.open) this.focus = null; // nothing is marked in plain Build (AC-M23-48)
      this.emit('change');
    });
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
    if (this.place.kind === 'sandbox-save') {
      this.picked = choice;
      this.writeSave(this.place.saveId);
    }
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
    this.resultScene = null;
    this.customHints = 0;
    this.picked = undefined;
    this.unsaved = '';
    this.resetVisit();
    for (const off of this.unsubscribe) off();
    this.level = level;
    this.vehicleChoice = defaultChoice(level);
    const { editor = new Editor(level), builder = new Builder(editor) } = this.bringBridge.editing ?? {};
    const { pointerType } = this.builder;
    this.editor = editor;
    this.builder = builder;
    this.builder.pointerType = pointerType; // the words say "tap" from the start on a level opened with a finger
    this.wire();
    this.analysis.invalidate();
    this.emit('level');
  }

  /** The level the result panel's Next button goes to, by name, or null when there's none (AC-M20-33). Not in the result (AC-M8-21). */
  get nextLevelName(): string | null {
    if (!this.result?.canGoNext || this.place.kind !== 'level') return null;
    const next = ALL_LEVELS[this.place.index + 1];
    return next.name ?? next.id;
  }

  /** Start Test mode on the current design (the design itself is never changed). */
  startTest(): void {
    if (this.test || this.screen !== 'build') return;
    if (this.destroy) return this.destroy.leaveEdit(true);
    this.closeCompare();
    this.tip = null;
    this.focus = null;
    this.demoAsked = null;
    this.beforeTest = { analysisOpen: this.analysis.open, kept: this.keeper?.save() };
    this.confirm = null;
    this.pendingConfirm = null;
    this.clearConfirm = false;
    this.builder.cancel();
    this.analysis.setOpen(false, false);
    if (this.introShown) this.dropIntro(); // you've read it, or don't want to (AC-M23-27)
    this.result = null;
    this.resultScene = null;
    this.test = new TestSession(this.vehicleLevel, this.editor.design, this.startSpeed);
    this.emit('change');
  }

  /** Back to Build mode, with the design, camera and Force Analysis exactly as they were before the test. */
  resetTest(): void {
    if (!this.test) return;
    this.test = null;
    this.replay = null;
    this.result = null;
    this.resultScene = null;
    this.cancelCardTimer();
    if (this.cardView?.from === 'result') this.cardView = null;
    if (this.tour.won) this.tour = { seen: this.tour.seen }; // the finished guide goes with its result
    this.fixStep = null;
    const before = this.beforeTest;
    this.beforeTest = null;
    if (before) {
      this.analysis.setOpen(before.analysisOpen, false);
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
    const vehicles = sim.vehicles;
    const sandbox = unscored(this.place);
    const hintsUsed = sandbox ? 0 : this.hintsRevealed();
    const assisted = !sandbox && (this.visitAssisted || design.origin === 'solution');
    const evaluation = sandbox ? null : evaluateLevel({ level, design, result: r, cost, hintsUsed, assisted });
    const passed = evaluation ? evaluation.passed : r.outcome === 'win';
    const stars = evaluation?.stars ?? 0;
    const hadBadge = this.levelList().some((l) => l.badge);
    const openBefore = PACKS.map((p) => packOpen(p, this.progress));
    const hadStar = this.progress.stars(this.level.id) >= 1;
    const toured = this.tourOn; // before the result gives the level a star
    const bestCost = () => this.progress.best(this.level.id)?.cost ?? null;
    const bestBefore = bestCost(); // before this pass is saved
    if (this.place.kind === 'level' && evaluation) {
      this.progress.recordResult(this.level.id, { stars, cost, design, assisted });
      if (passed) this.whatsNew.passed();
    }
    this.bestLine = passed && this.place.kind === 'level' ? bestText(cost, assisted, bestBefore, bestCost()) : passed && this.place.kind === 'discover' ? this.famous.stressLine() : '';
    this.engineerLine = passed && this.place.kind === 'level' ? engineerText(this.level.engineerCost, stars, assisted, bestBefore, bestCost(), cost) : '';
    this.goalLine = passed && !sandbox ? goalText(cost, stars, assisted, this.place.kind === 'level' ? this.progress.ownStars(this.level.id) : 0, this.level.stars) : '';
    this.badge = this.engineerLine !== BADGE_EARNED ? '' : hadBadge ? WORDS.badge.text : WORDS.badge.first;
    const opened = PACKS.find((p, i) => !openBefore[i] && packOpen(p, this.progress));
    const next = this.place.kind === 'level' ? this.place.index + 1 : -1;
    // Next stays inside the pack (M18, AC-M18-03): Last crossing never leads into the second pack.
    const nextLevel = next > 0 ? ALL_LEVELS[next] : undefined;
    const canGoNext = passed && !!nextLevel && packOf(nextLevel.id) === packOf(this.level.id) && levelOpen(nextLevel.id, this.progress);
    const f = r.failure;
    this.result = {
      passed,
      stars,
      cost,
      overBudgetBy: evaluation?.overBudgetBy ?? null,
      outcome: r.outcome ?? 'lose',
      reason: r.reason ?? 'timeout',
      vehicle: vehicleWord(vehicles[0]?.id ?? 'car'),
      banner: failureLine(r, vehicles, vehicleWord, { members: design.members, at: this.editor.positions(), road: roadLevel(level) }),
      failure: f ? { memberId: f.memberId, anchorId: f.anchorId, material: f.material, mode: f.mode, utilisation: f.utilisation, vehicleXRatio: f.vehicleXRatio } : null,
      thresholds: sandbox || !this.level.stars ? null : { ...this.level.stars },
      canGoNext,
      packOpened: opened?.title ?? null,
      assisted,
      hintsUsed,
      leftRoad: r.leftRoad ?? null,
      firstPass: this.place.kind === 'level' && stars >= 1 && !hadStar,
      card: passed && this.place.kind === 'level' ? (this.level.card?.name ?? null) : null,
    };
    // A material is earned with the first pass of the level before it, unless you've been there (AC-M23-05).
    const unlocks = this.result.firstPass ? unlockAfter(this.level.id, packOf(this.level.id)!.levels.map((l) => l.id)) : null;
    this.earned = unlocks && !this.progress.stars(unlocks.level) ? unlocks : null;
    this.building = 0;
    this.losses = passed ? 0 : this.losses + 1;
    // It folded, and nothing broke (AC-M23-53).
    if (!f?.memberId && !f?.anchorId && this.fix?.rule === 'mechanism') this.result.banner = `Your bridge folded. ${this.result.banner}`;
    if (passed) this.offered = false;
    if (this.losses >= OFFER.losses) this.offerHint();
    // The guide hears of the run: a pass it saw, a loss, or a bridge that held and still didn't pass (over budget).
    this.tour.last = passed && !toured ? null : { passed, held: !passed && r.outcome === 'win', fell: r.reason === 'vehicle_fell' && !r.broken.length, design };
    if (passed && toured) this.progress.guideDone = this.tour.won = true;
    // The card opens by itself on the first star only, a moment after the panel.
    if (this.result.firstPass && this.result.card) {
      const shown = this.result;
      this.cardTimer = setTimeout(() => {
        this.cardTimer = null;
        if (this.result === shown && !this.cardView && !this.badge) this.openCard(this.level.id, 'result');
      }, CARD_DELAY_MS);
    }
    this.resultScene = new ResultScene(t, t.design);
    this.emit('change');
  }

  // ---- bridge cards and the bridge book (M18b1) ----

  private cancelCardTimer(): void {
    if (this.cardTimer !== null) clearTimeout(this.cardTimer);
    this.cardTimer = null;
  }

  /** The card of a level of any pack, or null. */
  cardOfLevel(levelId: string): BridgeCard | null {
    return ALL_LEVELS.find((l) => l.id === levelId)?.card ?? null;
  }

  /** Open a level's card. From the result panel only while that result is showing; from the book only for a level with a star. */
  openCard(levelId: string, from: CardSource): void {
    if (!this.cardOfLevel(levelId)) return;
    if (from === 'result' && !(this.result?.passed && this.level.id === levelId)) return;
    if (from === 'book' && this.progress.stars(levelId) < 1) return;
    this.cardView = { levelId, from };
    this.emit('change');
  }

  closeCard(): void {
    if (!this.cardView) return;
    this.cardView = null;
    this.emit('change');
  }

  /** The bridge book of a pack (a pack other than the main one). */
  openBook(packId: string): void {
    const pack = PACKS.find((p) => p.id === packId);
    if (!pack || packId === 'main' || !packOpen(pack, this.progress)) return;
    this.bookPack = packId;
    // It opens on the newest stamped spread (the passed level with the highest index), or the first when none is passed (M18b3).
    this.bookPage = Math.max(0, pack.levels.map((l) => this.progress.stars(l.id) >= 1 && !!l.card).lastIndexOf(true));
    this.emit('change');
  }

  /** Turn the open book to spread `n` (ignored outside the pack's spreads). */
  turnBook(n: number): void {
    const total = PACKS.find((p) => p.id === this.bookPack)?.levels.length ?? 0;
    if (this.bookPack === null || !Number.isInteger(n) || n < 0 || n >= total || n === this.bookPage) return;
    this.bookPage = n;
    this.emit('change');
  }

  closeBook(): void {
    if (this.bookPack === null) return;
    this.bookPack = null;
    this.cardView = null;
    this.emit('change');
  }

  /** One entry per level of the open book's pack: open once the level has a star. */
  bookEntries(): { levelId: string; title: string; number: number; state: 'open' | 'locked'; card: BridgeCard | null }[] {
    const pack = PACKS.find((p) => p.id === this.bookPack);
    return (pack?.levels ?? []).map((l, i) => ({ levelId: l.id, title: levelOpen(l.id, this.progress) ? `Level ${i + 1} · ${l.name ?? l.id}` : `Level ${i + 1}`, number: i + 1, state: this.progress.stars(l.id) >= 1 && l.card ? 'open' : 'locked', card: l.card ?? null }));
  }

  /** How many of a pack's levels have a star, and how many it has (the level select's "Bridge book (n of m)"). */
  bookCount(packId: string): { have: number; total: number } {
    const levels = PACKS.find((p) => p.id === packId)?.levels ?? [];
    return { have: levels.filter((l) => this.progress.stars(l.id) >= 1).length, total: levels.length };
  }

  /** After a pass at the last level of a pack other than the main one, the result panel's main button is Bridge book. */
  get bookAtEnd(): boolean {
    if (!this.result?.passed || this.place.kind !== 'level') return false;
    const pack = packOf(this.level.id);
    return !!pack && pack.id !== 'main' && pack.levels[pack.levels.length - 1]?.id === this.level.id;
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

  /** Leave the result panel. Every way out returns to Build first (AC-M6-13). 'levels' opens the level select, or the Sandbox screen from the sandbox (AC-S2-09). */
  leaveResult(action: 'back' | 'next' | 'levels'): void {
    if (!this.test) return;
    this.cardView = null;
    const canGoNext = this.result?.canGoNext ?? false;
    this.resetTest();
    if (action === 'next' && canGoNext && this.place.kind === 'level') this.openLevel(this.place.index + 1);
    else if (action === 'levels') this.navigate(this.place.kind === 'discover' ? 'discover' : inSandbox(this.place) ? 'sandbox' : 'levels');
  }

  // ---- screens and places (AC-M6-06) ----

  /** Show a screen (and, for Build, a place). Every navigation goes through here. */
  navigate(screen: Screen, place: Place = this.place): void {
    if (this.bringBridge.returnTo(screen, place)) return;
    // A sandbox save is read first: one that can't be opened changes nothing but the message (M22, AC-M22-01).
    let save;
    const opens = screen === 'build' || screen === 'destroy';
    if (opens && place.kind === 'sandbox-save') {
      save = this.sandboxStore?.open(place.saveId) ?? { ok: false as const, reason: "Saved bridges can't be used here." };
      if (!save.ok) {
        this.sandboxMessage = save.reason;
        this.emit('change');
        return;
      }
    }
    const ready = opens && place.kind === 'sandbox-copy' ? this.bringBridge.ready(place.ready) : null;
    if (opens && place.kind === 'sandbox-copy' && !ready) return;
    this.destroy = null;
    if (this.test) this.resetTest();
    this.cardView = null; // a card or the book never outlives a navigation (M18b1)
    this.bookPack = null;
    this.resetVisit(); // every navigation ends the visit; one that opens Build begins a new one (AC-M8-23)
    this.builder.newVisit(); // back on Build tool and Road, no chain (AC-M13-06, AC-M13-07)
    this.analysis.setOpen(false, false); // a level always opens in the normal view (AC-M19-23)
    if (opens) {
      if (place.kind === 'level') {
        const level = ALL_LEVELS[place.index];
        if (!level || !levelOpen(level.id, this.progress)) return;
        this.enter(place, level, this.progress.last(level.id));
      } else if (place.kind === 'sandbox') {
        const { level } = siteOf(place.site);
        this.enter(place, level, this.progress.last(level.id));
      } else if (place.kind === 'discover') {
        const bridge = this.famous.find(place.id);
        if (!bridge) return;
        this.famous.aboutOpen = true;
        this.enter(place, bridge.level, this.famous.saved(bridge) ?? bridge.design);
      } else if (ready) {
        this.place = { kind: 'custom' }; // always as it was built
        this.enter(place, { ...ready.level, name: ready.name }, ready.design, ready.vehicle);
      } else if (save) {
        // The copy keeps its level's own name; the game shows the save's.
        this.enter(place, { ...save.level, name: save.name }, save.design, save.vehicle);
        this.level.name = save.name; // renamed while it was open
        this.sandboxMessage = this.unsaved;
      }
      this.progress.note = '';
    }
    // Only a pack level: not the sandbox, and not a custom one.
    if (screen === 'build' && place.kind === 'level' && this.level.gridSpacing === 0.25 && !this.bringBridge.editing) {
      const note = this.progress.seeGrid(this.level.id);
      this.gridNote = this.introHere?.walkthrough ? '' : note;
    }
    const home = this.bringBridge.returning ? 'result' : this.screen === 'menu' ? 'menu' : 'sandbox';
    this.screen = screen;
    if (screen === 'destroy') this.destroy = new DestroyRoom(this, home, ready);
    this.whatsNew.visit(screen, place);
    this.emit('screen');
    this.emit('change');
  }

  /** Destroy it's Edit, on the whole bridge, and back (S4). The bridge stays open, so nothing is read or written. */
  editDestroy(editing: boolean): void {
    if (editing) this.resetTest();
    this.builder.newVisit();
    this.analysis.setOpen(false, false);
    this.screen = editing ? 'build' : 'destroy';
    this.emit('screen');
    this.emit('change');
  }

  openLevel(index: number): void {
    this.navigate('build', { kind: 'level', index });
  }

  /** The last bridge you changed, if it can still be opened (M24). */
  get resume(): Resume | null {
    return resumeTarget(this.progress, (id) => {
      const save = this.sandboxStore?.open(id);
      return save?.ok ? save.name : null;
    });
  }

  /** A free-build site by its level ID (S14); without one, today's. */
  openSandbox(site?: string): void {
    this.navigate('build', { kind: 'sandbox', site });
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

  /** Adopt a saved copy without leaving the room or resetting its editor. */
  adoptSave(saveId: string, name: string): boolean {
    if (this.place.kind !== 'sandbox-copy') return false;
    this.place = { kind: 'sandbox-save', saveId };
    this.level.name = name;
    this.picked = this.vehicleChoice;
    this.unsaved = this.sandboxMessage = '';
    this.destroy?.clearStarter();
    this.emit('change');
    return true;
  }

  /** One screen back: Build → level select (or menu from the sandbox), level select → menu. */
  back(): void {
    if (this.destroy) {
      this.destroy.leave('menu');
      this.emit('change');
      return;
    }
    if (this.screen === 'levels' || this.screen === 'sandbox' || this.screen === 'discover') this.navigate('menu');
    else if (this.screen === 'build') this.navigate(this.place.kind === 'discover' ? 'discover' : inSandbox(this.place) ? 'menu' : 'levels');
  }

  /** Every pack's levels with their progress, main first (level select); `number` counts within the pack, from 1 (M18). */
  levelList(): { id: string; name: string; stars: number; ownStars: number; assistedStars: number; hintsUsed: number; unlocked: boolean; bestCost: number | null; badge: boolean; pack: string; number: number }[] {
    return PACKS.flatMap((p) => p.levels.map((l, n) => ({ l, pack: p.id, number: n + 1 }))).map(({ l, pack, number }) => ({
      id: l.id,
      pack,
      number,
      name: l.name ?? l.id,
      stars: this.progress.stars(l.id),
      ownStars: this.progress.ownStars(l.id),
      assistedStars: this.progress.assistedStars(l.id),
      hintsUsed: this.progress.hintsRevealed(l.id),
      unlocked: levelOpen(l.id, this.progress),
      bestCost: this.progress.best(l.id)?.cost ?? null,
      badge: hasBadge(l.engineerCost, this.progress.best(l.id)?.cost ?? null),
    }));
  }

  /** Each pack, in registry order, with whether it is open and how far off opening it is (M18; null for an always-open pack). */
  packList(): { id: string; title: string; open: boolean; have: number | null; need: number | null; levels: string[] }[] {
    return PACKS.map((p) => {
      const prog = packProgress(p, this.progress);
      return { id: p.id, title: p.title, open: packOpen(p, this.progress), have: prog?.have ?? null, need: prog?.need ?? null, levels: p.levels.map((l) => l.id) };
    });
  }

  /** How the result panel draws its three stars (AC-M8-08): after an assisted pass, your own stars solid and the rest of the run's semi-solid. */
  resultStarStates(): StarState[] {
    const r = this.result;
    if (!r) return starStates(0, 0);
    const own = r.assisted ? (this.place.kind === 'level' ? this.progress.ownStars(this.level.id) : 0) : r.stars;
    return starStates(own, r.stars);
  }

  /** What the Test bar says happened, or '' while it runs (AC-M23-53). It uses the vehicle's own state, and doesn't change once it's there. */
  get outcomeLine(): string {
    const t = this.test;
    if (!t?.sim.outcome) return '';
    const { vehicles } = t.sim;
    const v = vehicles[t.off] ?? vehicles.find((q) => !q.finished) ?? vehicles[0];
    return outcomeText(t.sim.outcome, vehicleWord(v?.id ?? 'car'), v?.state === 'hanging', !unscored(this.place) && this.editor.cost() > this.level.budget);
  }

  /** The label of the piece you're placing (AC-M23-56): by its end, or by its start after a tap. */
  get pieceLabel(): { lines: string[]; by: 'end' | 'start'; at: Vec2; ok: boolean; over: boolean } | null {
    const { placing, preview, quote, pointerType, pressing, material } = this.builder;
    if (!placing) return null;
    const { from } = placing;
    const m = MATERIALS[material];
    const length = preview ? Math.hypot(preview.to.x - from.x, preview.to.y - from.y) : 0;
    if (pointerType === 'touch' && (!pressing || !length)) return { lines: [`${m.name} · $${m.costPerMetre} a metre`, `Up to ${m.maxLength.toFixed(1)} m`], by: 'start', at: from, ok: true, over: false };
    if (!preview) return null;
    if (!preview.valid || !quote) return { lines: [preview.reason ?? 'Invalid'], by: 'end', at: preview.to, ok: false, over: false };
    const { budget } = this.level;
    const price = formatMoney(Math.round(quote.cost) - Math.round(this.editor.cost()));
    const lines = [`${length.toFixed(2)} m · ${m.name} · ${price}${quote.other ? ' for both' : ''}`];
    const over = !unscored(this.place) && quote.cost > budget;
    if (!unscored(this.place)) lines.push(over ? `${formatMoney(quote.cost - budget)} over budget` : `Leaves ${formatMoney(budget - quote.cost)}`);
    return { lines, by: 'end', at: preview.to, ok: true, over };
  }

  // ---- hints and the guide (M8) ----

  /** The level has hints: not the sandbox, and the level lists them. */
  get hintsAvailable(): boolean {
    return !unscored(this.place) && !!this.level.hints;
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

  // ---- the guided First crossing (M19b2) ----

  get tourLevel(): boolean {
    return this.place.kind === 'level' && this.level.id === GUIDE_LEVEL;
  }

  /**
   * The guide is on: until First crossing has a star, or the guide is finished or skipped, or when asked for, and beside
   * the result that finished it (AC-M19-19).
   */
  private get tourOn(): boolean {
    return this.tourLevel && !!(this.tour.won || this.tour.asked || !(this.progress.guideDone || this.progress.stars(this.level.id)));
  }

  /** Its panel is up: in Build and beside a result, not during the run or the replay. */
  get tourShown(): boolean {
    return this.screen === 'build' && !this.replay && (!this.test || !!this.result) && this.tourOn;
  }

  /** The welcome card is up: nothing built, and not yet answered on this visit (AC-M19-19). */
  get tourGreeting(): boolean {
    return this.tourShown && !this.result && !this.tour.met && !this.tour.asked && !this.hasDesign;
  }

  tourStep(): GuideStep {
    const b = this.builder;
    return guideStep(this.editor.design, this.tour.last, this.tour.seen, b.pointerType, {
      result: !!this.result,
      fix: !!this.fixStep,
      analysing: this.analysis.open,
      wood: b.tool === 'build' && b.material === 'wood',
      offBuild: b.tool !== 'build',
      from: b.placing?.from,
    });
  }

  /** "Show me how" on the welcome card. */
  startTour(): void {
    this.tour.met = true;
    this.emit('change');
  }

  /** "Show me the guide" (true), or Skip and "I'll work it out" (false). */
  askTour(asked: boolean): void {
    if (unscored(this.place)) return; // its flag is the campaign's (M22)
    this.progress.guideDone = !asked;
    this.tour.asked = asked;
    this.tour.won = false;
    this.emit('change');
  }

  // ---- what's new (M23) ----

  /** The one thing that may show now: each waits for those above it (AC-M23-17). */
  readonly tool = new ToolState(this);
  poke(): void {
    this.emit('change');
  }
  get materialPrices() {
    return this.tool.prices;
  }
  get buildLine() {
    return this.tool.line;
  }
  get canPickPiece(): boolean {
    return !!this.fixNote && offersPick(this.fixNote);
  }
  pickPiece(): void {
    if (!this.canPickPiece) return;
    this.tip = null;
    this.builder.setTool('select');
    this.builder.selection = null;
    this.tool.fixing = 'on';
    this.poke();
  }
  get mirrorIntro(): boolean {
    return this.news === 'mirror';
  }
  closeMirrorIntro(): void {
    this.tool.mirrorDue = false;
    this.poke();
  }
  /** Something else is up. */
  get quietNews(): boolean {
    return !!this.result || !!this.replay || this.compareOpen || (this.news !== null && !['support', 'offer', 'discovery'].includes(this.news));
  }
  private get news(): 'mirror' | 'help' | 'guide' | 'demo' | 'tip' | 'intro' | 'badge' | 'unlock' | 'discovery' | 'support' | 'offer' | null {
    // Help and the demo it plays are asked for, so they go over anything else in Build.
    if (this.helpOpen) return 'help';
    if (this.demoAsked) return 'demo';
    if (this.result && this.badge) return this.cardView ? null : 'badge';
    if (this.tourShown) return 'guide';
    if (this.result) return this.earned && 'unlock';
    if (this.screen !== 'build' || this.test || this.analysis.open) return null;
    const { introHere: card, progress } = this;
    const fresh = card && !progress.stars(card.level);
    if (fresh && card.demo && !progress.hasSeen('demo')) return 'demo';
    if (this.tip) return 'tip';
    if (card && (this.introAsked || (fresh && !progress.hasSeen(card.level)))) return card.walkthrough ? 'demo' : 'intro';
    if (this.tool.mirrorDue && !this.editor.mirror) return 'mirror';
    if (this.found) return 'discovery';
    if (this.supportWords) return 'support';
    return this.offered ? 'offer' : null;
  }

  /** A demo is playing (AC-M23-12 and 37). */
  get demoShown(): boolean {
    return this.news === 'demo';
  }

  /** Which one. Level 2's and the Stone arch's play by themselves; "Your first bridge" only when asked for. */
  get demoKind(): DemoKind {
    return this.demoAsked ?? this.introHere?.walkthrough ?? 'faster';
  }

  /** A demo's Play, in Help. */
  playDemo(kind: DemoKind): void {
    this.helpOpen = false;
    this.demoAsked = kind;
    this.emit('change');
  }

  /** Skip, Start building or Esc. */
  closeDemo(): void {
    // "Your first bridge" isn't Level 2's demo, which is still to be seen (AC-M23-37).
    if (this.demoKind === 'stone') this.dropIntro();
    else if (this.demoKind !== 'first') this.progress.see('demo');
    this.demoAsked = null;
    this.emit('change');
  }

  /** Open or close Help. Opening it closes a card or an offer for good. */
  setHelp(open: boolean): void {
    if (open === this.helpOpen || (open && ((this.screen !== 'build' && this.screen !== 'destroy') || (this.screen === 'build' && this.test && !this.helpLink.entry) || this.modalOpen))) return;
    if (this.introShown) this.dropIntro();
    this.offered = false;
    this.demoAsked = null;
    this.helpOpen = open;
    this.emit('change');
  }

  /** "Want a nudge?" is up (AC-M23-16). */
  get offerShown(): boolean {
    return this.news === 'offer';
  }

  /** "Not now". */
  closeOffer(): void {
    this.offered = false;
    this.emit('change');
  }

  /** Offer a hint: at most once a level, not on a level you've passed or guided through, and never once you've used one anywhere. */
  private offerHint(): void {
    const { progress } = this;
    const { id } = this.level;
    const key = `hint-offer:${id}`;
    if (this.place.kind !== 'level' || !this.hintsAvailable || this.tourOn || progress.stars(id) || progress.hasSeen(key) || progress.hasSeen('hint-offer') || ALL_LEVELS.some((l) => progress.hintsRevealed(l.id))) return;
    progress.see(key);
    this.offered = true;
    this.emit('change');
  }

  /** A press or a key, anywhere on the page. */
  touch(): void {
    this.still = 0;
  }

  /** Time the game has been in sight, from the app's frame loop. */
  tick(seconds: number): void {
    this.still += seconds;
    if (this.still > OFFER.still || this.screen !== 'build' || this.test || ['help', 'demo', 'guide', 'intro'].includes(this.news!)) return;
    this.building += seconds;
    if (this.building < OFFER.building) return;
    this.building = 0;
    this.offerHint();
  }

  /** The level has a card, so "What's new here?" is offered: a level of the game, not the sandbox or a custom one. */
  get introHere(): Intro | null {
    return this.place.kind === 'level' ? introOf(this.level.id) : null;
  }

  /** The card that's up (AC-M23-02). */
  get introShown(): Intro | null {
    return this.news === 'intro' ? this.introHere : null;
  }

  /** The card's own button: "Try it" also picks the material in Build. */
  closeIntro(): void {
    const card = this.introShown;
    if (!card) return;
    this.dropIntro();
    if (card.unlock) {
      this.builder.setTool('build');
      this.builder.setMaterial(card.unlock);
    }
    this.emit('change');
  }

  /** Closed for good. This is the only time a card is saved as seen, so opening a level saves nothing. */
  private dropIntro(): void {
    this.introAsked = false;
    this.progress.see(this.level.id);
  }

  /** "What's new here?" */
  askIntro(): void {
    if (!this.introHere) return;
    this.introAsked = true;
    this.builder.selection = null;
    this.emit('change');
  }

  /** The pieces of the scene that the card rings: not a pier once it's bought, nor a support once the card's own material hangs from one (AC-M23-28). */
  get introRings(): string[] {
    const { rings = [], unlock } = this.introShown ?? {};
    const { members } = this.editor.design;
    if (members.some((m) => m.material === unlock && (rings.includes(m.a) || rings.includes(m.b)))) return [];
    return rings.filter((id) => !this.editor.isPierBought(id));
  }

  /** The card for the badge this result earned, and its button's words: "See what's new" when it brings up what's unlocked (AC-M23-59). */
  get badgeCard(): { title: string; text: string; button: string } | null {
    return this.news === 'badge' ? { title: WORDS.badge.title, text: this.badge, button: this.earned ? WORDS.badge.next : WORDS.badge.close } : null;
  }

  /** The badge card's button. What waited for it comes now: the unlock, the guide's last card, or the real bridge's card. */
  closeBadge(): void {
    this.badge = '';
    if (this.result?.firstPass) this.openCard(this.level.id, 'result');
    this.emit('change');
  }

  /** What this result unlocked (AC-M23-05). */
  get unlock(): Intro | null {
    return this.news === 'unlock' ? this.earned : null;
  }

  /** Where the burst is, while the message about building below the road shows (AC-M23-09). */
  get discovery(): Vec2 | null {
    return this.news === 'discovery' ? this.found : null;
  }

  /** You placed a piece, from the builder's start to `end`. */
  private discover(end: Vec2): void {
    const at = [end, this.builder.placing!.from].find((p) => p.y < roadLevel(this.level) - 1e-9);
    if (!at || this.place.kind !== 'level' || packOf(this.level.id)?.id !== 'main' || this.news || this.builder.telling) return;
    if (this.progress.stars(BELOW_LEVEL) || this.progress.hasSeen('discovery')) return;
    this.progress.see('discovery');
    this.found = at;
    setTimeout(() => {
      if (this.found !== at) return;
      this.found = null;
      this.emit('change');
    }, DISCOVERY_MS);
  }

  /** The words for the support or bought pier that Select has selected; none in the sandbox. */
  private get supportWords(): { id: string; title: string; text: string } | null {
    const { tool, selection, pointerType } = this.builder;
    if (tool !== 'select' || !selection || unscored(this.place)) return null;
    const { id } = selection;
    const anchor = this.level.anchors.find((a) => a.id === id);
    if (!anchor && !this.editor.isPierBought(id)) return null;
    const { title, text } = !anchor ? WORDS.pier : anchor.type === 'soil' ? WORDS.soft : WORDS.rock;
    return { id, title, text: forPointer(text, pointerType).replace('{n}', `${anchor?.capacity}`) };
  }

  /** The card of the support you've tapped (AC-M23-08). */
  get supportCard(): { id: string; title: string; text: string } | null {
    return this.news === 'support' ? this.supportWords : null;
  }

  // ---- Help me fix it (M23) ----

  /** The last test didn't pass, so Help me fix it is offered (AC-M23-40): a fall, or a bridge that held and cost too much. */
  get canFix(): boolean {
    return !!this.test && !!this.result && !this.result.passed;
  }

  /** What it says about the result on screen, or null. */
  get fix(): Fix | null {
    const { test: t, result } = this;
    if (!t || !result || result.passed) return null;
    if (this.fixCache?.[0] !== result) {
      const vehicles = t.sim.vehicles.map((v) => ({ id: v.id, state: v.state }));
      this.fixCache = [result, fixFor({ level: this.vehicleLevel, design: t.design, result: t.sim.result(), vehicles, line: result.banner ?? '', again: this.losses > 1, hints: this.hintsAvailable, seen: this.hintsRevealed() })];
    }
    return this.fixCache[1];
  }

  /** Open the strip, or go to a step of it. From the replay too, which it closes. */
  showFix(step: FixStep = 'try'): void {
    if (!this.fix?.steps[step]) return;
    this.replay = null;
    if (step !== this.fixStep) this.fixPhysics = false;
    this.fixStep = step;
    if (step === 'rewatch') this.resultScene!.rewatch(!this.reducedMotion());
    else this.resultScene!.moment();
    this.emit('change');
  }

  /** Close and Esc: the result again, as it was. */
  closeFix(): void {
    if (!this.fixStep) return;
    this.fixStep = null;
    this.resultScene!.moment();
    this.emit('change');
  }

  /** Back to build from the strip: from the second fall on, or over budget, the tip comes too. Nothing is marked. */
  fixBack(): void {
    if (!this.fixStep) return;
    const tip = this.fix!.note;
    this.leaveResult('back');
    this.tip = tip;
    this.emit('change');
  }

  /** Back to Build to look at the forces, with Try this to read once Force Analysis is closed, on a first fall too (M32). */
  leaveWithTip(): void {
    const { title, text } = this.fix!.steps.try;
    this.leaveResult('back');
    this.tip = { title, text };
  }

  /** The step's own button. */
  fixMore(): void {
    const fix = this.fix;
    const step = this.fixStep;
    if (!fix || !step || !fix.steps[step]!.more) return;
    if (step === 'try') {
      if (fix.steps.try.more === FIX_WORDS.more.where) this.showFix('where');
      else this.showHint();
    } else if (step === 'where') this.openForces(fix);
    else {
      if (step === 'why') this.fixPhysics = !this.fixPhysics;
      else this.resultScene!.rewatch(true);
      this.emit('change');
    }
  }

  /** The card in Build, when it's its turn (AC-M23-48). */
  get fixNote(): Fix['note'] {
    return this.news === 'tip' ? this.tip : null;
  }

  /** "Got it". */
  closeFixNote(): void {
    this.tip = null;
    this.emit('change');
  }

  /** What Where outlines on the scene now, or null. */
  get fixMarks(): Focus | null {
    return this.destroy ? this.destroy.mark : this.fixStep === 'where' ? this.fix!.marks : null;
  }

  /** Show me a hint (AC-M23-54): back to Build with one more of hints 1 and 2, which counts as used. Never 3 or 4. */
  private showHint(): void {
    this.leaveResult('back');
    if (this.hintsRevealed() < 2) this.revealNext();
    this.hintsCollapsed = false;
    this.offered = false;
    this.hintAsked++;
    this.emit('change');
  }

  /** Open Force Analysis (AC-M23-45): Build, at the moment it broke, with the piece picked. */
  private openForces(fix: Fix): void {
    const target = fix.seeIt!;
    if (target.kind !== 'analysis') return;
    // The moment on Where, unless it broke before the test had a frame with any force in it.
    const failure = this.result?.failure;
    const member = failure?.memberId;
    const anchor = failure?.anchorId;
    const broke = member ?? anchor;
    const player = this.resultScene?.player;
    const frame = player?.current();
    let moment: Moment | null = null;
    if (broke && player && frame?.index && frame.pull) {
      const { pull, utilisation } = frame;
      const states = ['compression', 'slack', 'tension'] as const;
      const { members, vehicles } = player.sim;
      const lead = vehicles.find((v) => v.state !== 'finished') ?? vehicles[0];
      moment = {
        members: new Map(members.map((id, i) => [id, { utilisation: utilisation[i], state: states[pull[i] + 1] }])),
        vehicles,
        broke,
        vehicle: vehicleWord(lead?.id ?? 'car'),
      };
    }
    this.leaveWithTip();
    this.analysis.setLoadCase(target.loadCase);
    if (target.s !== null) this.analysis.setPosition(target.s);
    this.openMoment(moment, member, anchor);
    if (this.analysis.simple) return;
    this.lastSelection = this.builder.selection = target.joint ? { kind: 'joint', id: target.joint } : null;
    this.builder.say('The Select tool is on: tap a joint to see its forces.');
    const focus = target.focus;
    this.focus = focus;
    const sel = this.builder.selection;
    this.focusSelection = sel ? `${sel.kind}:${sel.id}` : null;
    const points = this.focusPoints(focus, this.builder.selection);
    if (points.length) this.frameRequest = points;
    this.emit('change');
  }

  /** Force Analysis on a recorded moment, or on the estimate with none, with what broke picked. */
  openMoment(moment: Moment | null, member?: string | null, anchor?: string | null): void {
    this.analysis.setOpen(true);
    // Not if it's already Select: that would count as your pick, and lose the tool Force Analysis is holding for you.
    if (this.builder.tool !== 'select') this.builder.setTool('select');
    this.analysis.moment = moment;
    this.analysis.pick = member ? { kind: 'member', id: member } : anchor && moment ? { kind: 'anchor', id: anchor } : null;
    if (!this.analysis.simple) return;
    // The piece is selected too, so a material changes it.
    this.lastSelection = this.builder.selection = member ? { kind: 'member', id: member } : null;
    this.emit('change');
  }

  clearFocus(): void {
    if (!this.focus) return;
    this.focus = null;
    this.emit('change');
  }

  /** What a focus marks, with the selected joint, as world points to frame the camera on (AC-M13-17). */
  private focusPoints(f: Focus | null, selection: { kind: string; id: string } | null): Vec2[] {
    const pos = this.editor.positions();
    const pts: Vec2[] = [];
    if (f) {
      if (f.from) pts.push(f.from);
      if (f.to) pts.push(f.to);
      if (f.kind === 'member') {
        for (const id of f.ids) {
          const m = this.editor.design.members.find((q) => q.id === id);
          if (m) pts.push(pos.get(m.a)!, pos.get(m.b)!);
        }
      } else {
        for (const id of f.ids) {
          const p = pos.get(id);
          if (p) pts.push(p);
        }
      }
    }
    const joint = selection?.kind === 'joint' ? pos.get(selection.id) : undefined;
    if (joint) pts.push(joint);
    return pts;
  }

  /** The facts for the level's "Why this works", or null (cached per level). */
  why(): WhyFacts | null {
    if (this.whyCache?.id !== this.level.id) this.whyCache = { id: this.level.id, facts: whyFacts(this.level) };
    return this.whyCache.facts;
  }

  /** Why this works is offered: the full guide is on, on a level with a `why`. */
  get whyAvailable(): boolean {
    return this.guide === 'full' && this.hintsAvailable && !!this.level.why && !this.test;
  }

  toggleWhy(): void {
    if (!this.whyAvailable) return;
    this.whyOpen = !this.whyOpen;
    this.emit('change');
  }

  openCompare(): void {
    if (!this.whyAvailable || this.compareOpen) return;
    this.compareAnalysisWasOpen = this.analysis.open;
    this.compareOpen = true;
    this.analysis.setOpen(true); // Force Analysis's bar drives both panes
    this.emit('change');
  }

  closeCompare(): void {
    if (!this.compareOpen) return;
    this.compareOpen = false;
    this.compareCache = null;
    this.whyOpen = false; // back on the main canvas, "Why this works" is collapsed again (decision 6)
    this.analysis.setOpen(this.compareAnalysisWasOpen);
    this.emit('change');
  }

  /** Both panes under Force Analysis's load case and slider: yours as it is now, and the solution with its piers. */
  compareData(): CompareData | null {
    const ref = referenceOf(this.level);
    if (!this.compareOpen || !ref) return null;
    const level = this.vehicleLevel;
    const design = this.editor.design;
    const loadCase = this.analysis.loadCase;
    const s = this.analysis.vehiclePosition;
    const key = JSON.stringify([designKey(design), loadCase, s, this.level.id, this.analysis.colourMode]);
    if (this.compareCache?.key === key) return this.compareCache.data;
    const deck = deckFromDesign(level, design);
    const extent = deckExtent(deck);
    const frontX = loadCase === 'vehicle' && extent && vehicleTravel(deck, levelVehicle(level)) > 0 ? frontAxleX(deck, levelVehicle(level), s) : null;
    const materials = this.materialCache?.key === designKey(design) ? this.materialCache.value : materialComparison(level, design, ref);
    this.materialCache = { key: designKey(design), value: materials };
    const mode = this.analysis.colourMode;
    const data: CompareData = { loadCase, vehiclePosition: s, mine: compareFigures(level, design, loadCase, frontX, mode), solution: compareFigures(level, ref, loadCase, frontX, mode), materials };
    this.compareCache = { key, data };
    return data;
  }

  private copyFormOpen = false;

  /** A Save a copy form is open. The panels are told, so their buttons come back when it closes (B-095). */
  get freeCopyOpen(): boolean {
    return this.copyFormOpen;
  }

  set freeCopyOpen(open: boolean) {
    this.copyFormOpen = open;
    this.emit('change');
  }

  /** A confirmation dialog is open: the canvas and the keyboard shortcuts are left alone until it's answered. */
  get modalOpen(): boolean {
    return this.freeCopyOpen || this.confirm !== null || this.clearConfirm || this.helpOpen;
  }

  /** There is something to clear: a member, a joint or a bought pier. */
  get hasDesign(): boolean {
    const d = this.editor.design;
    return d.members.length > 0 || d.joints.length > 0 || !!d.piers?.length;
  }

  /** The Clear button can be pressed (AC-M8-24). */
  get canClear(): boolean {
    return this.screen === 'build' && !this.test && !this.modalOpen && !this.compareOpen && this.hasDesign;
  }

  /** The Clear button: cancel any placement and ask first. */
  clearDesign(): void {
    if (!this.canClear) return;
    this.builder.abort();
    this.clearConfirm = true;
    this.emit('change');
  }

  /** Clear the structure and keep the road ('structure'), clear everything ('everything'), or Cancel (false). One undo step. */
  answerClear(choice: 'structure' | 'everything' | false): void {
    if (!this.clearConfirm) return;
    this.clearConfirm = false;
    if (choice) {
      this.builder.selection = null;
      const keepRoad = choice === 'structure';
      if (this.editor.clear({ keepRoad }).changed) this.builder.say(keepRoad ? CLEAR_STRUCTURE_MESSAGE : CLEARED_MESSAGE);
    }
    this.emit('change');
  }

  /** The Hint button: reveal the next hint. Hints 3 and 4 ask first until the visit is assisted. */
  revealHint(): void {
    if (this.test || this.screen !== 'build' || !this.hintsAvailable || this.modalOpen) return;
    const next = this.hintsRevealed() + 1;
    if (next > HINT_COUNT) return;
    this.offered = false;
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
  /** Show the hint panel again, expanded (the Hint button's "Show hints", AC-M14-35). */
  showHints(): void {
    this.hintsCollapsed = false;
    this.emit('change');
  }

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
    if (r.ok) {
      // The design is now yours, so the full guide would draw it twice: turn it off. Show guide brings it back (AC-M13-22).
      this.guide = 'off';
      this.whyOpen = false;
      this.builder.say(LOADED_MESSAGE);
      this.emit('change');
    }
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
    this.gridNote = '';
    this.empty = false;
    this.tour = {};
    this.introAsked = this.helpOpen = this.offered = false;
    this.demoAsked = null;
    this.losses = this.building = this.still = 0;
    this.found = null;
    this.visitAssisted = false;
    this.fixStep = null;
    this.tip = null;
    this.tool.reset();
    this.focus = null;
    this.whyOpen = false;
    if (this.compareOpen) this.closeCompare();
    this.clearConfirm = false;
    this.guide = 'off';
    this.confirm = null;
    this.pendingConfirm = null;
    this.hintsCollapsed = false;
    this.expanded = { partial: false, full: false };
  }

  private get destination(): SaveDestination {
    return destinationOf(this.place, this.level.id);
  }

  private saveDesign(dest: NonNullable<SaveDestination>): void {
    this.empty = false;
    // What Continue goes back to (M24): a change you make, but none in Destroy it. A sandbox save's is noted once it's written.
    if (!this.destroy && dest.store !== 'sandbox' && dest.store !== 'discover') this.progress.lastBridge = dest.store === 'campaign' ? { kind: 'level', id: dest.levelId } : { kind: 'free', site: this.level.id === SANDBOX_ID ? undefined : this.level.id };
    switch (dest.store) {
      case 'campaign':
        this.progress.saveLast(dest.levelId, this.editor.design);
        break;
      case 'legacy-sandbox':
        this.progress.saveLast(this.level.id, this.editor.design);
        break;
      case 'sandbox':
        this.writeSave(dest.saveId);
        break;
      case 'discover':
        this.famous.save(dest.id, this.editor.design);
        break;
      default:
        dest satisfies never;
    }
  }

  /** The open save's design and picked vehicle. A failure keeps your bridge and says why; the next write tries again. */
  private writeSave(saveId: string): void {
    const done = this.sandboxStore!.edit(saveId, this.editor.design, this.picked);
    if (done.ok && !this.destroy) this.progress.lastBridge = { kind: 'save', id: saveId };
    this.sandboxMessage = this.unsaved = done.ok ? '' : done.reason;
  }

  private enter(place: Place, level: LevelSpec | LoadedLevel, saved: Design | null, vehicle?: VehicleChoice): void {
    const at = (p: Place) => `${p.kind} ${p.kind === 'level' ? p.index : p.kind === 'sandbox-save' ? p.saveId : ''}`;
    if (at(this.place) === at(place) && this.level.id === level.id) return; // already open: keep the design, history and camera
    this.place = place;
    this.loadLevel(level);
    if (this.bringBridge.editing) return;
    if (vehicle) this.vehicleChoice = vehicle;
    // A sandbox save has passed the store's own checks; a campaign bridge is checked here (M21).
    const dest = this.destination;
    const key = dest?.store === 'campaign' ? dest.levelId : dest?.store === 'legacy-sandbox' ? level.id : null;
    this.empty = key !== null && this.progress.isLost(key);
    if (saved && (key === null || designFits(saved, level))) {
      this.quiet = true;
      this.editor.restore(saved);
      this.quiet = false;
    } else if (saved) {
      this.empty = true;
      this.progress.keep();
    }
  }

  /** Called with 'level' after loadLevel, 'screen' after a screen change, and 'change' after any edit or UI-state change. */
  subscribe(fn: (kind: 'change' | 'level' | 'screen') => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private wire(): void {
    this.builder.onPlaced = (ends) => {
      this.onPlaced?.(ends);
      if (ends.length) this.discover(ends[0].at);
    };
    this.builder.onHand = () => this.tool.placed();
    this.builder.undoing = (on) => (this.tool.undoing = on);
    this.builder.guidePoints = () => this.guideJoints();
    this.builder.piecesFirst = () => this.analysis.open && this.analysis.simple;
    this.builder.keepRoad = () => this.builder.material === 'wood' && this.tourShown;
    this.builder.chainEnds = (before) => this.tourShown && finishes(before, this.editor.design);
    this.unsubscribe = [
      this.editor.subscribe(() => {
        this.focus = null; // any edit clears what See it marked
        if (this.hasDesign) this.tour.met = true; // the welcome card is for a bridge not yet begun
        this.analysis.invalidate();
        const dest = this.quiet ? null : this.destination;
        if (dest) this.saveDesign(dest);
        this.emit('change');
      }),
      this.builder.subscribe(() => {
        const sel = this.builder.selection;
        const selected = sel ? `${sel.kind}:${sel.id}` : null;
        // Pressing a piece picks it; dragging its joint keeps it (AC-M23-68).
        if (sel !== this.lastSelection) {
          this.lastSelection = sel;
          if (this.analysis.open && sel?.kind !== 'joint') this.analysis.pick = sel?.kind === 'member' ? { kind: 'member', id: sel.id } : null;
        }
        if (this.focus && selected !== this.focusSelection) this.focus = null; // selecting something else
        if (this.builder.telling) this.found = null; // another message takes its place
        if (selected !== this.selected && this.supportWords) {
          if (this.introShown) this.dropIntro(); // you asked about a support instead of the card, or of the offer
          if (this.supportCard) this.offered = false;
        }
        this.selected = selected;
        this.emit('change');
      }),
    ];
  }

  /** Things that depend on the full guide being on: "Why this works" and the compare view. */
  private settle(): void {
    if (this.guide === 'full' && this.hintsAvailable) return;
    this.whyOpen = false;
    if (this.compareOpen) this.closeCompare();
  }

  private emit(kind: 'change' | 'level' | 'screen'): void {
    if (kind === 'change') this.tool.update();
    if (kind === 'change' && !this.settling) {
      this.settling = true;
      this.settle();
      this.settling = false;
    }
    for (const fn of this.listeners) fn(kind);
  }
}

/** Both panes of the compare view. */
export interface CompareData {
  loadCase: 'self-weight' | 'vehicle' | 'envelope';
  vehiclePosition: number;
  mine: CompareFigures;
  solution: CompareFigures;
  /** Where your materials differ from the solution's, and the cost difference (AC-M9-17). */
  materials: MaterialComparison;
}
