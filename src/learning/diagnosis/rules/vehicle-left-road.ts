import type { Vec2 } from '../../../core/geometry';
import { deckFromDesign } from '../../../physics/static/analyse';
import { num, pctAcross } from '../../format';
import type { Context } from '../context';
import type { Rule } from '../rule';
import { offEnding } from '../shared';

type Variant = 'gap' | 'road-end' | 'tilt';

interface Where {
  variant: Variant;
  /** gap: its x range; road-end: from the road's end to the bank. */
  from?: Vec2;
  to?: Vec2;
  /** road-end: which end, and how far short (m). */
  side?: 'start' | 'end';
  short?: number;
}

const EPS = 1e-9;

/** Height of the road at the end of a stretch of road members, for drawing a line across the gap. */
function deckY(ctx: Context, x: number, fallback: number): number {
  const ends = deckFromDesign(ctx.level, ctx.design).flatMap((s) => [s.a, s.b]);
  return ends.find((p) => Math.abs(p.x - x) < EPS)?.y ?? fallback;
}

/** Where the road lets the vehicle down: a gap, a road that stops short, or (nothing missing) a tilt. */
function locate(ctx: Context): Where {
  const c = ctx.coverage();
  const { start, end } = ctx.road;
  const at = ctx.result.leftRoad?.frontX ?? start.x;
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
    if (w.variant === 'gap') {
      return {
        title: 'There is a gap in the road',
        what: `The road isn't continuous: there's a gap from x = ${num(w.from!.x)} m to x = ${num(w.to!.x)} m, so the ${v.name} ${ending}.`,
        why: 'A vehicle needs road under every wheel, and the road has to be continuous from one bank to the other. Where it isn\'t, a wheel finds nothing to roll on and the vehicle drops. Nothing needs to break for this to happen.',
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
        why: 'A vehicle needs road under every wheel, and the road has to be continuous from one bank to the other. If it stops short of a bank, the wheels run off its end. Nothing needs to break for this to happen.',
        fixes: ['Extend the road until it meets the approach road on both banks.', 'Road pieces are limited in length, so check that the last piece reaches the anchor.'],
      };
    }
    const p = pctAcross(((ctx.result.leftRoad?.frontX ?? ctx.road.start.x) - ctx.road.start.x) / (ctx.road.end.x - ctx.road.start.x));
    return {
      title: 'The deck tilted too far',
      what: `Nothing broke, but the road slopes too steeply for the ${v.name} to drive on where its front wheels were, ${p}% across, so it ${ending}.`,
      why: 'The deck doesn\'t have to break for a vehicle to leave it. If the road tilts too steeply between the front and rear wheels, the wheels can\'t stay on the surface and the vehicle tips off. A deck sags and tilts when it isn\'t stiff enough or isn\'t well supported.',
      fixes: ['Stiffen the deck: brace it with triangles so it can\'t sag and tilt.', 'Check the supports and rollers: a roller lets the deck slide sideways, so make sure something holds it in place.'],
    };
  },
  seeIt: (ctx) => {
    const w = locate(ctx);
    if (w.variant === 'tilt') return { kind: 'build', focus: { kind: 'member', ids: [...(ctx.result.leftRoad?.members ?? [])] } };
    return { kind: 'build', focus: { kind: 'gap', ids: [], from: w.from, to: w.to } };
  },
};
