// Analyse a game design under a load case: the bridge between the editor's data
// (level + design) and the static solver. DOM-free.
import type { Design } from '../../core/design';
import { anchorsWithPiers, type LevelSpec } from '../../core/level';
import { MATERIALS } from '../../core/materials';
import { VEHICLES, combinedVehicle, isVehicleId, type Vehicle } from '../../core/vehicles';
import { compressionCapacity, tensionCapacity } from './capacity';
import { envelope, type Governing } from './envelope';
import { solveTruss, type MemberForce, type Reaction, type TrussModel } from './solver';
import { vehicleNodeLoads, type DeckSegment } from './vehicle-loads';
import { hypot } from '../../core/trig';

export type LoadCase = 'self-weight' | 'vehicle' | 'envelope';

export interface DesignAnalysis {
  stable: boolean;
  freeJoints: string[];
  slack: string[];
  /** For 'envelope', each member's governing (higher-utilisation) extreme. */
  members: Record<string, MemberForce>;
  /** The single load state used for reactions and free body diagrams. */
  reactions: Record<string, Reaction>;
  appliedLoads: Record<string, { fx: number; fy: number }>;
  memberForces: Record<string, number>;
  /** Vehicle position for that state: the slider value, the critical position, or null for self-weight. */
  vehicleS: number | null;
  /** For 'envelope': the member or soil anchor that governs the critical position (AC-M5-28); otherwise null. */
  critical: Governing | null;
}

export function modelFromDesign(level: LevelSpec, design: Design): TrussModel {
  const anchors = anchorsWithPiers(level, design.piers);
  return {
    nodes: [...anchors.map((a) => ({ id: a.id, x: a.x, y: a.y })), ...design.joints.map((j) => ({ id: j.id, x: j.x, y: j.y }))],
    members: design.members.map((m) => ({ id: m.id, a: m.a, b: m.b, material: m.material })),
    supports: anchors.map((a) => ({
      node: a.id,
      x: a.support !== 'roller',
      y: true,
      type: a.type,
      ...(a.type === 'soil' && typeof a.capacity === 'number' ? { capacity: a.capacity } : {}),
    })),
    loads: [],
  };
}

/** Road members, as deck segments vehicles drive over. */
export function deckFromDesign(level: LevelSpec, design: Design): DeckSegment[] {
  const pos = new Map<string, { id: string; x: number; y: number }>();
  for (const a of anchorsWithPiers(level, design.piers)) pos.set(a.id, { id: a.id, x: a.x, y: a.y });
  for (const j of design.joints) pos.set(j.id, { id: j.id, x: j.x, y: j.y });
  return design.members.filter((m) => MATERIALS[m.material].deck).map((m) => ({ a: pos.get(m.a)!, b: pos.get(m.b)! }));
}

/** The level's vehicles as one load: a single vehicle, or a convoy with every axle spaced as they drive. */
export function levelVehicle(level: LevelSpec): Vehicle {
  const ids = (level.vehicles ?? []).filter(isVehicleId);
  return combinedVehicle((ids.length ? ids : (['car'] as const)).map((id) => VEHICLES[id]));
}

/**
 * `selfWeight: false` leaves the structure's own weight out of the envelope (default true). Validation uses it for the
 * strength heuristic, where a mesh's weight says nothing about the strongest design that could be built (M10).
 */
export function analyseDesign(level: LevelSpec, design: Design, opts: { loadCase: LoadCase; s?: number; selfWeight?: boolean }): DesignAnalysis {
  const model = modelFromDesign(level, design);
  const vehicle = levelVehicle(level);
  const deck = deckFromDesign(level, design);

  if (opts.loadCase === 'envelope') {
    const env = envelope(model, deck, vehicle, opts.selfWeight === undefined ? {} : { selfWeight: opts.selfWeight });
    const crit = env.critical?.result;
    if (!env.stable || (crit && !crit.stable)) {
      const r = solveTruss(model);
      return unstable(r.stable ? [] : r.freeNodes, r.slack);
    }
    if (!crit) return fromStatic(solveTruss(model), null);
    const base = fromStatic(crit, env.critical!.s);
    base.critical = { ...env.critical!.governing };
    const lengths = memberLengths(model);
    for (const m of model.members) {
      const e = env.members[m.id];
      const mat = MATERIALS[m.material];
      const tCap = tensionCapacity(mat);
      const cCap = compressionCapacity(mat, lengths.get(m.id)!);
      const uT = e.maxTension / tCap;
      const uC = cCap > 0 ? e.maxCompression / cCap : e.maxCompression > 0 ? Infinity : 0;
      if (base.members[m.id].state === 'slack' && e.maxTension === 0) continue;
      base.members[m.id] =
        uC > uT
          ? { force: -e.maxCompression, state: 'compression', capacity: cCap, utilisation: uC }
          : { force: e.maxTension, state: 'tension', capacity: tCap, utilisation: uT };
    }
    return base;
  }

  const s = opts.loadCase === 'vehicle' ? (opts.s ?? 0.5) : null;
  const live = s === null ? [] : vehicleNodeLoads(deck, vehicle, s).loads;
  return fromStatic(solveTruss({ ...model, loads: live }), s);
}

function unstable(freeJoints: string[], slack: string[]): DesignAnalysis {
  return { stable: false, freeJoints, slack, members: {}, reactions: {}, appliedLoads: {}, memberForces: {}, vehicleS: null, critical: null };
}

function fromStatic(r: ReturnType<typeof solveTruss>, s: number | null): DesignAnalysis {
  if (!r.stable) return unstable(r.freeNodes, r.slack);
  return {
    stable: true,
    freeJoints: [],
    slack: r.slack,
    members: { ...r.members },
    reactions: r.reactions,
    appliedLoads: r.appliedLoads,
    memberForces: Object.fromEntries(Object.entries(r.members).map(([id, m]) => [id, m.force])),
    vehicleS: s,
    critical: null,
  };
}

function memberLengths(model: TrussModel): Map<string, number> {
  const pos = new Map(model.nodes.map((n) => [n.id, n]));
  return new Map(
    model.members.map((m) => {
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      return [m.id, hypot(b.x - a.x, b.y - a.y)];
    }),
  );
}
