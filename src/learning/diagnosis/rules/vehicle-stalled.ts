import { MATERIALS } from '../../../core/materials';
import { num, pct } from '../../format';
import type { Context } from '../context';
import type { Rule } from '../rule';

/** A vehicle can't climb road that rises more than this (rise over run). */
const MAX_GRADE = 0.25;
/** A step shorter than this (m) isn't a step. */
const STEP = 0.05;
const EPS = 1e-9;

interface Where {
  variant: 'slope' | 'step' | 'stuck';
  memberId?: string;
  rise?: number;
  /** step: the x of the approach road's end, the joint and its position, and how far lower (+) or higher (−) it is. */
  x?: number;
  joint?: { id: string; x: number; y: number };
  drop?: number;
}

function locate(ctx: Context): Where {
  let steepest: { id: string; rise: number } | null = null;
  for (const m of ctx.design.members) {
    if (!MATERIALS[m.material].deck) continue;
    const g = ctx.geometry(m.id);
    if (g?.rise === null || g === undefined) continue;
    if (g.rise > MAX_GRADE + EPS && (!steepest || g.rise > steepest.rise)) steepest = { id: m.id, rise: g.rise };
  }
  if (steepest) return { variant: 'slope', memberId: steepest.id, rise: steepest.rise };

  // A step: the deck's first or last road joint is more than 0.05 m off the approach road's end.
  const joints = ctx.design.members
    .filter((m) => MATERIALS[m.material].deck)
    .flatMap((m) => [m.a, m.b])
    .map((id) => ({ id, p: ctx.positions.get(id)! }))
    .filter((j) => j.p);
  if (joints.length) {
    const first = joints.reduce((p, q) => (q.p.x < p.p.x ? q : p));
    const last = joints.reduce((p, q) => (q.p.x > p.p.x ? q : p));
    const a = { x: ctx.road.start.x, drop: ctx.road.start.y - first.p.y, joint: first };
    const b = { x: ctx.road.end.x, drop: ctx.road.end.y - last.p.y, joint: last };
    const worst = Math.abs(b.drop) > Math.abs(a.drop) + EPS ? b : a;
    if (Math.abs(worst.drop) > STEP + EPS) return { variant: 'step', x: worst.x, drop: worst.drop, joint: { id: worst.joint.id, x: worst.joint.p.x, y: worst.joint.p.y } };
  }
  return { variant: 'stuck' };
}

const PHYSICS =
  'A vehicle drives on its wheels, and wheels need grip: on a steep slope they can\'t push the vehicle up. Real roads and this game\'s vehicles can\'t climb more than 25%, which is 1 in 4. A step in the road works the same way, because the vehicle then has to climb back up to the road.';

export const vehicleStalled: Rule = {
  id: 'vehicle-stalled',
  matches: (ctx) => ctx.result.reason === 'stalled',
  variant: (ctx) => locate(ctx).variant,
  card: (ctx) => {
    const w = locate(ctx);
    const v = ctx.lead.name;
    if (w.variant === 'slope') {
      return {
        title: 'The road is too steep',
        what: `The ${v} got stuck: road member ${w.memberId} rises ${pct(w.rise!)}%, more than the 25% a vehicle can climb.`,
        why: 'That part of the road is too steep to drive up. Vehicles can climb a slope of 1 in 4 at most.',
        physics: PHYSICS,
        fixes: ['Flatten that part of the road so no member rises more than 25%.', 'Line the bridge up with the approach road so the climb is spread over a longer stretch.'],
      };
    }
    if (w.variant === 'step') {
      return {
        title: 'There is a step in the road',
        what: `The ${v} got stuck at a step and the climb back up to the road: where the road meets the bridge at x = ${num(w.x!)} m, the bridge is ${num(Math.abs(w.drop!))} m ${w.drop! > 0 ? 'lower' : 'higher'} than the road.`,
        why: "There's a step where the road meets the bridge, and the vehicle can't climb over it.",
        physics: PHYSICS,
        fixes: ['Line the bridge up with the approach road so there is no step where they meet.', 'Flatten the first and last pieces of road, so the climb is gentle.'],
      };
    }
    return {
      title: 'The vehicle stopped moving',
      what: `The ${v} stopped moving forward for ${num(ctx.level.stallSeconds ?? 5)} s.`,
      why: "The vehicle stopped and couldn't get going again. Look along the road for a steep part or a step.",
      physics: PHYSICS,
      fixes: ['Look along the road for a slope steeper than 25% or a step where it meets the bridge.', 'Flatten that part of the road, or line it up with the approach road.'],
    };
  },
  seeIt: (ctx) => {
    const w = locate(ctx);
    if (w.variant === 'slope') return { kind: 'build', focus: { kind: 'member', ids: [w.memberId!] } };
    if (w.variant === 'step') return { kind: 'build', focus: { kind: 'point', ids: [w.joint!.id], from: { x: w.x!, y: w.joint!.y } } };
    return { kind: 'build', focus: { kind: 'joints', ids: [] } };
  },
};
