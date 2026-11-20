// Force Analysis view state (REQUIREMENTS §4): open/closed, load case, vehicle
// position, the current analysis and the free body diagram of the selected joint.
// Re-analyses only when the design, load case or position changes.
import type { Editor } from '../core/editor';
import type { LevelSpec } from '../core/level';
import { analyseDesign, type DesignAnalysis, type LoadCase } from '../physics/static/analyse';
import type { MemberState } from '../physics/static/solver';
import { analysisColour } from '../render/analysis-colours';
import type { Builder } from './builder';

export const UNSTABLE_MESSAGE = 'Structure is unstable — add bracing';

export interface FbdArrow {
  kind: 'member' | 'load' | 'reaction';
  id: string;
  fx: number;
  fy: number;
}

export interface FreeBodyDiagram {
  joint: string;
  arrows: FbdArrow[];
  sumFx: number;
  sumFy: number;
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

export interface AnalysisInfo {
  open: boolean;
  loadCase: LoadCase;
  vehiclePosition: number;
  stable: boolean | null;
  message: string | null;
  freeJoints: string[];
  members: AnalysisMemberInfo[];
  reactions: { id: string; fx: number; fy: number; capacity: number | null; utilisation: number | null }[];
  fbd: FreeBodyDiagram | null;
  revision: number;
}

interface Source {
  readonly level: LevelSpec;
  readonly editor: Editor;
  readonly builder: Builder;
}

export class AnalysisView {
  open = false;
  loadCase: LoadCase = 'self-weight';
  vehiclePosition = 0.5;
  revision = 0;
  result: DesignAnalysis | null = null;
  private readonly listeners = new Set<() => void>();

  constructor(private readonly source: Source) {}

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  toggle(): void {
    this.setOpen(!this.open);
  }

  setOpen(open: boolean): void {
    this.open = open;
    this.recompute();
  }

  setLoadCase(loadCase: LoadCase): void {
    this.loadCase = loadCase;
    this.recompute();
  }

  setPosition(s: number): void {
    this.vehiclePosition = Math.min(1, Math.max(0, Number.isFinite(s) ? s : 0));
    if (this.loadCase === 'vehicle') this.recompute();
    else this.emit();
  }

  /** The design (or level) changed. */
  invalidate(): void {
    this.recompute();
  }

  private recompute(): void {
    if (this.open) {
      const { level, editor } = this.source;
      this.result = analyseDesign(level, editor.design, { loadCase: this.loadCase, s: this.vehiclePosition });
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

  memberInfo(id: string): AnalysisMemberInfo | null {
    const m = this.stableResult?.members[id];
    if (!m) return null;
    return { id, ...m, colour: analysisColour(m.state, m.utilisation), dashed: m.state === 'slack' };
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
      arrows.push({ kind: 'member', id: m.id, fx: (f * (other.x - here.x)) / len, fy: (f * (other.y - here.y)) / len });
    }
    const load = r.appliedLoads[joint];
    if (load && (load.fx !== 0 || load.fy !== 0)) arrows.push({ kind: 'load', id: joint, fx: load.fx, fy: load.fy });
    const reaction = level.anchors.some((a) => a.id === joint) ? r.reactions[joint] : undefined;
    if (reaction) arrows.push({ kind: 'reaction', id: joint, fx: reaction.fx, fy: reaction.fy });
    const sumFx = arrows.reduce((s, a) => s + a.fx, 0);
    const sumFy = arrows.reduce((s, a) => s + a.fy, 0);
    return { joint, arrows, sumFx, sumFy };
  }

  selectedJoint(): string | null {
    const s = this.source.builder.selection;
    return s?.kind === 'joint' ? s.id : null;
  }

  info(): AnalysisInfo {
    const r = this.open ? this.result : null;
    const stable = r ? r.stable : null;
    const ok = this.stableResult;
    const joint = this.selectedJoint();
    return {
      open: this.open,
      loadCase: this.loadCase,
      vehiclePosition: this.vehiclePosition,
      stable,
      message: stable === false ? UNSTABLE_MESSAGE : null,
      freeJoints: r && !r.stable ? [...r.freeJoints] : [],
      members: ok ? Object.keys(ok.members).map((id) => this.memberInfo(id)!) : [],
      reactions: ok ? Object.entries(ok.reactions).map(([id, x]) => ({ id, ...x })) : [],
      fbd: ok && joint ? this.freeBody(joint) : null,
      revision: this.revision,
    };
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }
}
