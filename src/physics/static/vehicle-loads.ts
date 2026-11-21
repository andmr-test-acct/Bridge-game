// Vehicle wheel loads on the deck (REQUIREMENTS §4, §7.2).
//
// The deck runs from start = min x to end = max x of its segments. The vehicle
// drives left to right; travel = deck length + wheelbase; the front axle is at
// start + s × travel, so at s = 0 the vehicle is just before the deck and at s = 1
// just past it. A wheel at or beyond either end is on the approach road. A wheel on
// the deck shares its load between the two ends of the segment it is on, by linear
// interpolation in x.
import { wheelbase, type Vehicle } from '../../core/vehicles';
import { GRAVITY } from '../constants';
import type { Load } from './solver';

export interface DeckPoint {
  id: string;
  x: number;
  y: number;
}

export interface DeckSegment {
  a: DeckPoint;
  b: DeckPoint;
}

export interface VehicleLoads {
  loads: Load[];
  /** Weight (kN) carried by the bridge / by the approach roads. */
  onDeck: number;
  offDeck: number;
  /** Indices of wheels over a gap in the deck (no segment under them). */
  unsupported: number[];
}

export function deckExtent(deck: readonly DeckSegment[]): { start: number; end: number } | null {
  if (!deck.length) return null;
  const xs = deck.flatMap((s) => [s.a.x, s.b.x]);
  return { start: Math.min(...xs), end: Math.max(...xs) };
}

export function vehicleTravel(deck: readonly DeckSegment[], vehicle: Vehicle): number {
  const e = deckExtent(deck);
  return e ? e.end - e.start + wheelbase(vehicle) : 0;
}

/** x of the front axle at position s. */
export function frontAxleX(deck: readonly DeckSegment[], vehicle: Vehicle, s: number): number {
  const e = deckExtent(deck);
  return e ? e.start + s * vehicleTravel(deck, vehicle) : 0;
}

/** One axle's load on one deck joint (kN, downwards as negative fy). */
export interface WheelNodeLoad {
  axle: number;
  node: string;
  fy: number;
}

/**
 * Each axle's share of load on each deck joint at position s: a wheel on a deck
 * segment splits its weight between the segment's ends by distance.
 */
export function wheelNodeLoads(deck: readonly DeckSegment[], vehicle: Vehicle, s: number): WheelNodeLoad[] {
  return vehicleNodeLoadsDetailed(deck, vehicle, s).wheels;
}

export function vehicleNodeLoads(deck: readonly DeckSegment[], vehicle: Vehicle, s: number): VehicleLoads {
  const { wheels, ...rest } = vehicleNodeLoadsDetailed(deck, vehicle, s);
  const byNode = new Map<string, number>();
  for (const w of wheels) byNode.set(w.node, (byNode.get(w.node) ?? 0) - w.fy);
  const loads = [...byNode].filter(([, w]) => w > 0).map(([node, w]) => ({ node, fx: 0, fy: -w }));
  return { loads, ...rest };
}

function vehicleNodeLoadsDetailed(deck: readonly DeckSegment[], vehicle: Vehicle, s: number): Omit<VehicleLoads, 'loads'> & { wheels: WheelNodeLoad[] } {
  const weight = (vehicle.mass * GRAVITY) / 1000;
  const extent = deckExtent(deck);
  if (!extent) return { wheels: [], onDeck: 0, offDeck: weight, unsupported: [] };
  const front = frontAxleX(deck, vehicle, s);
  const wheels: WheelNodeLoad[] = [];
  let onDeck = 0;
  let offDeck = 0;
  const unsupported: number[] = [];

  vehicle.axles.forEach((axle, i) => {
    const w = weight * axle.share;
    const x = front - axle.offset;
    if (x <= extent.start || x >= extent.end) {
      offDeck += w;
      return;
    }
    const seg = deck.find((d) => Math.min(d.a.x, d.b.x) <= x && x <= Math.max(d.a.x, d.b.x) && d.a.x !== d.b.x);
    if (!seg) {
      unsupported.push(i);
      offDeck += w;
      return;
    }
    const t = (x - seg.a.x) / (seg.b.x - seg.a.x); // 0 at a, 1 at b
    if (1 - t > 0) wheels.push({ axle: i, node: seg.a.id, fy: -w * (1 - t) });
    if (t > 0) wheels.push({ axle: i, node: seg.b.id, fy: -w * t });
    onDeck += w;
  });

  return { wheels, onDeck, offDeck, unsupported };
}

/**
 * Where each wheel is, for drawing the vehicle: on the deck, a wheel sits on the
 * road surface; on an approach road (or over a gap) it sits at the height of the
 * nearest deck end.
 */
export function vehicleWheels(deck: readonly DeckSegment[], vehicle: Vehicle, s: number): { x: number; y: number }[] {
  const extent = deckExtent(deck);
  if (!extent) return [];
  const points = deck.flatMap((d) => [d.a, d.b]);
  const startPt = points.reduce((p, q) => (q.x < p.x ? q : p));
  const endPt = points.reduce((p, q) => (q.x > p.x ? q : p));
  const front = frontAxleX(deck, vehicle, s);
  return vehicle.axles.map((axle) => {
    const x = front - axle.offset;
    const seg = deck.find((d) => Math.min(d.a.x, d.b.x) <= x && x <= Math.max(d.a.x, d.b.x) && d.a.x !== d.b.x);
    if (seg && x > extent.start && x < extent.end) {
      const t = (x - seg.a.x) / (seg.b.x - seg.a.x);
      return { x, y: seg.a.y + t * (seg.b.y - seg.a.y) };
    }
    return { x, y: Math.abs(x - startPt.x) <= Math.abs(x - endPt.x) ? startPt.y : endPt.y };
  });
}

/**
 * Where the vehicle is at position s, in the failure banner's terms (AC-M5-29): its front wheels as a share of the road
 * over the gap. Once the front wheels are past the far bank, the rear wheels' share instead.
 */
export function frontWheelsText(road: { start: { x: number }; end: { x: number } }, deck: readonly DeckSegment[], vehicle: Vehicle, s: number): string {
  const span = road.end.x - road.start.x;
  if (!(span > 0)) return '';
  const front = frontAxleX(deck, vehicle, s);
  const pct = (x: number) => `${Math.round(Math.min(1, Math.max(0, (x - road.start.x) / span)) * 100)}%`;
  if (front <= road.end.x + 1e-9) return `front wheels ${pct(front)} across`;
  return `front wheels past the far bank, rear wheels ${pct(front - wheelbase(vehicle))} across`;
}
