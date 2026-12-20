import type { Vec2 } from '../../../core/geometry';
import { failureWhat, memberTarget, withCableFix } from '../shared';
import type { Context } from '../context';
import type { Rule } from '../rule';

const EPS = 1e-9;

/** Is something else in the design directly below this member's midpoint? */
function hasMemberBelow(ctx: Context, id: string, mid: Vec2): boolean {
  return ctx.design.members.some((m) => {
    if (m.id === id) return false;
    const g = ctx.geometry(m.id);
    if (!g) return false;
    if (mid.x < Math.min(g.a.x, g.b.x) - EPS || mid.x > Math.max(g.a.x, g.b.x) + EPS || g.a.x === g.b.x) return false;
    return g.a.y + ((mid.x - g.a.x) / (g.b.x - g.a.x)) * (g.b.y - g.a.y) < mid.y - EPS;
  });
}

/** A failed tension member that is the bottom chord, level, in the middle third of the gap. */
export function isMidSpanBottomChord(ctx: Context): boolean {
  const f = ctx.result.failure;
  if (!f?.memberId || f.mode !== 'tension') return false;
  // A stone bottom chord gets the stone card (generic), not 'make the truss deeper ... use steel' (M18a2).
  if (f.material === 'masonry') return false;
  const g = ctx.geometry(f.memberId);
  if (!g || g.length === 0) return false;
  if (Math.abs(g.b.y - g.a.y) > 0.01 * g.length) return false;
  const mid = { x: (g.a.x + g.b.x) / 2, y: (g.a.y + g.b.y) / 2 };
  const { start, end } = ctx.road;
  const third = (end.x - start.x) / 3;
  if (mid.x < start.x + third - EPS || mid.x > start.x + 2 * third + EPS) return false;
  return !hasMemberBelow(ctx, f.memberId, mid);
}

export const bottomChordTension: Rule = {
  id: 'bottom-chord-tension',
  matches: isMidSpanBottomChord,
  variant: () => null,
  card: (ctx) => ({
    title: 'The bottom chord was pulled apart',
    what: failureWhat(ctx),
    why: `The bottom of your bridge was stretched until it snapped. A bridge sags most in the middle, so that's where its bottom edge is pulled hardest. A taller bridge is pulled much less, because its top and bottom are further apart.`,
    physics: 'A bridge bends under load, and the bending is greatest at mid-span, where it pulls the bottom chord apart. The pull in the chord is roughly the bending moment ÷ depth, so a shallow truss needs a much bigger chord force than a deep one. Once that force passes what the material can take in tension, the chord snaps.',
    fixes: withCableFix(ctx, [
      'Make the truss deeper: more depth means less force in the chords (but longer diagonals, which cost more and can buckle).',
      'Use a stronger chord (steel is stronger, but heavier and dearer).',
      'Shorten the span with a pier or a support in the middle, if the level has a place for one.',
    ]),
  }),
  seeIt: (ctx) => memberTarget(ctx, ctx.result.failure!.memberId!),
};
