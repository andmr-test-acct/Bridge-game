// One pane of the compare view (M9, AC-M9-17): a design analysed under a load case, with the figures shown under it.
// DOM-free, offline. The member colours are Force Analysis's.
import { designCost, type Design } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { anchorsWithPiers, pierCost, type LevelSpec } from '../core/level';
import { analyseDesign, deckFromDesign, levelVehicle, modelFromDesign, type LoadCase } from '../physics/static/analyse';
import { envelope, type Governing } from '../physics/static/envelope';
import { deckExtent, frontAxleX, vehicleTravel, vehicleWheels } from '../physics/static/vehicle-loads';
import { analysisColour } from '../render/analysis-colours';
import { kn, pct } from './format';
import { reactionText } from './why';

export const UNSTABLE_FIGURE = 'Unstable — add bracing';

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

export interface CompareMember {
  id: string;
  state: 'tension' | 'compression' | 'slack';
  force: number;
  capacity: number;
  utilisation: number;
  colour: string;
  dashed: boolean;
}

export interface CompareFigures {
  stable: boolean;
  freeJoints: string[];
  members: CompareMember[];
  /** The vehicle as drawn (vehicle and worst-case load cases), with its front axle's x. */
  vehicle: null | { wheels: Vec2[]; frontX: number };
  /** The slider value the vehicle is at, for the vehicle and worst-case load cases. */
  s: number | null;
  critical: Governing | null;
  /** Keyed as the compare rows: cost, members, utilisation, tension, compression, reaction-{id} (or `unstable`). */
  figures: Record<string, string>;
}

/**
 * One design under a load case. For 'vehicle', `frontX` is where the front wheels are (clamped to this design's deck);
 * for 'envelope' the design's own critical position is used; 'self-weight' has no vehicle.
 */
export function compareFigures(level: LevelSpec, design: Design, loadCase: LoadCase, frontX: number | null): CompareFigures {
  const deck = deckFromDesign(level, design);
  const vehicle = levelVehicle(level);
  const extent = deckExtent(deck);
  const travel = vehicleTravel(deck, vehicle);
  const s = loadCase === 'vehicle' ? (extent && travel > 0 && frontX !== null ? Math.min(1, Math.max(0, (frontX - extent.start) / travel)) : 0) : undefined;
  const a = analyseDesign(level, design, { loadCase, ...(s === undefined ? {} : { s }) });

  const cost = designCost(design, anchorsWithPiers(level, design.piers)) + pierCost(level, design.piers);
  const figures: Record<string, string> = { cost: money(cost), members: String(design.members.length) };
  if (!a.stable) {
    figures.unstable = UNSTABLE_FIGURE;
    return { stable: false, freeJoints: [...a.freeJoints], members: [], vehicle: null, s: null, critical: null, figures };
  }

  const ids = Object.keys(a.members);
  const maxUtilisation = Math.max(0, ...Object.values(a.members).filter((m) => m.state !== 'slack').map((m) => m.utilisation));
  const members: CompareMember[] = ids.map((id) => {
    const m = a.members[id];
    return { id, state: m.state, force: m.force, capacity: m.capacity, utilisation: m.utilisation, colour: analysisColour(m.state, m.utilisation, maxUtilisation), dashed: m.state === 'slack' };
  });

  // The most tension and compression: over the sweep for the worst case, else in this state.
  let tension = { id: '', value: 0 };
  let compression = { id: '', value: 0 };
  if (loadCase === 'envelope') {
    const env = envelope(modelFromDesign(level, design), deck, vehicle);
    for (const [id, e] of Object.entries(env.members)) {
      if (e.maxTension > tension.value) tension = { id, value: e.maxTension };
      if (e.maxCompression > compression.value) compression = { id, value: e.maxCompression };
    }
  } else {
    for (const m of members) {
      if (m.force > tension.value) tension = { id: m.id, value: m.force };
      if (-m.force > compression.value) compression = { id: m.id, value: -m.force };
    }
  }

  // The highest utilisation: a member or a soil anchor.
  let critical: Governing | null = a.critical ? { ...a.critical } : null;
  if (!critical) {
    for (const m of members) if (m.state !== 'slack' && (!critical || m.utilisation > critical.utilisation)) critical = { kind: 'member', id: m.id, utilisation: m.utilisation };
    for (const [id, r] of Object.entries(a.reactions)) if (r.utilisation !== null && (!critical || r.utilisation > critical.utilisation)) critical = { kind: 'anchor', id, utilisation: r.utilisation };
  }

  figures.utilisation = critical ? `${critical.kind === 'anchor' ? 'soil anchor' : 'member'} ${critical.id} at ${pct(critical.utilisation)}%` : 'none';
  figures.tension = tension.id ? `member ${tension.id}, ${kn(tension.value)} kN` : 'none';
  figures.compression = compression.id ? `member ${compression.id}, ${kn(compression.value)} kN` : 'none';
  for (const anchor of anchorsWithPiers(level, design.piers)) {
    const r = a.reactions[anchor.id];
    if (r) figures[`reaction-${anchor.id}`] = reactionText(anchor.id, r.fx, r.fy).replace(/\.$/, '');
  }

  let drawn: CompareFigures['vehicle'] = null;
  if (a.vehicleS !== null && loadCase !== 'self-weight' && deck.length) {
    drawn = { wheels: vehicleWheels(deck, vehicle, a.vehicleS).map((w) => ({ x: w.x, y: w.y })), frontX: frontAxleX(deck, vehicle, a.vehicleS) };
  }
  return { stable: true, freeJoints: [], members, vehicle: drawn, s: a.vehicleS, critical, figures };
}
