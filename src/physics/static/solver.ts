// Static truss solver (REQUIREMENTS §4, §14.2): the direct stiffness method on
// pin-jointed members, with banded Cholesky, mechanism detection and
// tension-only cables. DOM-free, so it runs in the browser and in Node.
import { MATERIALS, type MaterialId, type MaterialTable } from '../../core/materials';
import { GRAVITY } from '../constants';
import { modifierLoads, type LoadModifier } from '../loads/modifiers';
import { compressionCapacity, tensionCapacity } from './capacity';
import { BandedMatrix, nullspaceDofs } from './linalg';
import { hypot } from '../../core/trig';

export interface TrussNode {
  id: string;
  x: number;
  y: number;
}

export interface TrussMember {
  id: string;
  a: string;
  b: string;
  material: MaterialId;
}

export interface TrussSupport {
  node: string;
  /** Restrained in x / y. A pin restrains both; a roller only y. */
  x: boolean;
  y: boolean;
  type?: 'rock' | 'soil';
  /** Soil anchors only: the largest reaction (kN) the ground can hold. */
  capacity?: number;
}

export interface Load {
  node: string;
  fx: number;
  fy: number;
}

export interface TrussModel {
  nodes: TrussNode[];
  members: TrussMember[];
  supports: TrussSupport[];
  loads: Load[];
}

export type MemberState = 'tension' | 'compression' | 'slack';

export interface MemberForce {
  /** kN, + tension, − compression. */
  force: number;
  state: MemberState;
  /** Capacity in the direction the member is loaded (kN). */
  capacity: number;
  utilisation: number;
}

export interface Reaction {
  fx: number;
  fy: number;
  capacity: number | null;
  utilisation: number | null;
}

export type StaticResult =
  | {
      stable: true;
      members: Record<string, MemberForce>;
      reactions: Record<string, Reaction>;
      appliedLoads: Record<string, { fx: number; fy: number }>;
      slack: string[];
    }
  | { stable: false; freeNodes: string[]; slack: string[] };

export interface SolveOptions {
  /** Include member self-weight (default true). */
  selfWeight?: boolean;
  materials?: MaterialTable;
  /** Extra loads (e.g. wind), applied at time 0 to the undeformed nodes. */
  modifiers?: readonly LoadModifier[];
}

const MAX_CABLE_ITERATIONS = 25;

/** The assembled stiffness system for one set of active members. */
export class TrussSystem {
  readonly dofs = new Map<string, { x: number; y: number }>();
  readonly bandwidth: number;
  private readonly matrix: BandedMatrix;
  private readonly nodes: Map<string, TrussNode>;
  private readonly memberGeom: Map<string, { len: number; c: number; s: number; ea: number }>;
  private readonly n: number;

  constructor(
    readonly model: TrussModel,
    readonly materials: MaterialTable,
    readonly active: Set<string>,
  ) {
    this.nodes = new Map(model.nodes.map((n) => [n.id, n]));
    for (const m of model.members) {
      for (const end of [m.a, m.b]) if (!this.nodes.has(end)) throw new Error(`Member ${m.id} references unknown node "${end}"`);
    }
    const restraint = new Map(model.supports.map((s) => [s.node, s]));
    // Nodes with no members at all (e.g. an anchor the design doesn't use) play no
    // part in the structure: give them no DOFs, so an unused roller isn't a mechanism.
    const connected = new Set(model.members.flatMap((m) => [m.a, m.b]));
    // Number DOFs left to right so connected nodes get nearby numbers (narrow band).
    const ordered = [...model.nodes].sort((p, q) => p.x - q.x || p.y - q.y || (p.id < q.id ? -1 : 1));
    let n = 0;
    for (const node of ordered) {
      const r = restraint.get(node.id);
      const used = connected.has(node.id);
      this.dofs.set(node.id, { x: !used || r?.x ? -1 : n++, y: !used || r?.y ? -1 : n++ });
    }
    this.n = n;

    this.memberGeom = new Map();
    let band = 1;
    for (const m of model.members) {
      const a = this.nodes.get(m.a)!;
      const b = this.nodes.get(m.b)!;
      const len = hypot(b.x - a.x, b.y - a.y);
      this.memberGeom.set(m.id, { len, c: (b.x - a.x) / len, s: (b.y - a.y) / len, ea: materials[m.material].axialStiffness });
      if (!active.has(m.id)) continue;
      const ids = this.memberDofs(m).filter((d) => d >= 0);
      if (ids.length) band = Math.max(band, Math.max(...ids) - Math.min(...ids));
    }
    this.bandwidth = band;

    this.matrix = new BandedMatrix(n, band);
    for (const m of model.members) {
      if (!active.has(m.id)) continue;
      const { len, c, s, ea } = this.memberGeom.get(m.id)!;
      const k = ea / len;
      const v = [-c, -s, c, s]; // elongation = v · [ua_x, ua_y, ub_x, ub_y]
      const d = this.memberDofs(m);
      for (let i = 0; i < 4; i++) {
        if (d[i] < 0) continue;
        for (let j = 0; j < 4; j++) {
          if (d[j] < 0 || d[j] > d[i]) continue;
          this.matrix.add(d[i], d[j], k * v[i] * v[j]);
        }
      }
    }
  }

  private memberDofs(m: TrussMember): number[] {
    const a = this.dofs.get(m.a)!;
    const b = this.dofs.get(m.b)!;
    return [a.x, a.y, b.x, b.y];
  }

  /** Factorise; false means the structure is a mechanism. */
  factor(): boolean {
    return this.n === 0 || this.matrix.factor();
  }

  loadVector(loads: readonly Load[]): Float64Array {
    const f = new Float64Array(this.n);
    for (const l of loads) {
      const d = this.dofs.get(l.node);
      if (!d) throw new Error(`Load on unknown node "${l.node}"`);
      if (d.x >= 0) f[d.x] += l.fx;
      if (d.y >= 0) f[d.y] += l.fy;
    }
    return f;
  }

  displacements(f: Float64Array): Float64Array {
    return this.n === 0 ? f : this.matrix.solve(f);
  }

  nodeDisplacement(u: Float64Array, id: string): { x: number; y: number } {
    const d = this.dofs.get(id)!;
    return { x: d.x >= 0 ? u[d.x] : 0, y: d.y >= 0 ? u[d.y] : 0 };
  }

  /** Elongation of a member (m) for displacements u, whether or not it is active. */
  elongation(u: Float64Array, m: TrussMember): number {
    const { c, s } = this.memberGeom.get(m.id)!;
    const ua = this.nodeDisplacement(u, m.a);
    const ub = this.nodeDisplacement(u, m.b);
    return (ub.x - ua.x) * c + (ub.y - ua.y) * s;
  }

  /** Axial force (kN, + tension) in an active member. */
  memberForce(u: Float64Array, m: TrussMember): number {
    const { len, ea } = this.memberGeom.get(m.id)!;
    return (ea / len) * this.elongation(u, m);
  }

  /** Unit vector from end a to end b. */
  direction(id: string): { c: number; s: number; len: number } {
    const g = this.memberGeom.get(id)!;
    return { c: g.c, s: g.s, len: g.len };
  }

  /** Nodes that can move without resistance (none when factor() succeeded). */
  freeNodes(): string[] {
    const dense: number[][] = Array.from({ length: this.n }, (_, i) => Array.from({ length: this.n }, (_, j) => this.matrix.get(i, j)));
    const moving = nullspaceDofs(dense);
    const free = new Set<string>();
    for (const [id, d] of this.dofs) if (moving.has(d.x) || moving.has(d.y)) free.add(id);
    return this.model.nodes.map((n) => n.id).filter((id) => free.has(id));
  }
}

/** Self-weight of every member, half at each end (kN, downwards). */
export function selfWeightLoads(model: TrussModel, materials: MaterialTable = MATERIALS): Load[] {
  const pos = new Map(model.nodes.map((n) => [n.id, n]));
  const loads: Load[] = [];
  for (const m of model.members) {
    const a = pos.get(m.a);
    const b = pos.get(m.b);
    if (!a || !b) throw new Error(`Member ${m.id} references unknown node "${a ? m.b : m.a}"`);
    const w = (materials[m.material].massPerMetre * hypot(b.x - a.x, b.y - a.y) * GRAVITY) / 1000;
    loads.push({ node: m.a, fx: 0, fy: -w / 2 }, { node: m.b, fx: 0, fy: -w / 2 });
  }
  return loads;
}

export function totalLoads(model: TrussModel, opts: SolveOptions = {}): Load[] {
  const materials = opts.materials ?? MATERIALS;
  const extra = modifierLoads(opts.modifiers, model.nodes, 0);
  return opts.selfWeight === false ? [...model.loads, ...extra] : [...model.loads, ...extra, ...selfWeightLoads(model, materials)];
}

function sumByNode(loads: readonly Load[]): Record<string, { fx: number; fy: number }> {
  const out: Record<string, { fx: number; fy: number }> = {};
  for (const l of loads) {
    const t = (out[l.node] ??= { fx: 0, fy: 0 });
    t.fx += l.fx;
    t.fy += l.fy;
  }
  return out;
}

/**
 * Solve a system whose active set is already known to be consistent (used by the
 * envelope to reuse one factorisation). Returns null if a cable's state would change.
 */
export function solveWithSystem(sys: TrussSystem, loads: readonly Load[]): StaticResult | null {
  const r = forcesWithSystem(sys, loads);
  return r && buildResult(sys, r.u, r.forces, loads);
}

/** Member forces only (no result objects): the fast path for sweeps. Null if a cable's state would change. */
export function forcesWithSystem(sys: TrussSystem, loads: readonly Load[]): { u: Float64Array; forces: Map<string, number> } | null {
  const u = sys.displacements(sys.loadVector(loads));
  const forces = new Map<string, number>();
  for (const m of sys.model.members) {
    if (sys.active.has(m.id)) forces.set(m.id, sys.memberForce(u, m));
  }
  return cablesConsistent(sys, u, forces) ? { u, forces } : null;
}

function cablesConsistent(sys: TrussSystem, u: Float64Array, forces: Map<string, number>): boolean {
  const scale = Math.max(1e-9, ...[...forces.values()].map(Math.abs));
  for (const m of sys.model.members) {
    if (m.material !== 'cable') continue;
    if (sys.active.has(m.id)) {
      if (forces.get(m.id)! < -1e-9 * scale) return false;
    } else if (sys.elongation(u, m) > 1e-12) {
      return false;
    }
  }
  return true;
}

function buildResult(sys: TrussSystem, u: Float64Array, forces: Map<string, number>, loads: readonly Load[]): StaticResult {
  const { model, materials } = sys;
  const scale = Math.max(1e-9, ...[...forces.values()].map(Math.abs));
  const members: Record<string, MemberForce> = {};
  const slack: string[] = [];
  const nodeSum = new Map(model.nodes.map((n) => [n.id, { fx: 0, fy: 0 }]));
  for (const m of model.members) {
    const mat = materials[m.material];
    const { c, s, len } = sys.direction(m.id);
    if (!sys.active.has(m.id)) {
      slack.push(m.id);
      members[m.id] = { force: 0, state: 'slack', capacity: tensionCapacity(mat), utilisation: 0 };
      continue;
    }
    let f = forces.get(m.id)!;
    if (Math.abs(f) < 1e-12 * scale) f = 0;
    const state: MemberState = f < 0 ? 'compression' : 'tension';
    const capacity = state === 'tension' ? tensionCapacity(mat) : compressionCapacity(mat, len);
    members[m.id] = { force: f, state, capacity, utilisation: capacity > 0 ? Math.abs(f) / capacity : Infinity };
    // Tension pulls each end toward the other.
    nodeSum.get(m.a)!.fx += f * c;
    nodeSum.get(m.a)!.fy += f * s;
    nodeSum.get(m.b)!.fx -= f * c;
    nodeSum.get(m.b)!.fy -= f * s;
  }
  const appliedLoads = sumByNode(loads);
  const reactions: Record<string, Reaction> = {};
  for (const sup of model.supports) {
    const net = nodeSum.get(sup.node)!;
    const load = appliedLoads[sup.node] ?? { fx: 0, fy: 0 };
    // `+ 0` turns −0 into 0 for supports with nothing attached.
    const fx = sup.x ? -(net.fx + load.fx) + 0 : 0;
    const fy = sup.y ? -(net.fy + load.fy) + 0 : 0;
    const soil = sup.type === 'soil' && typeof sup.capacity === 'number';
    reactions[sup.node] = {
      fx,
      fy,
      capacity: soil ? sup.capacity! : null,
      utilisation: soil ? hypot(fx, fy) / sup.capacity! : null,
    };
  }
  return { stable: true, members, reactions, appliedLoads, slack };
}

type Equilibrium =
  | { stable: true; sys: TrussSystem; u: Float64Array; forces: Map<string, number> }
  | { stable: false; sys: TrussSystem; slack: string[] };

/**
 * Find the cable active set and displacements for `loads` (self-weight etc. already included). Cables that never settle
 * (the loop can go round in circles) count as not stable, as a mechanism does (AC-M18-45).
 */
function equilibrium(model: TrussModel, materials: MaterialTable, loads: readonly Load[]): Equilibrium {
  const active = new Set(model.members.map((m) => m.id));
  const slackOf = () => model.members.filter((m) => !active.has(m.id)).map((m) => m.id);

  for (let iter = 1; ; iter++) {
    const sys = new TrussSystem(model, materials, active);
    if (!sys.factor()) return { stable: false, sys, slack: slackOf() };
    const u = sys.displacements(sys.loadVector(loads));
    const forces = new Map<string, number>();
    for (const m of model.members) if (active.has(m.id)) forces.set(m.id, sys.memberForce(u, m));
    if (cablesConsistent(sys, u, forces)) return { stable: true, sys, u, forces };

    if (iter === MAX_CABLE_ITERATIONS) return { stable: false, sys, slack: slackOf() };

    // Cables can only pull: drop compressed ones, restore slack ones that would stretch.
    const scale = Math.max(1e-9, ...[...forces.values()].map(Math.abs));
    const compressed = model.members.filter((m) => m.material === 'cable' && active.has(m.id) && forces.get(m.id)! < -1e-9 * scale);
    if (compressed.length) {
      // Drop the most compressed cable first; others may relax once it goes.
      compressed.sort((p, q) => forces.get(p.id)! - forces.get(q.id)!);
      active.delete(compressed[0].id);
    } else {
      for (const m of model.members) {
        if (m.material === 'cable' && !active.has(m.id) && sys.elongation(u, m) > 1e-12) active.add(m.id);
      }
    }
  }
}

/** Solve a truss: member forces, reactions, or the joints that are free to move. */
export function solveTruss(model: TrussModel, opts: SolveOptions = {}): StaticResult {
  const materials = opts.materials ?? MATERIALS;
  const loads = totalLoads(model, { ...opts, materials });
  const eq = equilibrium(model, materials, loads);
  if (!eq.stable) return { stable: false, freeNodes: eq.sys.freeNodes(), slack: eq.slack };
  return buildResult(eq.sys, eq.u, eq.forces, loads);
}

/**
 * Static displacement of every node (m) under the model's loads, self-weight and
 * modifiers; null if the structure is a mechanism. Nodes without DOFs move 0.
 */
export function staticDisplacements(model: TrussModel, opts: SolveOptions = {}): Map<string, { x: number; y: number }> | null {
  const materials = opts.materials ?? MATERIALS;
  let eq: Equilibrium;
  try {
    eq = equilibrium(model, materials, totalLoads(model, { ...opts, materials }));
  } catch {
    return null;
  }
  if (!eq.stable) return null;
  const { sys, u } = eq;
  return new Map(model.nodes.map((n) => [n.id, sys.nodeDisplacement(u, n.id)]));
}
