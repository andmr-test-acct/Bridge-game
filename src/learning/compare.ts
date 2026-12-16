// One pane of the compare view (M9, AC-M9-17): a design analysed under a load case, with the figures shown under it.
// DOM-free, offline. The member colours are Force Analysis's.
import { designCost, positionsOf, type Design } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { anchorsWithPiers, pierCost, waterText, type LevelSpec } from '../core/level';
import { MATERIALS, type MaterialId } from '../core/materials';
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
  /** The member a figure row names (utilisation, tension, compression), for highlighting it (AC-M13-18). */
  figureMembers: Record<string, string>;
}

/**
 * One design under a load case. For 'vehicle', `frontX` is where the front wheels are (clamped to this design's deck);
 * for 'envelope' the design's own critical position is used; 'self-weight' has no vehicle.
 */
export function compareFigures(level: LevelSpec, design: Design, loadCase: LoadCase, frontX: number | null, colourMode: 'scaled' | 'capacity' = 'scaled'): CompareFigures {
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
    return { stable: false, freeJoints: [...a.freeJoints], members: [], vehicle: null, s: null, critical: null, figures, figureMembers: {} };
  }

  const ids = Object.keys(a.members);
  const maxUtilisation = Math.max(0, ...Object.values(a.members).filter((m) => m.state !== 'slack').map((m) => m.utilisation));
  const members: CompareMember[] = ids.map((id) => {
    const m = a.members[id];
    return { id, state: m.state, force: m.force, capacity: m.capacity, utilisation: m.utilisation, colour: analysisColour(m.state, m.utilisation, colourMode === 'capacity' ? 1 : maxUtilisation), dashed: m.state === 'slack' };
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
  const figureMembers: Record<string, string> = {};
  if (critical?.kind === 'member') figureMembers.utilisation = critical.id;
  if (tension.id) figureMembers.tension = tension.id;
  if (compression.id) figureMembers.compression = compression.id;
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
  return { stable: true, freeJoints: [], members, vehicle: drawn, s: a.vehicleS, critical, figures, figureMembers };
}

// ---- Where your materials differ from the solution's (AC-M9-17, amended 2026-11-29) ----

/** One member of your design in the same place as a solution member, but of a different material. */
export interface MaterialDiff {
  yours: string;
  solution: string;
  yourMaterial: MaterialId;
  solutionMaterial: MaterialId;
}

export interface MaterialComparison {
  /** In your design's member order. */
  diffs: MaterialDiff[];
  /** How many of your members are in the same place as one of the solution's. */
  matched: number;
  /** Your design's cost minus the solution's, piers included, in whole dollars. */
  costDifference: number;
  /** The text of the materials line: the materials sentence, then the cost sentence. */
  line: string;
}

/** The same place as in M8's matching (AC-M8-13): both ends within 0.01 m, in either order. */
const SAME_PLACE = 0.01;
const ORDER: MaterialId[] = ['road', 'wood', 'steel', 'cable'];
const nameOf = (m: MaterialId) => MATERIALS[m].name.toLowerCase();

const totalCost = (level: LevelSpec, d: Design) => designCost(d, anchorsWithPiers(level, d.piers)) + pierCost(level, d.piers);

const pierCount = (n: number) => (n === 0 ? 'no pier' : n === 1 ? '1 pier' : `${n} piers`);

/** The metres of water at each of the slots, in order of x, as `waterText` says them; null if a slot has no depth (no riverbed). */
function depthsOf(level: LevelSpec, ids: string[]): string[] | null {
  const slots = ids.map((id) => (level.pierSlots ?? []).find((s) => s.id === id));
  if (slots.some((s) => !s || s.water === undefined)) return null;
  return slots.sort((a, b) => a!.x - b!.x).map((s) => waterText(s!.water!));
}
const listOf = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

/** The pier sentence, with its trailing space, or '' when there is nothing to say (AC-M13-18 and AC-M16-13). */
function pierSentence(level: LevelSpec, mine: string[], solution: string[]): string {
  const sameSet = mine.length === solution.length && mine.every((x) => solution.includes(x));
  if (sameSet) return '';
  if ((level.pierSlots?.length ?? 0) < 2) return solution.length > mine.length ? "The solution buys the pier; you haven't. " : "You've bought the pier; the solution doesn't. ";
  if (mine.length !== solution.length) return `The solution uses ${pierCount(solution.length)}; you use ${pierCount(mine.length)}. `;
  const theirs = depthsOf(level, solution);
  const yours = depthsOf(level, mine);
  if (!theirs || !yours) return solution.length === 1 ? "The solution's pier is in another place. " : "The solution's piers are in other places. ";
  if (solution.length === 1) {
    const [t, y] = [Number(theirs[0]), Number(yours[0])];
    if (t === y) return `The solution's pier is in the same depth of water (${theirs[0]} m), in another place. `;
    return `The solution's pier is in ${t < y ? 'shallower' : 'deeper'} water (${theirs[0]} m, not ${yours[0]} m). `;
  }
  return `The solution's piers are in ${listOf(theirs.map((d) => `${d} m`))} of water; yours are in ${listOf(yours.map((d) => `${d} m`))}. `;
}

export function materialComparison(level: LevelSpec, mine: Design, solution: Design): MaterialComparison {
  const pm = positionsOf(mine, anchorsWithPiers(level, mine.piers));
  const ps = positionsOf(solution, anchorsWithPiers(level, solution.piers));
  const close = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.y - b.y) <= SAME_PLACE + 1e-9;
  const diffs: MaterialDiff[] = [];
  let matched = 0;
  for (const m of mine.members) {
    const a = pm.get(m.a);
    const b = pm.get(m.b);
    if (!a || !b) continue;
    const s = solution.members.find((q) => {
      const c = ps.get(q.a);
      const d = ps.get(q.b);
      return !!c && !!d && ((close(a, c) && close(b, d)) || (close(a, d) && close(b, c)));
    });
    if (!s) continue;
    matched++;
    if (s.material !== m.material) diffs.push({ yours: m.id, solution: s.id, yourMaterial: m.material, solutionMaterial: s.material });
  }

  let first: string;
  if (!matched) first = "None of your members is in the same place as one of the solution's.";
  else if (!diffs.length) first = "Your members that match the solution's use the same materials.";
  else {
    // One clause per pair of materials, by descending count; ties in the order road, wood, steel, cable of your material.
    const groups = new Map<string, { yours: MaterialId; theirs: MaterialId; n: number }>();
    for (const d of diffs) {
      const key = `${d.yourMaterial}>${d.solutionMaterial}`;
      const g = groups.get(key) ?? { yours: d.yourMaterial, theirs: d.solutionMaterial, n: 0 };
      g.n++;
      groups.set(key, g);
    }
    const sorted = [...groups.values()].sort((p, q) => q.n - p.n || ORDER.indexOf(p.yours) - ORDER.indexOf(q.yours) || ORDER.indexOf(p.theirs) - ORDER.indexOf(q.theirs));
    first =
      sorted
        .map((g, i) =>
          i === 0
            ? `${g.n} ${g.n === 1 ? 'member uses' : 'members use'} ${nameOf(g.yours)} where the solution uses ${nameOf(g.theirs)}`
            : `${g.n} ${g.n === 1 ? 'uses' : 'use'} ${nameOf(g.yours)} where it uses ${nameOf(g.theirs)}`,
        )
        .join('; ') + '.';
  }

  const costDifference = Math.round(totalCost(level, mine) - totalCost(level, solution));
  // Piers (AC-M13-18, AC-M16-13): said before the cost sentence, when the designs differ in them.
  const pierClause = pierSentence(level, mine.piers ?? [], solution.piers ?? []);
  const second = costDifference === 0 ? 'Your design costs the same as the solution.' : `Your design costs ${money(Math.abs(costDifference))} ${costDifference > 0 ? 'more' : 'less'}.`;
  return { diffs, matched, costDifference, line: `${first} ${pierClause}${second}` };
}

/** The member of `to` in the same place as member `id` of `from` (both ends within 0.01 m, either order), or null. */
export function counterpartMember(level: LevelSpec, from: Design, to: Design, id: string): string | null {
  const pf = positionsOf(from, anchorsWithPiers(level, from.piers));
  const pt = positionsOf(to, anchorsWithPiers(level, to.piers));
  const m = from.members.find((q) => q.id === id);
  const a = m && pf.get(m.a);
  const b = m && pf.get(m.b);
  if (!a || !b) return null;
  const close = (p: Vec2, q: Vec2) => Math.hypot(p.x - q.x, p.y - q.y) <= SAME_PLACE + 1e-9;
  const hit = to.members.find((q) => {
    const c = pt.get(q.a);
    const d = pt.get(q.b);
    return !!c && !!d && ((close(a, c) && close(b, d)) || (close(a, d) && close(b, c)));
  });
  return hit?.id ?? null;
}
