// Force Analysis view state (REQUIREMENTS §4): open/closed, load case, vehicle
// position, the current analysis and the free body diagram of the selected joint.
// Re-analyses only when the design, load case or position changes.
import type { Editor } from '../core/editor';
import type { LevelSpec } from '../core/level';
import { analyseDesign, deckFromDesign, levelVehicle, type DesignAnalysis, type LoadCase } from '../physics/static/analyse';
import { sweepPositions } from '../physics/static/envelope';
import { frontWheelsText, vehicleWheels, wheelNodeLoads } from '../physics/static/vehicle-loads';
import { levelRoad } from '../physics/dynamic/simulation';
import type { Governing } from '../physics/static/envelope';
import { MATERIALS } from '../core/materials';
import { axleLabel, vehicleWord } from '../core/vehicles';
import { GRAVITY } from '../physics/constants';
import type { MemberState } from '../physics/static/solver';
import { FORCES_VIEWS, forcesWords, movingWords, SLACK_CABLES, type ForcesInfo, type ForcesView, type Moment, type ForcePick, type PieceForce } from '../learning/forces';
import { analysisColour } from '../render/analysis-colours';
import { STRESS_COLOURS, stressBand } from '../render/stress-colours';
import type { Builder } from './builder';

const UNSTABLE = "This bridge isn't stable, so no vehicle or forces are shown.";
export const UNSTABLE_MESSAGE = `${UNSTABLE} The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest.`;
/** The same with no joint to ring (M24). */
export const SLACK_MESSAGE = `${UNSTABLE} ${SLACK_CABLES}`;

/** How members are shaded: scaled to the most-loaded member, or against a fixed 100% of capacity (AC-M13-16). */
export type ColourMode = 'scaled' | 'capacity';

export interface FbdArrow {
  kind: 'member' | 'load' | 'reaction';
  id: string;
  fx: number;
  fy: number;
  /** Member arrows: the joint or anchor at the member's other end. */
  other?: string;
}

export interface VehicleInfo {
  id: string;
  name: string;
  s: number;
  wheels: { x: number; y: number }[];
}

/** One part of a joint's applied load (kN): its share of self-weight, or one wheel's share. */
export interface LoadPart {
  kind: 'self-weight' | 'wheel';
  label: string;
  fx: number;
  fy: number;
}

export interface FreeBodyDiagram {
  joint: string;
  arrows: FbdArrow[];
  sumFx: number;
  sumFy: number;
  /** What the applied load is made of (AC-M5-26). */
  loadParts: LoadPart[];
  /** e.g. "Applied load (self-weight + Heavy truck)". */
  loadTitle: string;
}

export interface AnalysisMemberInfo {
  id: string;
  state: MemberState;
  force: number;
  capacity: number;
  utilisation: number;
  colour: string;
  dashed: boolean;
}

export interface Highlight {
  kind: 'member' | 'load' | 'reaction';
  id: string;
}

export interface AnalysisInfo {
  open: boolean;
  loadCase: LoadCase;
  colourMode: ColourMode;
  vehiclePosition: number;
  stable: boolean | null;
  message: string | null;
  freeJoints: string[];
  members: AnalysisMemberInfo[];
  reactions: { id: string; fx: number; fy: number; capacity: number | null; utilisation: number | null }[];
  /** The vehicle drawn on the bridge (vehicle and worst-case load cases). */
  vehicle: VehicleInfo | null;
  /** What is highlighted by hovering a free body diagram row or a member (AC-M4-24). */
  highlight: Highlight | null;
  fbd: FreeBodyDiagram | null;
  /** Worst case: the member or soil anchor that governs the critical position (AC-M5-28). */
  critical: Governing | null;
  /** Where the slider puts the vehicle, in the failure banner's terms, e.g. "front wheels 31% across" (AC-M5-29). */
  positionText: string;
  revision: number;
}

interface Source {
  readonly level: LevelSpec;
  /** The level with the vehicles to analyse (the sandbox's chosen vehicle); defaults to `level`. */
  readonly vehicleLevel?: LevelSpec;
  readonly editor: Editor;
  readonly builder: Builder;
  readonly compareOpen?: boolean;
  readonly progress?: { get forcesView(): string | null; set forcesView(view: string); };
}

export class AnalysisView {
  open = false;
  /** Opens on the worst case: "will it hold?" is usually the question (AC-M5-27). */
  loadCase: LoadCase = 'envelope';
  vehiclePosition = 0.5;
  /** Kept while the page is open, across levels; never saved (AC-M13-16). */
  colourMode: ColourMode = 'capacity';
  revision = 0;
  result: DesignAnalysis | null = null;
  /** Set while the pointer is over a free body diagram row. */
  private rowHighlight: Highlight | null = null;
  private readonly listeners = new Set<() => void>();

  /** The view in use; the last one used, on any level (M23, AC-M23-64). */
  view: ForcesView;
  /** The piece, or after a test the support, that the first two views are about. It never moves by itself (AC-M23-68). */
  pick: ForcePick | null = null;
  /** What the test recorded, from Open Force Analysis until the bridge changes (AC-M23-67). */
  moment: Moment | null = null;

  constructor(private readonly source: Source) {
    const remembered = source.progress?.forcesView;
    this.view = FORCES_VIEWS.find((v) => v === remembered) ?? 'hard';
  }

  /** One of the first two views is on. The compare view always has all the forces. */
  get simple(): boolean {
    return this.view !== 'all' && !this.source.compareOpen;
  }

  /** The first two views are always about the whole crossing. */
  private get activeCase(): LoadCase {
    return this.simple ? 'envelope' : this.loadCase;
  }

  /** All the forces shows no moment from an earthquake, so See it opens How hard? instead, until it closes (S4). It isn't saved. */
  private unsaved = false;
  simpleOnce(): void {
    if (this.view !== 'all') return;
    this.view = 'hard';
    this.unsaved = true;
  }

  setView(view: ForcesView): void {
    this.unsaved = false;
    this.view = view;
    if (this.source.progress) this.source.progress.forcesView = view;
    this.recompute();
  }

  /** The bridge can move, and there's no moment from the test to show instead. */
  get moving(): boolean {
    return this.open && !this.source.compareOpen && this.result?.stable === false && !(this.simple && this.moment);
  }

  /** The piece under a mouse pointer. Touch uses the selected piece. */
  get hoveredPiece(): string | null {
    const { builder } = this.source;
    return builder.pointerType === 'touch' ? null : builder.hoveredMember();
  }

  /** How a piece is drawn, in any view. */
  look(id: string): Pick<AnalysisMemberInfo, 'utilisation' | 'colour' | 'dashed'> | null {
    if (!this.simple) return this.memberInfo(id);
    const m = this.piece(id);
    if (!m) return null;
    const colour = this.view === 'pull' ? analysisColour(m.state, m.utilisation) : STRESS_COLOURS[stressBand(m.utilisation)];
    return { utilisation: m.utilisation, colour, dashed: m.state === 'slack' };
  }

  private piece(id: string): PieceForce | null {
    return (this.moment ? this.moment.members.get(id) : this.stableResult?.members[id]) ?? null;
  }

  /** What the strip says and shows; null while it's closed (and in the compare view, which has the bar). */
  forces(includeHover = true): ForcesInfo | null {
    if (!this.open || this.source.compareOpen) return null;
    const { view, moving, simple, moment } = this;
    const base = { view, picked: this.pick, source: null, share: null, moving };
    if (moving) {
      const [title, text] = movingWords(this.result!.freeJoints.length);
      return { ...base, title, text };
    }
    if (!simple) return { ...base, source: 'estimate', title: '', text: '' };
    const id = (includeHover && this.hoveredPiece) || this.pick?.id;
    const piece = id ? this.piece(id) : null;
    const level = this.source.vehicleLevel ?? this.source.level;
    const ids = level.vehicles ?? ['car'];
    const stone = this.source.editor.design.members.some((m) => m.id === id && m.material === 'masonry');
    const crossing = ids.length > 1 && ids[0] === 'truck' ? 'trucks drive' : `${vehicleWord(ids[0])} drives`;
    const [title, text] = forcesWords(view, id, piece, { moment, mouse: this.source.builder.pointerType !== 'touch', crossing, stone });
    return { ...base, source: moment ? (moment.disaster ? 'disaster' : 'test') : 'estimate', title, text, share: view === 'hard' && piece ? piece.utilisation : null };
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  toggle(): void {
    this.setOpen(!this.open);
  }

  /** `hand` is false when a test closes it and brings it back: your tool stays as it was. */
  setOpen(open: boolean, hand = true): void {
    if (open !== this.open) {
      if (!open && this.unsaved) this.view = 'all';
      if (!open) this.unsaved = false;
      this.moment = null;
      if (hand) {
        this.pick = null;
        this.source.builder.inspect(open);
      }
    }
    this.open = open;
    this.recompute();
  }

  setLoadCase(loadCase: LoadCase): void {
    this.loadCase = loadCase;
    this.recompute();
  }

  setColourMode(mode: ColourMode): void {
    if (mode === this.colourMode) return;
    this.colourMode = mode;
    this.revision++;
    this.emit();
  }

  setPosition(s: number): void {
    this.vehiclePosition = Math.min(1, Math.max(0, Number.isFinite(s) ? s : 0));
    if (this.loadCase === 'vehicle') this.recompute();
    else this.emit();
  }

  setHighlight(h: Highlight | null): void {
    if (h?.kind === this.rowHighlight?.kind && h?.id === this.rowHighlight?.id) return;
    this.rowHighlight = h ? { ...h } : null;
    this.emit();
  }

  /**
   * The row being hovered, or else the member under the pointer if it is part of
   * the open free body diagram.
   */
  highlight(): Highlight | null {
    const joint = this.selectedJoint();
    const fbd = joint ? this.freeBody(joint) : null;
    if (!fbd) return null;
    if (this.rowHighlight) return this.rowHighlight;
    const hovered = this.source.builder.hoveredMember();
    return hovered && fbd.arrows.some((a) => a.kind === 'member' && a.id === hovered) ? { kind: 'member', id: hovered } : null;
  }

  /** The design (or level) changed. */
  invalidate(): void {
    this.moment = null;
    const { pick } = this;
    if (pick && (pick.kind === 'anchor' || !this.source.editor.design.members.some((m) => m.id === pick.id))) this.pick = null;
    this.recompute();
  }

  private recompute(): void {
    if (this.open) {
      const { editor } = this.source;
      const level = this.source.vehicleLevel ?? this.source.level;
      this.result = analyseDesign(level, editor.design, { loadCase: this.activeCase, s: this.vehiclePosition });
      this.revision++;
    } else {
      this.result = null;
    }
    this.emit();
  }

  /** Stable analysis, or null when closed or unstable. */
  get stableResult(): DesignAnalysis | null {
    return this.open && this.result?.stable ? this.result : null;
  }

  /** Highest utilisation of any member carrying load in the current view (0 if none). */
  get maxUtilisation(): number {
    const r = this.stableResult;
    if (!r) return 0;
    return Math.max(0, ...Object.values(r.members).filter((m) => m.state !== 'slack').map((m) => m.utilisation));
  }

  memberInfo(id: string): AnalysisMemberInfo | null {
    const m = this.stableResult?.members[id];
    if (!m) return null;
    return { id, ...m, colour: analysisColour(m.state, m.utilisation, this.colourMode === 'capacity' ? 1 : this.maxUtilisation), dashed: m.state === 'slack' };
  }

  /** The vehicle to draw: at the slider for 'vehicle', at the critical position for 'envelope'. */
  vehicle(): VehicleInfo | null {
    const r = this.stableResult;
    if (!r || r.vehicleS === null || this.activeCase === 'self-weight') return null;
    const { editor } = this.source;
    const level = this.source.vehicleLevel ?? this.source.level;
    const deck = deckFromDesign(level, editor.design);
    if (!deck.length) return null;
    const v = levelVehicle(level);
    return { id: v.id, name: v.name, s: r.vehicleS, wheels: vehicleWheels(deck, v, r.vehicleS) };
  }

  /** Where the vehicle is at position s, in the failure banner's terms (AC-M5-29). */
  positionText(s: number): string {
    const level = this.source.vehicleLevel ?? this.source.level;
    const road = levelRoad(level);
    const deck = deckFromDesign(level, this.source.editor.design);
    if (!road || !deck.length) return `${Math.round(s * 100)}% of the way across`;
    return frontWheelsText(road, deck, levelVehicle(level), s);
  }

  /** Plain-English description of what the current load case models (AC-M4-20, AC-M5-28). */
  explainer(): string {
    const { editor } = this.source;
    const level = this.source.vehicleLevel ?? this.source.level;
    const v = levelVehicle(level);
    const pct = (u: number) => `${Math.round(u * 100)}%`;
    if (this.loadCase === 'self-weight') return "Self-weight: the bridge's own weight only.";
    if (this.loadCase === 'vehicle') return `Self-weight + ${v.name} with its ${this.positionText(this.vehiclePosition)}.`;
    const deck = deckFromDesign(level, editor.design);
    const n = deck.length ? sweepPositions(deck, v).length : 0;
    const r = this.stableResult;
    const crit = r?.vehicleS;
    const g = r?.critical;
    const what = g ? `: ${g.kind === 'anchor' ? `soil anchor ${g.id} at ${pct(g.utilisation)} of its pull-out capacity` : `member ${g.id} at ${pct(g.utilisation)} of its capacity`}` : '';
    const where = crit !== null && crit !== undefined ? ` The ${v.name.toLowerCase()} is drawn where the highest load occurs (${this.positionText(crit)})${what}.` : '';
    return `Worst case: ${v.name} driven across in 0.1 m steps (${n} positions) plus self-weight. Each member shows its most severe force over the whole crossing, and each soil anchor its load at that position.${where}`;
  }

  /** Free body diagram of a joint or anchor in the current single load state. */
  freeBody(joint: string): FreeBodyDiagram | null {
    const r = this.stableResult;
    if (!r) return null;
    const { editor, level } = this.source;
    const pos = editor.positions();
    const here = pos.get(joint);
    if (!here) return null;
    const arrows: FbdArrow[] = [];
    for (const m of editor.design.members) {
      if (m.a !== joint && m.b !== joint) continue;
      const other = pos.get(m.a === joint ? m.b : m.a)!;
      const len = Math.hypot(other.x - here.x, other.y - here.y);
      const f = r.memberForces[m.id] ?? 0; // tension pulls the joint toward the other end
      const otherId = m.a === joint ? m.b : m.a;
      arrows.push({ kind: 'member', id: m.id, other: otherId, fx: (f * (other.x - here.x)) / len, fy: (f * (other.y - here.y)) / len });
    }
    const load = r.appliedLoads[joint];
    if (load && (load.fx !== 0 || load.fy !== 0)) arrows.push({ kind: 'load', id: joint, fx: load.fx, fy: load.fy });
    const reaction = level.anchors.some((a) => a.id === joint) ? r.reactions[joint] : undefined;
    if (reaction) arrows.push({ kind: 'reaction', id: joint, fx: reaction.fx, fy: reaction.fy });
    const sumFx = arrows.reduce((s, a) => s + a.fx, 0);
    const sumFy = arrows.reduce((s, a) => s + a.fy, 0);
    const { parts, vehicleName } = this.loadParts(joint, r.vehicleS);
    const loadTitle = vehicleName ? `Applied load (self-weight + ${vehicleName})` : 'Applied load (self-weight)';
    return { joint, arrows, sumFx, sumFy, loadParts: parts, loadTitle };
  }

  /** The joint's share of self-weight, and each wheel pressing on it at vehicle position s. */
  private loadParts(joint: string, s: number | null): { parts: LoadPart[]; vehicleName: string | null } {
    const { editor } = this.source;
    const pos = editor.positions();
    let weight = 0;
    for (const m of editor.design.members) {
      if (m.a !== joint && m.b !== joint) continue;
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      weight += (MATERIALS[m.material].massPerMetre * Math.hypot(b.x - a.x, b.y - a.y) * GRAVITY) / 1000 / 2;
    }
    const parts: LoadPart[] = [{ kind: 'self-weight', label: 'Self-weight', fx: 0, fy: -weight }];
    if (s === null || this.loadCase === 'self-weight') return { parts, vehicleName: null };
    const level = this.source.vehicleLevel ?? this.source.level;
    const vehicle = levelVehicle(level);
    const wheels = wheelNodeLoads(deckFromDesign(level, editor.design), vehicle, s).filter((w) => w.node === joint);
    for (const w of wheels) parts.push({ kind: 'wheel', label: axleLabel(vehicle, w.axle), fx: 0, fy: w.fy });
    return { parts, vehicleName: wheels.length ? vehicle.name : null };
  }

  selectedJoint(): string | null {
    const s = this.source.builder.selection;
    return s?.kind === 'joint' && !this.simple ? s.id : null;
  }

  info(): AnalysisInfo {
    const r = this.open ? this.result : null;
    const stable = r ? r.stable : null;
    const ok = this.stableResult;
    const joint = this.selectedJoint();
    return {
      open: this.open,
      loadCase: this.loadCase,
      colourMode: this.colourMode,
      vehiclePosition: this.vehiclePosition,
      stable,
      message: stable === false ? (r!.freeJoints.length ? UNSTABLE_MESSAGE : SLACK_MESSAGE) : null,
      freeJoints: r && !r.stable ? [...r.freeJoints] : [],
      members: ok ? Object.keys(ok.members).map((id) => this.memberInfo(id)!) : [],
      reactions: ok ? Object.entries(ok.reactions).map(([id, x]) => ({ id, ...x })) : [],
      vehicle: this.vehicle(),
      highlight: this.highlight(),
      fbd: ok && joint ? this.freeBody(joint) : null,
      critical: ok?.critical ? { ...ok.critical } : null,
      positionText: this.positionText(this.vehiclePosition),
      revision: this.revision,
    };
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }
}
