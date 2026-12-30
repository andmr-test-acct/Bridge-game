// What the rules need to know about a failed run, built once per diagnosis (M9, Conventions). DOM-free.
// Everything here is worked out from the design, the level and the SimResult: no randomness, no clock.
import type { Design } from '../../core/design';
import type { EventCause } from '../../core/event-plan';
import type { Vec2 } from '../../core/geometry';
import { anchorsWithPiers, type LevelSpec } from '../../core/level';
import { MATERIALS } from '../../core/materials';
import { vehicleWord } from '../../core/vehicles';
import { levelRoad, type SimResult } from '../../physics/dynamic/simulation';
import { analyseDesign, deckFromDesign, levelVehicle, modelFromDesign, type DesignAnalysis } from '../../physics/static/analyse';
import { solveTruss } from '../../physics/static/solver';
import { deckExtent, vehicleTravel } from '../../physics/static/vehicle-loads';
import type { DiagnosisInput } from './types';
import { hypot } from '../../core/trig';

export interface MemberGeometry {
  id: string;
  a: Vec2;
  b: Vec2;
  length: number;
  /** Rise over run in the direction of travel (left to right); null for a vertical member. */
  rise: number | null;
}

export interface RoadCoverage {
  /** The x ranges the road members cover, merged. */
  merged: [number, number][];
  /** Gaps between those ranges, inside the road. */
  gaps: [number, number][];
  startsAt: number | null;
  endsAt: number | null;
}

export interface Context {
  level: LevelSpec;
  design: Design;
  result: SimResult;
  vehicles: DiagnosisInput['vehicles'];
  road: { start: Vec2; end: Vec2 };
  positions: Map<string, Vec2>;
  /** The lower-case name of a vehicle. */
  vehicleName(id: string): string;
  /** The vehicle the banner names: the leading one that didn't finish. */
  lead: { id: string; name: string };
  /** For a run with events (S3): ' during the earthquake', ' after the earthquake stopped' or ' before the earthquake began', or the same of another disaster; '' for an ordinary run. */
  during: string;
  /** The road was cut before the first break (a tornado run's words, AC-S17-04). */
  offBank: boolean;
  /** The failure position as Force Analysis's slider value; null under self-weight or with no failure. */
  s: number | null;
  geometry(id: string): MemberGeometry | undefined;
  coverage(): RoadCoverage;
  /** Whether the design, with cables able to push, is a mechanism under self-weight, and its free joints. */
  mechanism(): { unstable: boolean; free: string[] };
  /** The static state at the failure position (self-weight when there isn't one). */
  stateAtFailure(): DesignAnalysis;
}

const EPS = 1e-9;

/** Solved with cables able to push, so a cable doing a strut's job isn't mistaken for a mechanism. */
export function solvePushing(level: LevelSpec, design: Design) {
  return solveTruss(modelFromDesign(level, { ...design, members: design.members.map((m) => (m.material === 'cable' ? { ...m, material: 'steel' as const } : m)) }));
}

/** When in a run with events it happened: while the disaster was acting, before the first one, or after the latest. */
function duringEvent({ kind, strength, acting, before }: EventCause): string {
  if (kind === 'monster') return acting ? " during the monster's visit" : before ? ' before the monster came' : ' after the monster left';
  if (kind === 'rock') return strength === 'extreme'
    ? acting ? ' during the meteor strike' : before ? ' before the meteor came' : ' after the meteor strike'
    : acting ? ' during the rock fall' : before ? ' before the rocks came' : ' after the rock fall ended';
  if (kind === 'tornado') return acting ? ' during the tornado' : before ? ' before the tornado came' : ' after the tornado had passed';
  if (kind === 'snow') return acting ? ' during the snowstorm' : before ? ' before the snow came' : ' under the snow left on the bridge';
  return acting ? ' during the earthquake' : before ? ' before the earthquake began' : ' after the earthquake stopped';
}

export function buildContext(input: DiagnosisInput): Context {
  const { level, design, result, vehicles } = input;
  const road = levelRoad(level) ?? { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } };
  const positions = new Map<string, Vec2>();
  for (const a of anchorsWithPiers(level, design.piers)) positions.set(a.id, { x: a.x, y: a.y });
  for (const j of design.joints) positions.set(j.id, { x: j.x, y: j.y });

  const leadVehicle = vehicles.find((v) => v.state !== 'finished') ?? vehicles[0];
  const lead = { id: leadVehicle?.id ?? 'car', name: leadVehicle ? vehicleWord(leadVehicle.id) : 'vehicle' };

  const geometries = new Map<string, MemberGeometry>();
  for (const m of design.members) {
    const a = positions.get(m.a);
    const b = positions.get(m.b);
    if (!a || !b) continue;
    const [l, r] = a.x <= b.x ? [a, b] : [b, a];
    geometries.set(m.id, { id: m.id, a, b, length: hypot(b.x - a.x, b.y - a.y), rise: r.x - l.x > EPS ? (r.y - l.y) / (r.x - l.x) : null });
  }

  // The failure position in Force Analysis's terms (Conventions).
  let s: number | null = null;
  const f = result.failure;
  if (f && f.loadCase !== 'self-weight' && f.vehicleXRatio !== null) {
    const deck = deckFromDesign(level, design);
    const extent = deckExtent(deck);
    const travel = vehicleTravel(deck, levelVehicle(level));
    if (extent && travel > 0) {
      const front = road.start.x + f.vehicleXRatio * (road.end.x - road.start.x);
      s = Math.min(1, Math.max(0, (front - extent.start) / travel));
    }
  }

  let coverage: RoadCoverage | null = null;
  let mechanism: { unstable: boolean; free: string[] } | null = null;
  let state: DesignAnalysis | null = null;

  return {
    level,
    design,
    result,
    vehicles,
    road,
    positions,
    vehicleName: vehicleWord,
    lead,
    during: result.event ? duringEvent(result.event) : '',
    offBank: !!input.offBank,
    s,
    geometry: (id) => geometries.get(id),
    coverage: () => {
      if (coverage) return coverage;
      const spans = design.members
        .filter((m) => MATERIALS[m.material].deck)
        .flatMap((m) => {
          const g = geometries.get(m.id);
          return g ? [[Math.min(g.a.x, g.b.x), Math.max(g.a.x, g.b.x)] as [number, number]] : [];
        })
        .sort((p, q) => p[0] - q[0]);
      const merged: [number, number][] = [];
      for (const sp of spans) {
        const last = merged[merged.length - 1];
        if (last && sp[0] <= last[1] + EPS) last[1] = Math.max(last[1], sp[1]);
        else merged.push([...sp]);
      }
      const gaps: [number, number][] = [];
      for (let i = 0; i + 1 < merged.length; i++) gaps.push([merged[i][1], merged[i + 1][0]]);
      coverage = { merged, gaps, startsAt: merged[0]?.[0] ?? null, endsAt: merged[merged.length - 1]?.[1] ?? null };
      return coverage;
    },
    mechanism: () => {
      if (mechanism) return mechanism;
      const r = design.members.length ? solvePushing(level, design) : null;
      mechanism = r && !r.stable ? { unstable: true, free: [...r.freeNodes] } : { unstable: false, free: [] };
      return mechanism;
    },
    stateAtFailure: () => (state ??= analyseDesign(level, design, s === null ? { loadCase: 'self-weight' } : { loadCase: 'vehicle', s })),
  };
}
