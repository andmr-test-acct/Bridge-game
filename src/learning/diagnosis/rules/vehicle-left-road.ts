import type { Vec2 } from '../../../core/geometry';
import { MATERIALS } from '../../../core/materials';
import { deckFromDesign } from '../../../physics/static/analyse';
import { listAnd, num, pctAcross } from '../../format';
import type { Context } from '../context';
import type { Rule } from '../rule';
import { offEnding } from '../shared';
import { hypot } from '../../../core/trig';

type Variant = 'gap' | 'road-end' | 'tilt' | 'not-road';

interface Where {
  variant: Variant;
  /** gap: its x range; road-end: from the road's end to the bank. */
  from?: Vec2;
  to?: Vec2;
  /** road-end: which end, and how far short (m). */
  side?: 'start' | 'end';
  short?: number;
  /** not-road: the non-Road members lying along the road, and their materials. */
  members?: string[];
  materials?: string[];
}

const EPS = 1e-9;
/** A member lies along the road when both its ends are this close (m) to the line from the road's start to its end. */
const LINE_TOL = 0.1;

/** Height of the road at the end of a stretch of road members, for drawing a line across the gap. */
function deckY(ctx: Context, x: number, fallback: number): number {
  const ends = deckFromDesign(ctx.level, ctx.design).flatMap((s) => [s.a, s.b]);
  return ends.find((p) => Math.abs(p.x - x) < EPS)?.y ?? fallback;
}

/** How far a point is from the straight line through the road's two ends. */
function offLine(p: Vec2, a: Vec2, b: Vec2): number {
  const len = hypot(b.x - a.x, b.y - a.y) || 1;
  return Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / len;
}

/** x ranges where Road is missing: the gaps, and the stretches before and after the road members (the whole road when there are none). */
function missing(ctx: Context): [number, number][] {
  const c = ctx.coverage();
  const { start, end } = ctx.road;
  if (!c.merged.length) return [[start.x, end.x]];
  const out = [...c.gaps];
  if (c.startsAt! - start.x > EPS) out.push([start.x, c.startsAt!]);
  if (end.x - c.endsAt! > EPS) out.push([c.endsAt!, end.x]);
  return out;
}

/** AC-M13-20: a missing stretch at least half covered by members of other materials lying along the road. */
function notRoad(ctx: Context): Where | null {
  const { start, end } = ctx.road;
  const along = ctx.design.members.flatMap((m) => {
    if (MATERIALS[m.material].deck) return [];
    const g = ctx.geometry(m.id);
    if (!g || offLine(g.a, start, end) > LINE_TOL || offLine(g.b, start, end) > LINE_TOL) return [];
    return [{ id: m.id, material: m.material, lo: Math.min(g.a.x, g.b.x), hi: Math.max(g.a.x, g.b.x) }];
  });
  if (!along.length) return null;
  const at = ctx.result.leftRoad?.frontX ?? start.x;
  const dist = (g: [number, number]) => (at < g[0] ? g[0] - at : at > g[1] ? at - g[1] : 0);
  for (const gap of [...missing(ctx)].sort((p, q) => dist(p) - dist(q))) {
    const inside = along.filter((m) => m.hi > gap[0] + EPS && m.lo < gap[1] - EPS);
    const spans = inside.map((m) => [Math.max(m.lo, gap[0]), Math.min(m.hi, gap[1])] as [number, number]).sort((p, q) => p[0] - q[0]);
    let covered = 0;
    let reach = -Infinity;
    for (const [lo, hi] of spans) {
      covered += Math.max(0, hi - Math.max(lo, reach));
      reach = Math.max(reach, hi);
    }
    if (covered >= (gap[1] - gap[0]) / 2 - EPS) {
      const materials = [...new Set(inside.map((m) => MATERIALS[m.material].name.toLowerCase()))];
      const xs = inside.flatMap((m) => [m.lo, m.hi]);
      return { variant: 'not-road', from: { x: Math.min(...xs), y: start.y }, to: { x: Math.max(...xs), y: end.y }, members: inside.map((m) => m.id), materials };
    }
  }
  return null;
}

/** Where the road lets the vehicle down: a gap, a road that stops short, or (nothing missing) a tilt. */
function locate(ctx: Context): Where {
  const c = ctx.coverage();
  const { start, end } = ctx.road;
  const at = ctx.result.leftRoad?.frontX ?? start.x;
  const nr = notRoad(ctx);
  if (nr) return nr;
  if (!c.merged.length) return { variant: 'gap', from: { ...start }, to: { ...end } };
  const dist = (g: [number, number]) => (at < g[0] ? g[0] - at : at > g[1] ? at - g[1] : 0);
  if (c.gaps.length) {
    const g = [...c.gaps].sort((p, q) => dist(p) - dist(q))[0];
    return { variant: 'gap', from: { x: g[0], y: deckY(ctx, g[0], start.y) }, to: { x: g[1], y: deckY(ctx, g[1], start.y) } };
  }
  const shortStart = c.startsAt! - start.x > EPS ? c.startsAt! - start.x : 0;
  const shortEnd = end.x - c.endsAt! > EPS ? end.x - c.endsAt! : 0;
  if (shortStart || shortEnd) {
    // The end the vehicle was nearer to when it left.
    const useEnd = shortEnd && (!shortStart || Math.abs(at - end.x) <= Math.abs(at - start.x));
    if (useEnd) return { variant: 'road-end', side: 'end', short: shortEnd, from: { x: c.endsAt!, y: deckY(ctx, c.endsAt!, end.y) }, to: { ...end } };
    return { variant: 'road-end', side: 'start', short: shortStart, from: { ...start }, to: { x: c.startsAt!, y: deckY(ctx, c.startsAt!, start.y) } };
  }
  return { variant: 'tilt' };
}

/** The vehicle that left the road, and how it ended. */
function leaver(ctx: Context): { name: string; state: string | undefined } {
  const id = ctx.result.leftRoad?.vehicleId ?? ctx.lead.id;
  return { name: ctx.vehicleName(id), state: ctx.vehicles.find((v) => v.id === id)?.state };
}

export const vehicleLeftRoad: Rule = {
  id: 'vehicle-left-road',
  matches: (ctx) => ctx.result.reason === 'vehicle_fell' && ctx.result.failure === null,
  variant: (ctx) => locate(ctx).variant,
  card: (ctx) => {
    const w = locate(ctx);
    const v = leaver(ctx);
    const ending = offEnding(v.state);
    if (w.variant === 'not-road') {
      const mat = listAnd(w.materials!);
      return {
        title: "The deck isn't Road",
        what: `The road isn't continuous: from x = ${num(w.from!.x)} m to x = ${num(w.to!.x)} m your deck is ${mat}, and wheels only roll on Road, so the ${v.name} ${ending}.`,
        why: `Wheels only roll on Road. To the vehicle, a deck made of ${mat} is a hole.`,
        physics: 'A vehicle drives on Road: only Road pieces carry wheels. Wood, steel and cable members can hold a bridge up, but a vehicle can\'t roll on them, so where the deck is made of them the road is not continuous. Nothing needs to break for this to happen.',
        fixes: [`Build the deck from Road, then hold it up with ${mat}.`, 'Select each deck piece and switch it to Road.'],
      };
    }
    if (w.variant === 'gap') {
      return {
        title: 'There is a gap in the road',
        what: `The road isn't continuous: there's a gap from x = ${num(w.from!.x)} m to x = ${num(w.to!.x)} m, so the ${v.name} ${ending}.`,
        why: "There's a hole in the road. Wheels need road under them all the way across, and where it's missing the vehicle drops through.",
        physics: 'A vehicle needs road under every wheel, and the road has to be continuous from one bank to the other. Where it isn\'t, a wheel finds nothing to roll on and the vehicle drops. Nothing needs to break for this to happen.',
        fixes: ['Check that the road runs continuously from one anchor to the other, with no missing pieces.', 'Road pieces are limited in length, so join several end to end to cross the whole gap.'],
      };
    }
    if (w.variant === 'road-end') {
      const where =
        w.side === 'end'
          ? `The road stops at x = ${num(w.from!.x)} m, ${num(w.short!)} m short of the far bank`
          : `The road starts at x = ${num(w.to!.x)} m, ${num(w.short!)} m from the near bank`;
      return {
        title: 'The road stops short of the bank',
        what: `${where}, so the ${v.name} ${ending}.`,
        why: "The road doesn't reach the bank. Wheels need road all the way across, so the vehicle ran off the end.",
        physics: 'A vehicle needs road under every wheel, and the road has to be continuous from one bank to the other. If it stops short of a bank, the wheels run off its end. Nothing needs to break for this to happen.',
        fixes: ['Extend the road until it meets the approach road on both banks.', 'Road pieces are limited in length, so check that the last piece reaches the anchor.'],
      };
    }
    const p = pctAcross(((ctx.result.leftRoad?.frontX ?? ctx.road.start.x) - ctx.road.start.x) / (ctx.road.end.x - ctx.road.start.x));
    return {
      title: 'The deck tilted too far',
      what: `Nothing broke, but the road slopes too steeply for the ${v.name} to drive on where its front wheels were, ${p}% across, so it ${ending}.`,
      why: "The road sloped too steeply for the vehicle to stay on. A road sags and tips when it isn't held up well enough.",
      physics: 'The deck doesn\'t have to break for a vehicle to leave it. If the road tilts too steeply between the front and rear wheels, the wheels can\'t stay on the surface and the vehicle tips off. A deck sags and tilts when it isn\'t stiff enough or isn\'t well supported.',
      fixes: ['Stiffen the deck: brace it with triangles so it can\'t sag and tilt.', 'Check the supports and rollers: a roller lets the deck slide sideways, so make sure something holds it in place.'],
    };
  },
  seeIt: (ctx) => {
    const w = locate(ctx);
    if (w.variant === 'not-road') return { kind: 'build', focus: { kind: 'member', ids: w.members! } };
    if (w.variant === 'tilt') return { kind: 'build', focus: { kind: 'member', ids: [...(ctx.result.leftRoad?.members ?? [])] } };
    return { kind: 'build', focus: { kind: 'gap', ids: [], from: w.from, to: w.to } };
  },
};
