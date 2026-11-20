// Vehicles in Test mode (REQUIREMENTS §7.2): driven at a set speed along the road,
// wheels resting on road members (or the approach roads), falling where there is
// no road under them. DOM-free.
//
// The vehicle is kinematic along x: it moves at its speed unless a wheel would
// climb road steeper than MAX_GRADE, or it would run into the vehicle ahead.
// Each wheel in contact sits on the road surface and pushes down on it with its
// share of the vehicle's weight; a wheel with no road under it falls freely and
// lands again if it meets road from above.
import { wheelbase, type Vehicle } from '../../core/vehicles';

export const DEFAULT_SPEED = 3; // m/s
/** Steepest uphill road a vehicle can climb (rise over run). */
export const MAX_GRADE = 0.25;
/** Front axle starts this far before the start of the road over the gap (m). */
export const START_GAP = 1;
/** Finished once the rearmost wheel is this far past the end of the road over the gap (m). */
export const FINISH_PAST = 1;
/** Fallen once a wheel is this far below the lower end of the road over the gap (m). */
export const FALL_DEPTH = 2;
/** Space between one vehicle's rear axle and the next one's front axle at the start (m). */
export const CONVOY_GAP = 3;
/** Closest a following vehicle gets to the one ahead (rear axle to front axle, m). */
export const FOLLOW_GAP = 1;
/** A wheel in contact keeps to a surface within this height of where it was (m). */
const CONTACT_REACH = 0.5;

export interface Vec2 {
  x: number;
  y: number;
}

/** A road surface under a wheel. `segment` is a road member index, or -1 for an approach road. */
export interface Surface {
  y: number;
  /** Rise over run in the direction of travel (+x). */
  slope: number;
  segment: number;
  /** Position along the segment: 0 at its first end, 1 at its second. */
  t: number;
}

export interface Road {
  /** Where the approach roads meet the bridge: level road for x ≤ start.x and x ≥ end.x. */
  start: Vec2;
  end: Vec2;
  /** Surfaces at x (approach road or intact road members). */
  surfaces(x: number): Surface[];
}

/** One wheel pressing on a road member: `weight` (N) split (1 − t) / t between its ends. */
export interface WheelLoad {
  segment: number;
  t: number;
  weight: number;
}

export function fallLevel(road: Road): number {
  return Math.min(road.start.y, road.end.y) - FALL_DEPTH;
}

export class DrivenVehicle {
  /** x of the front axle. */
  front: number;
  readonly wheelY: number[];
  private readonly wheelVy: number[];
  private readonly contact: boolean[];
  finished = false;
  fallen = false;
  /** Furthest front-axle position that counted as progress, and when (for stalling). */
  progressX: number;
  progressTime = 0;

  constructor(
    readonly spec: Vehicle,
    readonly speed: number,
    front: number,
    y: number,
  ) {
    this.front = front;
    this.progressX = front;
    this.wheelY = spec.axles.map(() => y);
    this.wheelVy = spec.axles.map(() => 0);
    this.contact = spec.axles.map(() => true);
  }

  get rear(): number {
    return this.front - wheelbase(this.spec);
  }

  wheelX(i: number): number {
    return this.front - this.spec.axles[i].offset;
  }

  wheels(): Vec2[] {
    return this.spec.axles.map((_, i) => ({ x: this.wheelX(i), y: this.wheelY[i] }));
  }

  /**
   * Advance by h seconds. `maxFront` keeps it behind the vehicle ahead. Returns the
   * loads its wheels put on road members.
   */
  step(h: number, road: Road, gravity: number, maxFront = Infinity): WheelLoad[] {
    const axles = this.spec.axles;
    if (!this.fallen) {
      const proposed = Math.min(this.front + this.speed * h, Math.max(this.front, maxFront));
      if (proposed > this.front && !this.tooSteep(proposed, road)) this.front = proposed;
    }

    const loads: WheelLoad[] = [];
    const weight = this.spec.mass * gravity;
    for (let i = 0; i < axles.length; i++) {
      const x = this.wheelX(i);
      const y = this.wheelY[i];
      const candidates = road.surfaces(x);
      let s: Surface | null = null;
      if (this.contact[i]) {
        s = nearest(candidates, y);
        if (!s) {
          this.contact[i] = false;
          this.wheelVy[i] = 0;
        }
      }
      if (!this.contact[i]) {
        this.wheelVy[i] -= gravity * h;
        const next = y + this.wheelVy[i] * h;
        s = landing(candidates, y, next);
        if (s) {
          this.contact[i] = true;
          this.wheelVy[i] = 0;
        } else {
          this.wheelY[i] = next;
        }
      }
      if (s) {
        this.wheelY[i] = s.y;
        if (s.segment >= 0 && !this.finished) loads.push({ segment: s.segment, t: s.t, weight: weight * axles[i].share });
      }
    }

    if (!this.fallen && this.wheelY.some((wy) => wy < fallLevel(road))) this.fallen = true;
    if (!this.fallen && this.rear >= road.end.x + FINISH_PAST) this.finished = true;
    return loads;
  }

  /** Would a wheel in contact be on road steeper than MAX_GRADE at this front position? */
  private tooSteep(front: number, road: Road): boolean {
    return this.spec.axles.some((axle, i) => {
      if (!this.contact[i]) return false;
      const s = nearest(road.surfaces(front - axle.offset), this.wheelY[i]);
      return !!s && s.slope > MAX_GRADE;
    });
  }

  /** Record progress at `time`; true if it has made none for `stallSeconds`. */
  checkStall(time: number, stallSeconds: number): boolean {
    if (this.front >= this.progressX + 0.1) {
      this.progressX = this.front;
      this.progressTime = time;
    }
    return !this.finished && !this.fallen && time - this.progressTime >= stallSeconds - 1e-9;
  }
}

/** The surface closest in height to y, if one is within reach. */
function nearest(candidates: Surface[], y: number): Surface | null {
  let best: Surface | null = null;
  for (const c of candidates) {
    if (Math.abs(c.y - y) > CONTACT_REACH) continue;
    if (!best || Math.abs(c.y - y) < Math.abs(best.y - y)) best = c;
  }
  return best;
}

/** The highest surface a wheel falling from `from` to `to` passes through. */
function landing(candidates: Surface[], from: number, to: number): Surface | null {
  let best: Surface | null = null;
  for (const c of candidates) {
    if (c.y > from + 1e-9 || c.y < to) continue;
    if (!best || c.y > best.y) best = c;
  }
  return best;
}

/** Vehicles in convoy order: each starts CONVOY_GAP behind the one ahead, the first START_GAP before the road. */
export function convoy(specs: readonly { vehicle: Vehicle; speed?: number }[], road: Road): DrivenVehicle[] {
  const out: DrivenVehicle[] = [];
  let front = road.start.x - START_GAP;
  for (const s of specs) {
    out.push(new DrivenVehicle(s.vehicle, s.speed ?? DEFAULT_SPEED, front, road.start.y));
    front -= wheelbase(s.vehicle) + CONVOY_GAP;
  }
  return out;
}
