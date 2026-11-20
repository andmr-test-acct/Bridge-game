// Vehicles in Test mode (REQUIREMENTS §5, §7.2): driven at a set speed along the
// road, with every wheel resting on road members (or the approach roads). DOM-free.
//
// While driving, the vehicle is kinematic along x: it moves at its speed unless a
// wheel would climb road steeper than MAX_GRADE, or it would run into the vehicle
// ahead. Each wheel sits on the road surface and pushes down on it with its share
// of the vehicle's weight.
//
// It leaves the road (AC-M5-23) when a wheel has no road under it, or when the road
// under it tilts more than MAX_TILT between its front and rear wheels (only a
// collapsing deck does that). It then stops driving and stops loading the bridge,
// and from then on is one rigid body:
//   - if its centre of mass is over an approach road it hangs: it tips about its
//     wheel on that road until its underside rests on the bank's edge, and stays;
//   - otherwise it falls into the gap in one piece.
import { CONVOY_GAP, wheelbase, type Vehicle } from '../../core/vehicles';

export { CONVOY_GAP };

export const DEFAULT_SPEED = 3; // m/s
/** Steepest uphill road a vehicle can climb (rise over run). */
export const MAX_GRADE = 0.25;
/** Tilt between front and rear wheels (rise over run) beyond which the vehicle has left the road. */
export const MAX_TILT = 0.3;
/** Front axle starts this far before the start of the road over the gap (m). */
export const START_GAP = 1;
/** Finished once the rearmost wheel is this far past the end of the road over the gap (m). */
export const FINISH_PAST = 1;
/** Closest a following vehicle gets to the one ahead (rear axle to front axle, m). */
export const FOLLOW_GAP = 1;
/** Height of the underside above the road (m); a hanging vehicle rests on the edge with it. */
export const CLEARANCE = 0.3;
/** A wheel keeps to a surface within this height of where it was (m). */
const CONTACT_REACH = 0.5;
/** Steepest a hanging vehicle tips (rad). */
const MAX_HANG_ANGLE = 1.2;
/** How fast a hanging vehicle tips onto the edge (rad/s). */
const TIP_RATE = 1.5;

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

export type VehicleState = 'driving' | 'finished' | 'hanging' | 'falling';

/** How a vehicle that has left the road moves: tipping about a wheel, or dropping. */
interface OffRoad {
  /** The wheel it pivots on (hanging) and its position. */
  pivot: number;
  at: Vec2;
  /** Current and resting tilt (rad, + turns the free end down). */
  angle: number;
  rest: number;
  /** Direction from the pivot wheel to the free end along the vehicle: +1 forward, −1 back. */
  side: 1 | -1;
  /** Falling: vertical speed (m/s). */
  vy: number;
}

export class DrivenVehicle {
  /** x of the front axle. */
  front: number;
  readonly wheelX: number[];
  readonly wheelY: number[];
  state: VehicleState = 'driving';
  /** Furthest front-axle position that counted as progress, and when (for stalling). */
  progressX: number;
  progressTime = 0;
  private off: OffRoad | null = null;

  constructor(
    readonly spec: Vehicle,
    readonly speed: number,
    front: number,
    y: number,
  ) {
    this.front = front;
    this.progressX = front;
    this.wheelX = spec.axles.map((a) => front - a.offset);
    this.wheelY = spec.axles.map(() => y);
  }

  get finished(): boolean {
    return this.state === 'finished';
  }

  get fallen(): boolean {
    return this.state === 'hanging' || this.state === 'falling';
  }

  get rear(): number {
    return this.front - wheelbase(this.spec);
  }

  wheels(): Vec2[] {
    return this.spec.axles.map((_, i) => ({ x: this.wheelX[i], y: this.wheelY[i] }));
  }

  /**
   * Advance by h seconds. `maxFront` keeps it behind the vehicle ahead. Returns the
   * loads its wheels put on road members.
   */
  step(h: number, road: Road, gravity: number, maxFront = Infinity): WheelLoad[] {
    if (this.state === 'hanging' || this.state === 'falling') {
      this.moveOffRoad(h, gravity);
      return [];
    }
    if (this.state === 'driving') {
      const proposed = Math.min(this.front + this.speed * h, Math.max(this.front, maxFront));
      if (proposed > this.front && !this.tooSteep(proposed, road)) this.front = proposed;
    } else {
      this.front += this.speed * h; // finished: drive on along the approach road
    }

    const axles = this.spec.axles;
    const surfaces: (Surface | null)[] = axles.map((a, i) => nearest(road.surfaces(this.front - a.offset), this.wheelY[i]));
    for (let i = 0; i < axles.length; i++) this.wheelX[i] = this.front - axles[i].offset;
    if (this.state === 'finished') {
      surfaces.forEach((s, i) => s && (this.wheelY[i] = s.y));
      return [];
    }

    // Leave the road: a wheel with nothing under it, or a deck tilting away beneath it.
    const last = axles.length - 1;
    const missing = surfaces.findIndex((s) => !s);
    const tilt = missing < 0 && last > 0 ? (surfaces[0]!.y - surfaces[last]!.y) / (this.wheelX[0] - this.wheelX[last]) : 0;
    if (missing >= 0 || Math.abs(tilt) > MAX_TILT) {
      this.leaveRoad(road, surfaces);
      return [];
    }

    const loads: WheelLoad[] = [];
    const weight = this.spec.mass * gravity;
    surfaces.forEach((s, i) => {
      this.wheelY[i] = s!.y;
      if (s!.segment >= 0) loads.push({ segment: s!.segment, t: s!.t, weight: weight * axles[i].share });
    });
    if (this.rear >= road.end.x + FINISH_PAST) this.state = 'finished';
    return loads;
  }

  /** Would a wheel be on road steeper than MAX_GRADE at this front position? */
  private tooSteep(front: number, road: Road): boolean {
    return this.spec.axles.some((axle, i) => {
      const s = nearest(road.surfaces(front - axle.offset), this.wheelY[i]);
      return !!s && s.slope > MAX_GRADE;
    });
  }

  /** Off the road: hang from the bank if the centre of mass is over an approach road, else fall. */
  private leaveRoad(road: Road, surfaces: (Surface | null)[]): void {
    const axles = this.spec.axles;
    const last = axles.length - 1;
    const com = axles.reduce((sum, a, i) => sum + a.share * this.wheelX[i], 0);
    // Keep the wheels where they were last on the road, in a straight line.
    const onApproach = (i: number) => surfaces[i]?.segment === -1;
    let pivot = -1;
    let edge = 0;
    let side: 1 | -1 = 1;
    if (com <= road.start.x && onApproach(last)) {
      pivot = last; // rear wheel on the near bank; the nose tips down over the edge
      edge = road.start.x;
      side = 1;
    } else if (com >= road.end.x && onApproach(0)) {
      pivot = 0; // front wheel on the far bank; the tail tips down
      edge = road.end.x;
      side = -1;
    }
    const dx = this.wheelX[0] - this.wheelX[last];
    const angle = Math.atan2(this.wheelY[last] - this.wheelY[0], dx); // + when the nose is lower
    if (pivot >= 0) {
      const at = { x: this.wheelX[pivot], y: surfaces[pivot]!.y };
      const reach = Math.max(1e-3, Math.abs(edge - at.x));
      const rest = Math.min(MAX_HANG_ANGLE, Math.atan2(CLEARANCE, reach));
      const current = side === 1 ? angle : -angle;
      this.off = { pivot, at, angle: Math.max(0, current), rest: Math.max(rest, current), side, vy: 0 };
      this.state = 'hanging';
      this.placeRigid();
    } else {
      // Fall in one piece: straighten to the wheelbase along the current line, then drop.
      const len = Math.hypot(dx, this.wheelY[0] - this.wheelY[last]);
      const scale = len > 0 ? wheelbase(this.spec) / len : 1;
      const cx = this.wheelX[last];
      const cy = this.wheelY[last];
      for (let i = 0; i < axles.length; i++) {
        this.wheelX[i] = cx + (this.wheelX[i] - cx) * scale;
        this.wheelY[i] = cy + (this.wheelY[i] - cy) * scale;
      }
      this.off = { pivot: last, at: { x: cx, y: cy }, angle: 0, rest: 0, side: 1, vy: 0 };
      this.state = 'falling';
    }
  }

  private moveOffRoad(h: number, gravity: number): void {
    const off = this.off!;
    if (this.state === 'falling') {
      off.vy -= gravity * h;
      for (let i = 0; i < this.wheelY.length; i++) this.wheelY[i] += off.vy * h;
      return;
    }
    if (off.angle < off.rest) {
      off.angle = Math.min(off.rest, off.angle + TIP_RATE * h);
      this.placeRigid();
    }
  }

  /** Hanging: wheels in a straight line from the pivot wheel, tilted by `angle`. */
  private placeRigid(): void {
    const off = this.off!;
    const axles = this.spec.axles;
    const pivotOffset = axles[off.pivot].offset;
    // Ahead of the pivot goes down for side +1 (nose down); behind it goes down for side −1 (tail down).
    for (let i = 0; i < axles.length; i++) {
      const along = pivotOffset - axles[i].offset; // + ahead of the pivot
      this.wheelX[i] = off.at.x + along * Math.cos(off.angle);
      this.wheelY[i] = off.at.y - off.side * along * Math.sin(off.angle);
    }
  }

  /** Record progress at `time`; true if it has made none for `stallSeconds`. */
  checkStall(time: number, stallSeconds: number): boolean {
    if (this.front >= this.progressX + 0.1) {
      this.progressX = this.front;
      this.progressTime = time;
    }
    return this.state === 'driving' && time - this.progressTime >= stallSeconds - 1e-9;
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
