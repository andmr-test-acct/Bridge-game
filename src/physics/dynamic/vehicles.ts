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
//   - otherwise it falls into the gap in one piece: a rigid body whose wheels and
//     body can't pass through the rock (AC-M5-25), so it tips over an edge rather
//     than sinking through the bank.
import { CONVOY_GAP, wheelbase, type Vehicle } from '../../core/vehicles';
import { LETS_GO } from '../events/tornado';
import { Terrain } from './terrain';
import { atan2, cos, hypot, sin } from '../../core/trig';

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
/** Top of a vehicle's body above its wheel line (m). Its underside is at CLEARANCE. */
export const BODY_TOP = 1;
/** Friction between a falling vehicle's body and the rock it scrapes on. */
const ROCK_FRICTION = 0.5;
/** Its wheels roll: only a little resistance (rolling, not sliding). */
const ROLLING_FRICTION = 0.03;
/** Contact passes per substep for a falling vehicle. */
const CONTACT_PASSES = 4;
const NO_TERRAIN = new Terrain([]);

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
  /** x of the goal flag: a vehicle has finished when its rearmost wheel passes it. */
  goalX: number;
  /** Surfaces at x (approach road or intact road members). */
  surfaces(x: number): Surface[];
}

/** One wheel pressing on a road member: `weight` (N) split (1 − t) / t between its ends. */
export interface WheelLoad {
  segment: number;
  t: number;
  weight: number;
}

export type VehicleState = 'driving' | 'finished' | 'hanging' | 'falling' | 'taken';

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

/** Where the rock touches a falling vehicle, the way out, and the friction there. */
interface Contact {
  x: number;
  y: number;
  nx: number;
  ny: number;
  depth: number;
  friction: number;
}

/** A falling vehicle as a rigid body: centre of mass, heading, and their speeds. */
interface Body {
  cx: number;
  cy: number;
  /** Direction from rear to front wheel (rad). */
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  /** Each wheel's distance ahead of the centre of mass, along the vehicle (m). */
  along: number[];
  /** The rear wheel's (m). */
  rearAlong: number;
  mass: number;
  inertia: number;
}

export class DrivenVehicle {
  /** x of the front axle. */
  front: number;
  readonly wheelX: number[];
  readonly wheelY: number[];
  state: VehicleState = 'driving';
  /** It didn't move forward on its last step: held up, or off the road. */
  still = false;
  /** Indices of the road members under its wheels when it left the road (M9, SimResult.leftRoad). */
  leftOn: number[] = [];
  /** Furthest front-axle position that counted as progress, and when (for stalling). */
  progressX: number;
  progressTime = 0;
  private lastLoads: WheelLoad[] = [];
  private takenFor = 0;
  private off: OffRoad | null = null;
  private body: Body | null = null;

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
  step(h: number, road: Road, gravity: number, maxFront = Infinity, terrain: Terrain = NO_TERRAIN): WheelLoad[] {
    if (this.state === 'taken') {
      this.takenFor += h;
      const share = Math.max(0, 1 - this.takenFor / LETS_GO);
      return share > 0 ? this.lastLoads.map((w) => ({ ...w, weight: w.weight * share })) : [];
    }
    if (this.state === 'falling') {
      this.fall(h, gravity, terrain);
      return [];
    }
    if (this.state === 'hanging') {
      this.tip(h);
      return [];
    }
    if (this.state === 'driving') {
      const proposed = Math.min(this.front + this.speed * h, Math.max(this.front, maxFront));
      this.still = !(proposed > this.front) || this.tooSteep(proposed, road);
      if (!this.still) this.front = proposed;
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
    if (missing >= 0 || Math.abs(tilt) > MAX_TILT || this.grounded(terrain, surfaces)) {
      this.leaveRoad(road, surfaces);
      return [];
    }

    const loads: WheelLoad[] = [];
    const weight = this.spec.mass * gravity;
    surfaces.forEach((s, i) => {
      this.wheelY[i] = s!.y;
      if (s!.segment >= 0) loads.push({ segment: s!.segment, t: s!.t, weight: weight * axles[i].share });
    });
    if (this.rear >= road.goalX) this.state = 'finished';
    this.lastLoads = loads;
    return loads;
  }

  /** Has a rock corner reached the underside between the wheels (a deck dropping away from the bank)? */
  private grounded(terrain: Terrain, surfaces: (Surface | null)[]): boolean {
    if (terrain.empty) return false;
    const last = this.spec.axles.length - 1;
    const rx = this.wheelX[last];
    const ry = surfaces[last]!.y;
    const dx = this.wheelX[0] - rx;
    const dy = surfaces[0]!.y - ry;
    const len = hypot(dx, dy);
    if (len === 0) return false;
    const ux = dx / len;
    const uy = dy / len;
    return terrain.corners().some((q) => {
      const s = (q.x - rx) * ux + (q.y - ry) * uy;
      const up = -(q.x - rx) * uy + (q.y - ry) * ux;
      return s > 0 && s < len && up >= CLEARANCE && up < BODY_TOP;
    });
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
    this.still = true;
    this.leftOn = [...new Set(surfaces.flatMap((s) => (s && s.segment >= 0 ? [s.segment] : [])))];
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
    const angle = atan2(this.wheelY[last] - this.wheelY[0], dx); // + when the nose is lower
    if (pivot >= 0) {
      const at = { x: this.wheelX[pivot], y: surfaces[pivot]!.y };
      const reach = Math.max(1e-3, Math.abs(edge - at.x));
      const rest = Math.min(MAX_HANG_ANGLE, atan2(CLEARANCE, reach));
      const current = side === 1 ? angle : -angle;
      this.off = { pivot, at, angle: Math.max(0, current), rest: Math.max(rest, current), side, vy: 0 };
      this.state = 'hanging';
      this.placeRigid();
    } else {
      // Fall in one piece: a rigid body along the current wheel line, starting at rest.
      const angleRearToFront = atan2(this.wheelY[0] - this.wheelY[last], dx);
      const dist = axles.map((a) => wheelbase(this.spec) - a.offset); // ahead of the rear wheel
      const comAlong = axles.reduce((sum, a, i) => sum + a.share * dist[i], 0);
      const along = dist.map((d) => d - comAlong);
      const ux = cos(angleRearToFront);
      const uy = sin(angleRearToFront);
      const radius2 = axles.reduce((sum, a, i) => sum + a.share * along[i] * along[i], 0);
      this.body = {
        cx: this.wheelX[last] + ux * comAlong,
        cy: this.wheelY[last] + uy * comAlong,
        angle: angleRearToFront,
        vx: 0,
        vy: 0,
        spin: 0,
        along,
        rearAlong: -comAlong,
        mass: this.spec.mass,
        inertia: this.spec.mass * (radius2 + 0.25),
      };
      this.placeBody();
      this.state = 'falling';
    }
  }

  /** Hanging: tip onto the edge, then rest there. */
  private tip(h: number): void {
    const off = this.off!;
    if (off.angle < off.rest) {
      off.angle = Math.min(off.rest, off.angle + TIP_RATE * h);
      this.placeRigid();
    }
  }

  /** Falling: gravity, then push the body out of any rock its wheels or body overlap. */
  private fall(h: number, gravity: number, terrain: Terrain): void {
    const b = this.body!;
    b.vy -= gravity * h;
    b.cx += b.vx * h;
    b.cy += b.vy * h;
    b.angle += b.spin * h;
    if (!terrain.empty) {
      for (let pass = 0; pass < CONTACT_PASSES; pass++) {
        const contacts = this.contacts(terrain);
        if (!contacts.length) break;
        for (const c of contacts) this.resolve(c);
      }
    }
    this.placeBody();
  }

  /** Where the rock overlaps the vehicle: wheels inside rock, and rock corners inside its body. */
  private contacts(terrain: Terrain): Contact[] {
    const b = this.body!;
    const ux = cos(b.angle);
    const uy = sin(b.angle);
    const out: Contact[] = [];
    for (const a of b.along) {
      const x = b.cx + ux * a;
      const y = b.cy + uy * a;
      const pen = terrain.penetration(x, y);
      if (pen) out.push({ x, y, nx: pen.nx, ny: pen.ny, depth: pen.depth, friction: ROLLING_FRICTION });
    }
    const len = wheelbase(this.spec);
    const rx = b.cx + ux * b.rearAlong;
    const ry = b.cy + uy * b.rearAlong;
    for (const q of terrain.corners()) {
      const s = (q.x - rx) * ux + (q.y - ry) * uy; // along the vehicle from the rear wheel
      const up = -(q.x - rx) * uy + (q.y - ry) * ux; // above the wheel line
      if (s <= 0 || s >= len || up <= CLEARANCE || up >= BODY_TOP) continue;
      // Push the body off the corner the shortest way: up, forward or back.
      const ways = [
        { depth: up - CLEARANCE, nx: -uy, ny: ux },
        { depth: s, nx: ux, ny: uy },
        { depth: len - s, nx: -ux, ny: -uy },
      ];
      const w = ways.reduce((p, c) => (c.depth < p.depth ? c : p));
      out.push({ x: q.x, y: q.y, nx: w.nx, ny: w.ny, depth: w.depth, friction: ROCK_FRICTION });
    }
    return out;
  }

  /** Separate the body from one contact, and stop it moving further in (with friction). */
  private resolve(c: Contact): void {
    const b = this.body!;
    b.cx += c.nx * c.depth;
    b.cy += c.ny * c.depth;
    const rx = c.x - b.cx;
    const ry = c.y - b.cy;
    const pvx = b.vx - b.spin * ry;
    const pvy = b.vy + b.spin * rx;
    const vn = pvx * c.nx + pvy * c.ny;
    if (vn >= 0) return;
    const rn = rx * c.ny - ry * c.nx;
    const jn = -vn / (1 / b.mass + (rn * rn) / b.inertia);
    this.impulse(rx, ry, c.nx * jn, c.ny * jn);
    // Friction along the surface, up to μ × the push.
    const tx = -c.ny;
    const ty = c.nx;
    const vt = (b.vx - b.spin * ry) * tx + (b.vy + b.spin * rx) * ty;
    const rt = rx * ty - ry * tx;
    const jt = Math.max(-c.friction * jn, Math.min(c.friction * jn, -vt / (1 / b.mass + (rt * rt) / b.inertia)));
    this.impulse(rx, ry, tx * jt, ty * jt);
  }

  private impulse(rx: number, ry: number, jx: number, jy: number): void {
    const b = this.body!;
    b.vx += jx / b.mass;
    b.vy += jy / b.mass;
    b.spin += (rx * jy - ry * jx) / b.inertia;
  }

  /** Wheels from the falling body's pose. */
  private placeBody(): void {
    const b = this.body!;
    const ux = cos(b.angle);
    const uy = sin(b.angle);
    b.along.forEach((a, i) => {
      this.wheelX[i] = b.cx + ux * a;
      this.wheelY[i] = b.cy + uy * a;
    });
  }

  /** Hanging: wheels in a straight line from the pivot wheel, tilted by `angle`. */
  private placeRigid(): void {
    const off = this.off!;
    const axles = this.spec.axles;
    const pivotOffset = axles[off.pivot].offset;
    // Ahead of the pivot goes down for side +1 (nose down); behind it goes down for side −1 (tail down).
    for (let i = 0; i < axles.length; i++) {
      const along = pivotOffset - axles[i].offset; // + ahead of the pivot
      this.wheelX[i] = off.at.x + along * cos(off.angle);
      this.wheelY[i] = off.at.y - off.side * along * sin(off.angle);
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

/**
 * How far the vehicle behind may drive. A wagon is coupled, so it stops when the carriage ahead does. A truck keeps its distance
 * from one left hanging, and drives on after one that has fallen.
 */
export function furthestFront(behind: DrivenVehicle, ahead: DrivenVehicle | null): number {
  if (!ahead || ahead.finished || ahead.state === 'taken') return Infinity;
  if (behind.spec.id === 'wagon' && ahead.still) return -Infinity;
  if (ahead.state === 'hanging') return ahead.rear - CONVOY_GAP;
  return ahead.fallen ? Infinity : ahead.rear - 1;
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
