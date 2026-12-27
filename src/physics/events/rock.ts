// Rock fall (S9): three rocks come down on one spot of the road, each from a random side at a random slant; at
// Extreme, one meteor instead. Each body is stepped with the simulation's substeps and pushes on the piece it touches
// (a stiff spring, softer as it bounces away).
import type { EventStrength } from '../../core/event-plan';
import { hypot } from '../../core/trig';
const cbrt = (v: number) => { let r = 1; for (let i = 0; i < 30; i++) r = (2 * r + v / (r * r)) / 3; return r; };

/** Seconds from the call to each landing. */
export const LANDINGS = [1.3, 2.2, 3.1];
export const METEOR_LANDS = 1.6;
/** A visit lasts this long (s): the last rock has rolled off by then. */
export const ROCK_SECONDS = 5.5;
/** Mass (kg) of each rock, and the drop (m above the road) they fall from. */
export const ROCK = { strong: 2, severe: 45, drop: 5 };
/** The meteor is a heavy, fast body. */
export const METEOR = { mass: 35, speed: 30 };
export const CONTACT = { stiffness: 200, rebound: 0.25, grip: 0.4 };
/** Where each rock lands, from the spot (m). */
export const SCATTER = [0, 0.5, -0.5];

export interface Touch { segment: number; u: number; y: number }
export type TopAt = (x: number, below: number) => Touch | null;
export interface BodyLoad { segment: number; u: number; fx: number; fy: number }

export interface Body {
  x: number; y: number; vx: number; vy: number; mass: number; r: number; k: number;
  meteor: boolean; land: number; placed: boolean; slope: number; hit: number; gone: boolean; spin: number;
}

/** 0 to 1 from a seed (mulberry32's mix, as the quake and the monster's spot). */
function hash(n: number): number {
  n = (n + 0x6d2b79f5) | 0;
  let bits = Math.imul(n ^ (n >>> 15), n | 1);
  bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
  return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
}

/** The bodies of one call, before they appear. Heights are placed on the first step. Slants come from the seed. */
export function launch(strength: EventStrength, aim: number, seed: number): Body[] {
  const roadY = 0; // heights are from the top of the bridge at the spot, added on the first step
  const slant = (k: number) => {
    const side = hash(seed * 7 + k * 2) < 0.5 ? -1 : 1;
    return side * (0.3 + 0.7 * hash(seed * 7 + k * 2 + 1)); // metres sideways for each metre down
  };
  if (strength === 'extreme') {
    const slope = slant(0);
    // It comes in fast along a straight line, ignoring gravity (it's far faster than anything gravity adds here).
    const n = hypot(slope, 1), v = METEOR.speed;
    return [{ x: aim - slope * v * METEOR_LANDS / n, y: roadY + v * METEOR_LANDS / n, vx: (slope * v) / n, vy: -v / n,
        mass: METEOR.mass, r: 0.45, k: CONTACT.stiffness, meteor: true, land: 0, placed: false, slope, hit: -1, gone: false, spin: 0 }];
  }
  const mass = ROCK[strength];
  const r = 0.22 * cbrt(mass / 100); // granite-ish, 2,700 kg/m³, drawn round
  const fall = Math.sqrt((2 * ROCK.drop) / 9.81);
  return LANDINGS.map((land, k) => {
    const slope = slant(k + 1);
    const vx = (slope * ROCK.drop) / fall;
    // Released at rest vertically, `fall` seconds before landing, drifting sideways at a steady speed.
    return { x: aim + SCATTER[k] - vx * fall, y: roadY + ROCK.drop + r, vx, vy: 0, mass, r, k: CONTACT.stiffness, meteor: false,
      land: land - fall, placed: false, slope, hit: -1, gone: false, spin: 0 };
  });
}

/** Step every body that has set off by h seconds; return their pushes (kN). */
export function stepBodies(bodies: Body[], since: number, h: number, top: TopAt): BodyLoad[] {
  const loads: BodyLoad[] = [];
  for (const b of bodies) {
    if (b.gone || since < b.land) continue;
    if (!b.placed) {
      b.placed = true;
      const aimX = b.x + b.vx * (b.meteor ? METEOR_LANDS : Math.sqrt((2 * ROCK.drop) / 9.81));
      b.y += top(aimX, 1e9)?.y ?? 0;
    }
    if (!b.meteor) b.vy -= 9.81 * h;
    b.x += b.vx * h;
    b.y += b.vy * h;
    b.spin += Math.sign(b.slope) * 2.5 * h;
    if (b.y < -30 || (b.hit >= 0 && since - b.hit > 2)) { b.gone = true; continue; }
    const t = top(b.x, b.y + b.r);
    if (!t) continue;
    const pen = t.y - (b.y - b.r);
    if (pen <= 0) continue;
    if (b.hit < 0) b.hit = since;
    // A stiff spring while it presses in; a quarter as stiff as it springs back, so it loses most of its bounce.
    const f = b.k * pen * (b.vy > 0 ? CONTACT.rebound : 1); // kN
    const grip = f * Math.max(-CONTACT.grip, Math.min(CONTACT.grip, b.slope)); // a slanting hit drags the piece along, up to rough rock's grip
    b.vy += (f * 1000 / b.mass) * h;
    if (b.meteor && b.vy >= 0) b.gone = true; // stopped: it shatters, and never bounces back up
    b.vx -= (grip * 1000 / b.mass) * h * 0.2; // most of its sideways speed carries on: it rolls
    loads.push({ segment: t.segment, u: t.u, fx: grip, fy: -f });
  }
  return loads;
}
