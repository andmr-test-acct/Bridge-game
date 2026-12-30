// Dynamic simulation for Test mode (REQUIREMENTS §5, §14.2). DOM-free and
// deterministic: the same inputs give bit-identical results.
//
// Model: joints are point masses (half of each member's mass at each end); members
// are axial springs (EA / L0) with a dashpot along their length; cables pull but
// never push. Gravity, loads, load modifiers and vehicle wheels push on joints;
// supports hold joints in x and/or y. Integration is semi-implicit (symplectic)
// Euler with a fixed number of substeps per 1/60 s frame, chosen from the stiffest
// spring so the explicit scheme stays stable. The run starts from the static
// solution (self-weight, constant loads and modifiers at time 0), so a design that
// holds statically doesn't get a gravity "drop" shock.
//
// Units inside: metres, seconds, kilograms, newtons. Reported forces are kN.
import type { Design } from '../../core/design';
import type { EventCause, EventMoment } from '../../core/event-plan';
import type { LevelSpec } from '../../core/level';
import { MATERIALS, type MaterialId, type MaterialTable } from '../../core/materials';
import { VEHICLES, isVehicleId, type Vehicle } from '../../core/vehicles';
import { GRAVITY } from '../constants';
import { funnelX, liftShare, PATH, REACH, TORNADO } from '../events/tornado';
import type { SimEvents } from '../events/engine';
import type { LoadModifier, ModifierNode } from '../loads/modifiers';
import { modelFromDesign } from '../static/analyse';
import { bucklingGoverns, compressionCapacity, tensionCapacity } from '../static/capacity';
import { staticDisplacements, type Load, type MemberState, type TrussModel } from '../static/solver';
import { decideOutcome, type Outcome } from './outcome';
import { Terrain } from './terrain';
import { convoy, FINISH_PAST, furthestFront, type DrivenVehicle, type Road, type Surface, type Vec2, type VehicleState } from './vehicles';
import { hypot } from '../../core/trig';

/** How far past a road member's end a wheel still finds that member (m; AC-M15-07). */
export const ROAD_TOLERANCE = 0.01;

export type { Outcome, OutcomeReason } from './outcome';

export interface SimLoad extends Load {
  /** Seconds to rise linearly from 0 to full (default 0: full from the start). */
  ramp?: number;
}

export type SimModel = Omit<TrussModel, 'loads'> & { loads: readonly SimLoad[] };

export interface SimOptions {
  /** Velocity damping on every joint (1/s); 0 disables it. */
  damping?: number;
  vehicles?: { vehicle: Vehicle; speed?: number }[];
  stallSeconds?: number;
  timeLimit?: number;
  modifiers?: LoadModifier[];
  /** Disasters (S3): none by default, and then the run is exactly the ordinary one. */
  events?: SimEvents;
  materials?: MaterialTable;
  /** Where the approach roads meet the bridge; defaults to the ends of the road members. */
  road?: { start: Vec2; end: Vec2 };
  /** The goal flag: vehicles finish when their rearmost wheel passes it (default 1 m past the road's end). */
  goalX?: number;
  /** Rock that joints and falling vehicles can't pass through (AC-M5-25); none by default. */
  ground?: readonly (readonly Vec2[])[];
}

export type FailureMode = 'tension' | 'compression' | 'buckling' | 'anchor_pullout' | 'mechanism';

export interface BreakEvent {
  member?: string;
  anchor?: string;
  time: number;
  mode: FailureMode;
}

/** The first thing that broke, in detail (REQUIREMENTS §9.1). */
export interface FailureInfo {
  memberId: string | null;
  anchorId: string | null;
  material: MaterialId | null;
  mode: FailureMode;
  /** kN: member force (+ tension) or the size of the anchor reaction. */
  force: number;
  capacity: number;
  utilisation: number;
  /** The leading vehicle's front axle across the road over the gap, 0..1; null with no vehicles. */
  vehicleXRatio: number | null;
  /** Members sharing a joint with the failed member (or attached to the anchor), and their forces (kN). */
  neighbourForces: { memberId: string; force: number }[];
  loadCase: 'self-weight' | 'vehicle';
  time: number;
  /** In a run with events only: the disaster, and whether it was acting at that moment. */
  event?: EventCause;
}

/** The first vehicle to leave the road (AC-M5-23), when, where its front axle was, and the road members under its wheels (M9). */
export interface LeftRoad {
  vehicleId: string;
  time: number;
  frontX: number;
  members: string[];
}

export interface SimResult {
  outcome: Outcome['outcome'] | null;
  reason: Outcome['reason'] | null;
  /** Simulated seconds until the outcome (or so far). */
  duration: number;
  peakUtilisation: Record<string, number>;
  /** Largest downward displacement of a road joint from where it was built (m). */
  maxDeflection: number;
  broken: BreakEvent[];
  failure: FailureInfo | null;
  /**
   * Null when no vehicle left the road. Always set by the simulation; optional in the type so that results built by hand
   * (tests from before M9) still type-check.
   */
  leftRoad?: LeftRoad | null;
  /** In a run with events only: the failure's cause or, when nothing broke, the cause at the result's own time. */
  event?: EventCause;
}

export interface MemberStatus {
  /** kN, + tension. */
  force: number;
  state: MemberState;
  utilisation: number;
  broken: boolean;
}

export interface VehicleInfo {
  id: string;
  frontX: number;
  wheels: Vec2[];
  /** 'hanging' or 'falling' once it has left the road (AC-M5-23). */
  state: VehicleState;
  finished: boolean;
  fallen: boolean;
}

interface SupportState {
  node: number;
  id: string;
  x: boolean;
  y: boolean;
  /** Soil anchors: the largest reaction (N) before it comes loose. */
  capacity: number | null;
  released: boolean;
  /** Highest push / capacity so far (soft ground only). */
  peak: number;
}

export const FRAME_SECONDS = 1 / 60;
export const DEFAULT_DAMPING = 0.5;
export const DEFAULT_STALL_SECONDS = 5;
export const DEFAULT_TIME_LIMIT = 60;
/** Damping ratio of the stiffest axial vibration (the dashpots are stiffness-proportional). */
const AXIAL_DAMPING_RATIO = 0.5;
/** Substep size × highest frequency bound; < 1.2 keeps the scheme stable with this damping. */
const STEP_FREQUENCY = 1;
/** Joints get at least enough inertia that no frequency exceeds this (rad/s), bounding the substeps. */
const MAX_FREQUENCY = 200 / FRAME_SECONDS;
const MIN_MASS = 1; // kg
/** Friction between a joint and the rock it rests or slides on. */
const GROUND_FRICTION = 0.6;
/** A roller that slides this far (m) has run off its bearing and stops holding the joint. */
export const ROLLER_TRAVEL = 0.5;
const KN = 1000;
/** How hard tyres grip sideways when the ground shakes, as a share of the load on them. */
const TYRE_GRIP = 0.7;
/** Repeating traffic sets off again this many frames after the last vehicle has crossed (0.7 s). */
const REPEAT_FRAMES = 42;

export class Simulation {
  readonly dt = FRAME_SECONDS;
  private frame = 0;
  private readonly substeps: number;
  private readonly h: number;

  private readonly nodeIds: string[];
  private readonly index = new Map<string, number>();
  private readonly x0: Float64Array;
  private readonly y0: Float64Array;
  private readonly px: Float64Array;
  private readonly py: Float64Array;
  private readonly vx: Float64Array;
  private readonly vy: Float64Array;
  private readonly fx: Float64Array;
  private readonly fy: Float64Array;
  private readonly invMass: Float64Array;
  /** Weight of each joint (N), from the real member masses. */
  private readonly weight: Float64Array;
  private readonly fixX: Uint8Array;
  private readonly fixY: Uint8Array;
  private readonly rx: Float64Array;
  private readonly ry: Float64Array;
  private readonly supports: SupportState[];

  private readonly memberIds: string[];
  private readonly memberIndex = new Map<string, number>();
  private readonly materialOf: MaterialId[];
  private readonly ma: Int32Array;
  private readonly mb: Int32Array;
  private readonly restLength: Float64Array;
  private readonly stiffness: Float64Array;
  private readonly dashpot: Float64Array;
  private readonly tensionCap: Float64Array;
  private readonly compressionCap: Float64Array;
  private readonly buckles: Uint8Array;
  private readonly cable: Uint8Array;
  private readonly broken: Uint8Array;
  /** Spring force (N, + tension) at the last substep. */
  private readonly force: Float64Array;
  private readonly peak: Float64Array;

  private readonly loads: { node: number; fx: number; fy: number; ramp: number }[];
  private readonly modifiers: LoadModifier[];
  private readonly events: SimEvents | undefined;
  private readonly convoySpecs: NonNullable<SimOptions['vehicles']>;
  /** Repeating traffic (events only): the frame the next crossing sets off at. */
  private lastCall = 0;
  private nextCrossing: number | null = null;
  private readonly damping: number;
  private readonly stallSeconds: number;
  private readonly timeLimit: number;

  private readonly road: Road;
  private readonly terrain: Terrain;
  /** Joints that started outside the rock, and so can't enter it. */
  private readonly collides: Uint8Array;
  private readonly roadMembers: number[];
  private readonly deckNodes: number[];
  private readonly drivers: DrivenVehicle[];
  private vehicleOnBridge = false;

  private currentOutcome: Outcome | null = null;
  private readonly breakLog: BreakEvent[] = [];
  private failure: FailureInfo | null = null;
  private leftRoad: LeftRoad | null = null;
  private maxDeflection = 0;
  private final: SimResult | null = null;

  constructor(model: SimModel, opts: SimOptions = {}) {
    const materials = opts.materials ?? MATERIALS;
    const n = model.nodes.length;
    this.nodeIds = model.nodes.map((nd) => nd.id);
    model.nodes.forEach((nd, i) => this.index.set(nd.id, i));
    this.x0 = Float64Array.from(model.nodes, (nd) => nd.x);
    this.y0 = Float64Array.from(model.nodes, (nd) => nd.y);
    this.px = Float64Array.from(this.x0);
    this.py = Float64Array.from(this.y0);
    this.vx = new Float64Array(n);
    this.vy = new Float64Array(n);
    this.fx = new Float64Array(n);
    this.fy = new Float64Array(n);
    this.rx = new Float64Array(n);
    this.ry = new Float64Array(n);
    this.fixX = new Uint8Array(n);
    this.fixY = new Uint8Array(n);
    this.terrain = new Terrain(opts.ground ?? []);
    this.collides = Uint8Array.from(model.nodes, (nd) => (this.terrain.penetration(nd.x, nd.y) ? 0 : 1));

    // Members.
    const m = model.members.length;
    this.memberIds = model.members.map((mb) => mb.id);
    this.materialOf = model.members.map((mb) => mb.material);
    this.ma = new Int32Array(m);
    this.mb = new Int32Array(m);
    this.restLength = new Float64Array(m);
    this.stiffness = new Float64Array(m);
    this.dashpot = new Float64Array(m);
    this.tensionCap = new Float64Array(m);
    this.compressionCap = new Float64Array(m);
    this.buckles = new Uint8Array(m);
    this.cable = new Uint8Array(m);
    this.broken = new Uint8Array(m);
    this.force = new Float64Array(m);
    this.peak = new Float64Array(m);
    const mass = new Float64Array(n);
    const springSum = new Float64Array(n);
    model.members.forEach((mb, i) => {
      this.memberIndex.set(mb.id, i);
      const a = this.node(mb.a);
      const b = this.node(mb.b);
      const mat = materials[mb.material];
      const len = hypot(this.x0[b] - this.x0[a], this.y0[b] - this.y0[a]);
      this.ma[i] = a;
      this.mb[i] = b;
      this.restLength[i] = len;
      this.stiffness[i] = (mat.axialStiffness * KN) / len;
      this.tensionCap[i] = tensionCapacity(mat) * KN;
      this.compressionCap[i] = compressionCapacity(mat, len) * KN;
      this.buckles[i] = bucklingGoverns(mat, len) ? 1 : 0;
      this.cable[i] = mat.compressionCapacity <= 0 ? 1 : 0;
      const half = (mat.massPerMetre * len) / 2;
      mass[a] += half;
      mass[b] += half;
      springSum[a] += this.stiffness[i];
      springSum[b] += this.stiffness[i];
    });

    // Inertia: real mass, raised where needed so no joint vibrates faster than
    // MAX_FREQUENCY (Gershgorin bound ω² ≤ 2.5·Σk/m). Weight always uses the real mass.
    this.weight = Float64Array.from(mass, (kg) => kg * GRAVITY);
    this.invMass = new Float64Array(n);
    let omegaSq = 0;
    for (let i = 0; i < n; i++) {
      const inertia = Math.max(mass[i], MIN_MASS, (2.5 * springSum[i]) / (MAX_FREQUENCY * MAX_FREQUENCY));
      this.invMass[i] = 1 / inertia;
      omegaSq = Math.max(omegaSq, (2.5 * springSum[i]) / inertia);
    }
    const omega = Math.sqrt(omegaSq);
    this.substeps = Math.max(1, Math.ceil((this.dt * omega) / STEP_FREQUENCY));
    this.h = this.dt / this.substeps;
    // Stiffness-proportional dashpots: c = β·k, damping ratio β·ω/2 ≤ AXIAL_DAMPING_RATIO.
    const beta = omega > 0 ? (2 * AXIAL_DAMPING_RATIO) / omega : 0;
    for (let i = 0; i < m; i++) this.dashpot[i] = beta * this.stiffness[i];

    // Supports.
    this.supports = model.supports.map((s) => {
      const node = this.node(s.node);
      if (s.x) this.fixX[node] = 1;
      if (s.y) this.fixY[node] = 1;
      const capacity = s.type === 'soil' && typeof s.capacity === 'number' ? s.capacity * KN : null;
      return { node, id: s.node, x: s.x, y: s.y, capacity, released: false, peak: 0 };
    });

    this.loads = model.loads.map((l) => ({ node: this.node(l.node), fx: l.fx * KN, fy: l.fy * KN, ramp: l.ramp ?? 0 }));
    this.modifiers = opts.modifiers ?? [];
    this.events = opts.events;
    this.damping = opts.damping ?? DEFAULT_DAMPING;
    this.stallSeconds = opts.stallSeconds ?? DEFAULT_STALL_SECONDS;
    this.timeLimit = opts.timeLimit ?? DEFAULT_TIME_LIMIT;

    // Road and vehicles.
    this.roadMembers = model.members.flatMap((mb, i) => (materials[mb.material].deck ? [i] : []));
    this.deckNodes = [...new Set(this.roadMembers.flatMap((i) => [this.ma[i], this.mb[i]]))];
    this.road = this.makeRoad(opts.road, opts.goalX);
    this.convoySpecs = opts.vehicles ?? [];
    this.drivers = convoy(this.convoySpecs, this.road);

    this.presettle(model, materials);
  }

  // ---- Public state ----

  get time(): number {
    return this.frame * this.dt;
  }

  get outcome(): Outcome | null {
    return this.currentOutcome;
  }

  get vehicles(): VehicleInfo[] {
    return this.drivers.map((d) => ({ id: d.spec.id, frontX: d.front, wheels: d.wheels(), state: d.state, finished: d.finished, fallen: d.fallen }));
  }

  /** In a run with events: what the ground is doing on this frame (S3). */
  get eventMoment(): EventMoment | undefined {
    if (this.events) {
      const moment = this.events.moment(this.time);
      const wind = this.events.wind(this.time);
      if (wind) moment.tornado = { since: wind.since, x: funnelX(wind.since, this.road.start.x, this.road.end.x), strength: this.events.cause(this.time).strength };
      return moment;
    }
    return undefined;
  }

  /** Substeps per frame (for diagnostics). */
  get substepsPerFrame(): number {
    return this.substeps;
  }

  position(id: string): Vec2 {
    const i = this.node(id);
    return { x: this.px[i], y: this.py[i] };
  }

  velocity(id: string): Vec2 {
    const i = this.node(id);
    return { x: this.vx[i], y: this.vy[i] };
  }

  member(id: string): MemberStatus {
    const i = this.memberIndex.get(id);
    if (i === undefined) throw new Error(`Unknown member "${id}"`);
    if (this.broken[i]) return { force: 0, state: 'slack', utilisation: 0, broken: true };
    const f = this.force[i];
    return { force: f / KN, state: f > 0 ? 'tension' : f < 0 ? 'compression' : 'slack', utilisation: this.utilisation(i, f), broken: false };
  }

  /** Support reaction (kN); zero in free directions and once a soil anchor has come loose. */
  reaction(id: string): { fx: number; fy: number } {
    const i = this.node(id);
    return { fx: this.fixX[i] ? this.rx[i] / KN + 0 : 0, fy: this.fixY[i] ? this.ry[i] / KN + 0 : 0 };
  }

  released(id: string): boolean {
    return this.supports.some((s) => s.id === id && s.released);
  }

  /** Each soft-ground support's highest share of what it can hold (1 is 100%); firm supports have none. */
  get supportPeaks(): Record<string, number> {
    return Object.fromEntries(this.supports.filter((s) => s.capacity !== null).map((s) => [s.id, s.peak]));
  }

  /** Member IDs in model order. */
  get members(): readonly string[] {
    return this.memberIds;
  }

  /** Node IDs (anchors and joints) in model order. */
  get nodes(): readonly string[] {
    return this.nodeIds;
  }

  /** Support (anchor) IDs in model order. */
  get supportIds(): readonly string[] {
    return this.supports.map((s) => s.id);
  }

  /** Frames stepped so far: frame k is the state after k calls to step(). */
  get frameIndex(): number {
    return this.frame;
  }

  /** Every break so far, including those after the result (SimResult.broken stops at the result). */
  get breaks(): readonly BreakEvent[] {
    return this.breakLog;
  }

  // ---- Stepping ----

  step(): void {
    if (this.events) {
      this.events.beginFrame(this.frame);
      const calls = this.events.commands.length;
      if (calls !== this.lastCall && this.drivers.some((d) => d.state === 'taken')) {
        this.nextCrossing = null;
        this.drivers.splice(0, this.drivers.length, ...convoy(this.convoySpecs, this.road));
        for (const d of this.drivers) d.progressTime = this.time;
      }
      this.lastCall = calls;
    }
    for (let k = 0; k < this.substeps; k++) this.substep((this.frame + k / this.substeps) * this.dt);
    this.frame++;
    if (this.events) {
      const wind = this.events.wind(this.time);
      if (wind && wind.since >= PATH.at && wind.since <= PATH.at + PATH.seconds) {
        const { start, end } = this.road;
        const x = funnelX(wind.since, start.x, end.x);
        for (const driver of this.drivers) {
          if (driver.state !== 'driving' || !wind.takes.some((id) => id === driver.spec.id)) continue;
          const middle = (driver.front + driver.rear) / 2;
          if (middle >= start.x && middle <= end.x && Math.abs(middle - x) <= REACH) driver.state = 'taken';
        }
      }
    }
    this.afterFrame();
  }

  run(seconds: number): void {
    const frames = Math.ceil(seconds / this.dt - 1e-9);
    for (let i = 0; i < frames; i++) this.step();
  }

  runUntilDone(limit = 120): SimResult {
    const end = this.frame + Math.ceil(limit / this.dt - 1e-9);
    while (!this.currentOutcome && this.frame < end) this.step();
    return this.result();
  }

  result(): SimResult {
    return this.final ?? this.buildResult();
  }

  // ---- Internals ----

  private node(id: string): number {
    const i = this.index.get(id);
    if (i === undefined) throw new Error(`Unknown node "${id}"`);
    return i;
  }

  private utilisation(i: number, f: number): number {
    if (f >= 0) return f / this.tensionCap[i];
    const cap = this.compressionCap[i];
    return cap > 0 ? -f / cap : 0;
  }

  /** Start from the static equilibrium of the loads present at time 0, if there is one. */
  private presettle(model: SimModel, materials: MaterialTable): void {
    const atStart = model.loads.filter((l) => !(l.ramp && l.ramp > 0)).map((l) => ({ node: l.node, fx: l.fx, fy: l.fy }));
    const u = staticDisplacements(
      { nodes: model.nodes, members: model.members, supports: model.supports, loads: atStart },
      { selfWeight: true, materials, modifiers: this.modifiers },
    );
    if (!u) return;
    for (const [id, d] of u) {
      const i = this.node(id);
      this.px[i] += d.x;
      this.py[i] += d.y;
    }
  }

  private makeRoad(ends?: { start: Vec2; end: Vec2 }, goalX?: number): Road {
    let start: Vec2;
    let end: Vec2;
    if (ends) {
      ({ start, end } = ends);
    } else if (this.roadMembers.length) {
      const pts = this.deckNodes.map((i) => ({ x: this.x0[i], y: this.y0[i] }));
      start = pts.reduce((p, q) => (q.x < p.x || (q.x === p.x && q.y > p.y) ? q : p));
      end = pts.reduce((p, q) => (q.x > p.x || (q.x === p.x && q.y > p.y) ? q : p));
    } else {
      // No road at all: an approach that ends where the structure starts, and no far side.
      const xs = this.nodeIds.map((_, i) => ({ x: this.x0[i], y: this.y0[i] }));
      start = xs.length ? xs.reduce((p, q) => (q.x < p.x ? q : p)) : { x: 0, y: 0 };
      end = { x: Infinity, y: start.y };
    }
    start = { ...start };
    end = { ...end };
    return {
      start,
      end,
      goalX: goalX ?? end.x + FINISH_PAST,
      surfaces: (x: number): Surface[] => {
        if (x <= start.x) return [{ y: start.y, slope: 0, segment: -1, t: 0 }];
        if (x >= end.x) return [{ y: end.y, slope: 0, segment: -1, t: 0 }];
        // Strictly within a member first; only if that finds nothing, up to ROAD_TOLERANCE past a member's end
        // (AC-M15-07): a roller that slides a fraction of a millimetre must not open a gap the wheel falls into.
        const lookup = (tol: number): Surface[] => {
          const out: Surface[] = [];
          for (const i of this.roadMembers) {
            if (this.broken[i]) continue;
            const a = this.ma[i];
            const b = this.mb[i];
            const xa = this.px[a];
            const xb = this.px[b];
            if (xa === xb || x < Math.min(xa, xb) - tol || x > Math.max(xa, xb) + tol) continue;
            const t = Math.min(1, Math.max(0, (x - xa) / (xb - xa)));
            const slope = (this.py[b] - this.py[a]) / (xb - xa);
            out.push({ y: this.py[a] + t * (this.py[b] - this.py[a]), slope, segment: i, t });
          }
          return out;
        };
        const out = lookup(0);
        return out.length ? out : lookup(ROAD_TOLERANCE);
      },
    };
  }

  private substep(t: number): void {
    const { px, py, vx, vy, fx, fy, h } = this;
    const n = px.length;

    // Gravity and applied loads.
    for (let i = 0; i < n; i++) {
      fx[i] = 0;
      fy[i] = -this.weight[i];
    }
    for (const l of this.loads) {
      const s = l.ramp > 0 ? Math.min(1, t / l.ramp) : 1;
      fx[l.node] += l.fx * s;
      fy[l.node] += l.fy * s;
    }
    if (this.modifiers.length) {
      const nodes: ModifierNode[] = this.nodeIds.map((id, i) => ({ id, x: px[i], y: py[i] }));
      for (const mod of this.modifiers) {
        for (const l of mod.forces(nodes, t)) {
          const i = this.node(l.node);
          fx[i] += l.fx * KN;
          fy[i] += l.fy * KN;
        }
      }
    }

    // A shaking ground: the run stays in the ground's frame, so every joint feels its mass × the ground's acceleration, backwards.
    // Null while it's still, so nothing (not even a zero) is added.
    let ground: { ax: number; ay: number } | null = null;
    if (this.events) {
      const { ax, ay } = this.events.ground(t);
      if (ax !== 0 || ay !== 0) ground = { ax: ax / GRAVITY, ay: ay / GRAVITY }; // in g
      // The monster's thumps (S5): each push goes to the highest road piece under it, shared between its ends; with none, it misses.
      for (const { x, fy: push } of this.events.push(t)) {
        let top: Surface | null = null;
        for (const s of this.road.surfaces(x)) if (s.segment >= 0 && (!top || s.y > top.y)) top = s;
        if (!top) continue;
        fy[this.ma[top.segment]] += push * KN * (1 - top.t);
        fy[this.mb[top.segment]] += push * KN * top.t;
      }
      const wind = this.events.wind(t);
      if (wind) {
        const { start, end } = this.road;
        const x = funnelX(wind.since, start.x, end.x);
        for (let i = 0; i < this.ma.length; i++) {
          if (this.broken[i] || this.cable[i]) continue;
          const a = this.ma[i], b = this.mb[i];
          const share = liftShare(px[a], px[b], x);
          if (!share) continue;
          const { t: u, d, span } = share;
          const lift = wind.lift * KN * span * (this.roadMembers.includes(i) ? 1 : TORNADO.other);
          // Limit the entire piece by the faster of its two ends, so the wind stops
          // feeding a piece that is already moving at the limit.
          const pull = -d * TORNADO.pull * lift * Math.max(0, 1 - Math.max(Math.abs(vx[a]), Math.abs(vx[b])) / TORNADO.limit);
          const up = lift * Math.min(1, Math.max(0, 1 - Math.max(vy[a], vy[b]) / TORNADO.limit));
          fx[a] += pull * (1 - u); fx[b] += pull * u;
          fy[a] += up * (1 - u); fy[b] += up * u;
        }
      }
      // Snow (S10): weight on every unbroken piece but cables, by its level span; the avalanche's on the road it has covered.
      const snow = this.events.snow(t);
      if (snow) {
        const lay = (i: number, load: number) => {
          fy[this.ma[i]] -= (load * KN) / 2;
          fy[this.mb[i]] -= (load * KN) / 2;
        };
        for (let i = 0; i < this.ma.length; i++) if (!this.broken[i] && !this.cable[i]) lay(i, snow.pile * Math.abs(px[this.mb[i]] - px[this.ma[i]]));
        const { start, end } = this.road;
        const front = start.x + (end.x - start.x) * snow.front;
        if (snow.laid || snow.front) for (const i of this.roadMembers) {
          if (this.broken[i]) continue;
          const a = px[this.ma[i]], b = px[this.mb[i]], span = Math.abs(b - a);
          const covered = snow.front ? Math.max(0, Math.min(span, front - Math.min(a, b))) : 0;
          lay(i, snow.laid * span + snow.road * covered);
        }
      }
      // Rocks and meteors (S9): they hit the highest unbroken piece under them, whatever it is.
      const top = (x: number, below: number) => {
        let best: { segment: number; u: number; y: number } | null = null;
        for (let i = 0; i < this.ma.length; i++) {
          if (this.broken[i]) continue;
          const a = this.ma[i], b = this.mb[i], dx = px[b] - px[a];
          if (Math.abs(dx) < 0.05) continue;
          const u = (x - px[a]) / dx;
          if (u < 0 || u > 1) continue;
          const y = py[a] + u * (py[b] - py[a]);
          if (y <= below && (!best || y > best.y)) best = { segment: i, u, y };
        }
        return best;
      };
      for (const l of this.events.contact(t, h, top)) {
        const a = this.ma[l.segment], b = this.mb[l.segment];
        fx[a] += l.fx * KN * (1 - l.u); fx[b] += l.fx * KN * l.u;
        fy[a] += l.fy * KN * (1 - l.u); fy[b] += l.fy * KN * l.u;
      }
    }
    if (ground) {
      for (let i = 0; i < n; i++) {
        fx[i] -= this.weight[i] * ground.ax;
        fy[i] -= this.weight[i] * ground.ay;
      }
    }

    // Vehicles: drive, then press on the road under their wheels.
    let onBridge = false;
    for (let v = 0; v < this.drivers.length; v++) {
      const d = this.drivers[v];
      const maxFront = furthestFront(d, v > 0 ? this.drivers[v - 1] : null);
      for (const w of d.step(h, this.road, GRAVITY, maxFront, this.terrain)) {
        const a = this.ma[w.segment];
        const b = this.mb[w.segment];
        if (ground) {
          // The vehicle keeps its speed over the ground, so its tyres push the road back, up to their grip, and press
          // harder or lighter as the ground rises or falls.
          const push = -w.weight * ground.ax;
          w.weight = Math.max(0, w.weight * (1 + ground.ay));
          const grip = TYRE_GRIP * w.weight;
          const held = Math.max(-grip, Math.min(grip, push));
          fx[a] += held * (1 - w.t);
          fx[b] += held * w.t;
        }
        fy[a] -= w.weight * (1 - w.t);
        fy[b] -= w.weight * w.t;
        if (d.state !== 'taken') onBridge = true;
      }
    }
    this.vehicleOnBridge = onBridge;

    // Members: springs and dashpots; break any past capacity.
    const m = this.ma.length;
    for (let i = 0; i < m; i++) {
      if (this.broken[i]) continue;
      const a = this.ma[i];
      const b = this.mb[i];
      const dx = px[b] - px[a];
      const dy = py[b] - py[a];
      const len = Math.sqrt(dx * dx + dy * dy);
      let f = this.stiffness[i] * (len - this.restLength[i]);
      if (this.cable[i] && f < 0) f = 0;
      this.force[i] = f;
      if (f === 0 || len === 0) continue;
      const u = this.utilisation(i, f);
      if (u > this.peak[i]) this.peak[i] = u;
      if (u > 1) {
        this.breakMember(i, f, u, t);
        continue;
      }
      const ux = dx / len;
      const uy = dy / len;
      const stretchRate = (vx[b] - vx[a]) * ux + (vy[b] - vy[a]) * uy;
      const total = f + this.dashpot[i] * stretchRate;
      fx[a] += total * ux;
      fy[a] += total * uy;
      fx[b] -= total * ux;
      fy[b] -= total * uy;
    }

    // Supports: the reaction balances everything else; soil anchors can let go.
    for (const s of this.supports) {
      if (s.released) continue;
      const i = s.node;
      this.rx[i] = s.x ? -fx[i] : 0;
      this.ry[i] = s.y ? -fy[i] : 0;
      if (s.capacity !== null) {
        const r = hypot(this.rx[i], this.ry[i]);
        // Kept as the pieces' peaks are reported: it stops once the result is in.
        if (!this.final && r / s.capacity > s.peak) s.peak = r / s.capacity;
        if (r > s.capacity) this.releaseAnchor(s, r, t);
      }
      // A roller that has slid off its bearing (only in a collapse) drops. Not a failure in itself.
      if (!s.released && s.y && !s.x && Math.abs(px[i] - this.x0[i]) > ROLLER_TRAVEL) {
        s.released = true;
        this.fixY[i] = 0;
        this.ry[i] = 0;
      }
    }

    // Integrate (semi-implicit Euler).
    const damp = this.damping;
    for (let i = 0; i < n; i++) {
      const im = this.invMass[i];
      if (this.fixX[i]) {
        vx[i] = 0;
      } else {
        vx[i] += (fx[i] * im - damp * vx[i]) * h;
        px[i] += vx[i] * h;
      }
      if (this.fixY[i]) {
        vy[i] = 0;
      } else {
        vy[i] += (fy[i] * im - damp * vy[i]) * h;
        py[i] += vy[i] * h;
      }
    }
    if (!this.terrain.empty) this.keepOutOfRock();
  }

  /** Joints that end up inside the rock go back to its surface, losing their speed into it, with friction. */
  private keepOutOfRock(): void {
    const { px, py, vx, vy } = this;
    for (let i = 0; i < px.length; i++) {
      if (!this.collides[i] || (this.fixX[i] && this.fixY[i])) continue;
      const pen = this.terrain.penetration(px[i], py[i]);
      if (!pen) continue;
      if (!this.fixX[i]) px[i] += pen.nx * pen.depth;
      if (!this.fixY[i]) py[i] += pen.ny * pen.depth;
      const vn = vx[i] * pen.nx + vy[i] * pen.ny;
      if (vn >= 0) continue;
      // Remove the speed into the rock; friction takes up to μ × that from the sliding speed.
      let ux = vx[i] - vn * pen.nx;
      let uy = vy[i] - vn * pen.ny;
      const slide = hypot(ux, uy);
      const keep = slide > 0 ? Math.max(0, slide - GROUND_FRICTION * -vn) / slide : 0;
      ux *= keep;
      uy *= keep;
      if (!this.fixX[i]) vx[i] = ux;
      if (!this.fixY[i]) vy[i] = uy;
    }
  }

  private breakMember(i: number, f: number, u: number, t: number): void {
    this.broken[i] = 1;
    const mode: FailureMode = f > 0 ? 'tension' : this.buckles[i] ? 'buckling' : 'compression';
    const id = this.memberIds[i];
    this.breakLog.push({ member: id, time: t, mode });
    if (this.failure) return;
    const a = this.ma[i];
    const b = this.mb[i];
    this.failure = {
      memberId: id,
      anchorId: null,
      material: this.materialOf[i],
      mode,
      force: f / KN,
      capacity: (f > 0 ? this.tensionCap[i] : this.compressionCap[i]) / KN,
      utilisation: u,
      vehicleXRatio: this.vehicleXRatio(),
      neighbourForces: this.neighbours((j) => j !== i && (this.ma[j] === a || this.mb[j] === a || this.ma[j] === b || this.mb[j] === b)),
      loadCase: this.vehicleOnBridge ? 'vehicle' : 'self-weight',
      time: t,
      ...this.cause(t),
    };
  }

  private releaseAnchor(s: SupportState, r: number, t: number): void {
    s.released = true;
    this.fixX[s.node] = 0;
    this.fixY[s.node] = 0;
    this.rx[s.node] = 0;
    this.ry[s.node] = 0;
    this.breakLog.push({ anchor: s.id, time: t, mode: 'anchor_pullout' });
    if (this.failure) return;
    this.failure = {
      memberId: null,
      anchorId: s.id,
      material: null,
      mode: 'anchor_pullout',
      force: r / KN,
      capacity: s.capacity! / KN,
      utilisation: r / s.capacity!,
      vehicleXRatio: this.vehicleXRatio(),
      neighbourForces: this.neighbours((j) => this.ma[j] === s.node || this.mb[j] === s.node),
      loadCase: this.vehicleOnBridge ? 'vehicle' : 'self-weight',
      time: t,
      ...this.cause(t),
    };
  }

  /** The `event` key for a failure or a result at time t; no key at all without events. */
  private cause(t: number): { event?: EventCause } {
    return this.events ? { event: this.events.cause(t) } : {};
  }

  private neighbours(match: (j: number) => boolean): { memberId: string; force: number }[] {
    const out: { memberId: string; force: number }[] = [];
    for (let j = 0; j < this.ma.length; j++) {
      if (match(j)) out.push({ memberId: this.memberIds[j], force: this.broken[j] ? 0 : this.force[j] / KN });
    }
    return out;
  }

  /** The leading unfinished vehicle's front axle across the road over the gap (0..1). */
  private vehicleXRatio(): number | null {
    const d = this.drivers.find((v) => !v.finished && v.state !== 'taken') ?? this.drivers.findLast((v) => v.state !== 'taken');
    if (!d) return null;
    const { start, end } = this.road;
    const span = end.x - start.x;
    if (!(span > 0) || !Number.isFinite(span)) return null;
    return Math.min(1, Math.max(0, (d.front - start.x) / span));
  }

  private afterFrame(): void {
    for (const i of this.deckNodes) {
      const drop = this.y0[i] - this.py[i];
      if (drop > this.maxDeflection) this.maxDeflection = drop;
    }
    const time = this.time;
    if (!this.leftRoad) {
      const d = this.drivers.find((v) => v.fallen);
      if (d) this.leftRoad = { vehicleId: d.spec.id, time, frontX: d.front, members: d.leftOn.map((i) => this.memberIds[i]) };
    }
    const status = this.drivers.map((d) => ({ finished: d.finished, fallen: d.fallen, stalled: d.checkStall(time, this.stallSeconds) }));
    if (this.currentOutcome) return;
    if (this.events?.traffic.repeat) {
      this.repeatTraffic(time);
      return;
    }
    this.currentOutcome = decideOutcome(status, time, this.timeLimit);
    if (this.currentOutcome) this.final = this.buildResult();
  }

  /** Once every vehicle has crossed, the same ones set off again after a short gap. */
  private repeatTraffic(time: number): void {
    if (!this.drivers.length || !this.drivers.every((d) => d.finished)) return;
    this.nextCrossing ??= this.frame + REPEAT_FRAMES;
    if (this.frame < this.nextCrossing) return;
    this.nextCrossing = null;
    this.drivers.splice(0, this.drivers.length, ...convoy(this.convoySpecs, this.road));
    for (const d of this.drivers) d.progressTime = time;
  }

  private buildResult(): SimResult {
    return {
      outcome: this.currentOutcome?.outcome ?? null,
      reason: this.currentOutcome?.reason ?? null,
      duration: this.time,
      peakUtilisation: Object.fromEntries(this.memberIds.map((id, i) => [id, this.peak[i]])),
      maxDeflection: this.maxDeflection,
      broken: this.breakLog.map((b) => ({ ...b })),
      failure: this.failure ? { ...this.failure, neighbourForces: this.failure.neighbourForces.map((nf) => ({ ...nf })) } : null,
      leftRoad: this.leftRoad ? { ...this.leftRoad, members: [...this.leftRoad.members] } : null,
      ...(this.failure?.event ? { event: { ...this.failure.event } } : this.cause(this.time)),
    };
  }
}

/** The level's test vehicles, in crossing order (default: the car). */
export function levelVehicles(level: LevelSpec): Vehicle[] {
  const ids = (level.vehicles ?? []).filter(isVehicleId);
  return (ids.length ? ids : (['car'] as const)).map((id) => VEHICLES[id]);
}

/**
 * Where the approach roads meet the bridge: the level's own road ends (M6), or for
 * older levels the leftmost and rightmost anchors (the higher one where two share an x).
 */
export function levelRoad(level: LevelSpec): { start: Vec2; end: Vec2 } | undefined {
  if (level.road) return { start: { ...level.road.start }, end: { ...level.road.end } };
  if (level.anchors.length < 2) return undefined;
  const start = level.anchors.reduce((p, q) => (q.x < p.x || (q.x === p.x && q.y > p.y) ? q : p));
  const end = level.anchors.reduce((p, q) => (q.x > p.x || (q.x === p.x && q.y > p.y) ? q : p));
  return start.x < end.x ? { start: { x: start.x, y: start.y }, end: { x: end.x, y: end.y } } : undefined;
}

/** A simulation of a design on its level: anchors become supports, and the level's vehicles drive across. */
export function createSimulation(level: LevelSpec, design: Design, opts: SimOptions = {}): Simulation {
  return new Simulation(modelFromDesign(level, design), {
    stallSeconds: level.stallSeconds,
    timeLimit: level.timeLimit,
    ...opts,
    vehicles: opts.vehicles ?? levelVehicles(level).map((vehicle) => ({ vehicle })),
    road: opts.road ?? levelRoad(level),
    goalX: opts.goalX ?? level.goal?.x,
    ground: opts.ground ?? level.terrain.banks.map((b) => b.polygon),
  });
}
