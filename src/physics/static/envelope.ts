// Worst-case envelope (REQUIREMENTS §4): sweep the vehicle across the deck in
// steps of at most `step` metres and keep each member's largest tension and
// compression. One factorisation is reused for every position; a full solve is
// only needed when a cable changes between slack and taut.
import { MATERIALS, type MaterialTable } from '../../core/materials';
import type { Vehicle } from '../../core/vehicles';
import { compressionCapacity, tensionCapacity } from './capacity';
import { forcesWithSystem, solveTruss, totalLoads, TrussSystem, type StaticResult, type TrussModel } from './solver';
import { deckExtent, frontAxleX, vehicleNodeLoads, vehicleTravel, type DeckSegment } from './vehicle-loads';

export interface EnvelopeResult {
  positions: { s: number; frontX: number }[];
  members: Record<string, { maxTension: number; maxCompression: number }>;
  /** False if the structure is a mechanism at some position. */
  stable: boolean;
  /** Position (s) and full result where the highest member utilisation occurs. */
  critical: { s: number; result: StaticResult } | null;
}

export interface EnvelopeOptions {
  step?: number;
  selfWeight?: boolean;
  materials?: MaterialTable;
}

export function sweepPositions(deck: readonly DeckSegment[], vehicle: Vehicle, step = 0.1): { s: number; frontX: number }[] {
  const travel = vehicleTravel(deck, vehicle);
  if (!deckExtent(deck) || travel <= 0) return [{ s: 0, frontX: 0 }];
  const n = Math.max(1, Math.ceil(travel / step - 1e-9));
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i === n ? 1 : i / n;
    return { s, frontX: frontAxleX(deck, vehicle, s) };
  });
}

export function envelope(model: TrussModel, deck: readonly DeckSegment[], vehicle: Vehicle, opts: EnvelopeOptions = {}): EnvelopeResult {
  const materials = opts.materials ?? MATERIALS;
  const solveOpts = { selfWeight: opts.selfWeight ?? true, materials };
  const base = totalLoads(model, solveOpts);
  const positions = sweepPositions(deck, vehicle, opts.step ?? 0.1);
  const members: EnvelopeResult['members'] = Object.fromEntries(model.members.map((m) => [m.id, { maxTension: 0, maxCompression: 0 }]));

  // Capacities per member, for tracking the critical position cheaply.
  const nodes = new Map(model.nodes.map((n) => [n.id, n]));
  const caps = new Map(
    model.members.map((m) => {
      const a = nodes.get(m.a)!;
      const b = nodes.get(m.b)!;
      const mat = materials[m.material];
      return [m.id, { t: tensionCapacity(mat), c: compressionCapacity(mat, Math.hypot(b.x - a.x, b.y - a.y)) }];
    }),
  );

  // Reuse one factorisation for the active set found under dead load.
  const dead = solveTruss(model, solveOpts);
  let sys: TrussSystem | null = null;
  if (dead.stable) {
    sys = new TrussSystem(model, materials, new Set(model.members.filter((m) => !dead.slack.includes(m.id)).map((m) => m.id)));
    if (!sys.factor()) sys = null;
  }

  let stable = true;
  let worst = -1;
  let worstS: number | null = null;
  for (const p of positions) {
    const live = vehicleNodeLoads(deck, vehicle, p.s).loads;
    let forces: Map<string, number> | null = sys ? (forcesWithSystem(sys, [...base, ...live])?.forces ?? null) : null;
    if (!forces) {
      const r = solveTruss({ ...model, loads: [...model.loads, ...live] }, solveOpts);
      if (!r.stable) {
        stable = false;
        continue;
      }
      forces = new Map(Object.entries(r.members).map(([id, m]) => [id, m.force]));
    }
    for (const [id, f] of forces) {
      const e = members[id];
      if (f > e.maxTension) e.maxTension = f;
      if (-f > e.maxCompression) e.maxCompression = -f;
      const cap = caps.get(id)!;
      const util = f >= 0 ? f / cap.t : cap.c > 0 ? -f / cap.c : Infinity;
      if (util > worst) {
        worst = util;
        worstS = p.s;
      }
    }
  }

  let critical: EnvelopeResult['critical'] = null;
  if (worstS !== null) {
    const live = vehicleNodeLoads(deck, vehicle, worstS).loads;
    critical = { s: worstS, result: solveTruss({ ...model, loads: [...model.loads, ...live] }, solveOpts) };
  }
  return { positions, members, stable, critical };
}
