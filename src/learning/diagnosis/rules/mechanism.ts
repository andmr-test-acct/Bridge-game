import { listAnd } from '../../format';
import type { Context } from '../context';
import type { Rule } from '../rule';

const EPS = 1e-9;

const STONE_FOLD = ' On a stone bridge, the stone fill above the arch stops each panel changing shape. Here a diagonal does that job.';
const hasStone = (ctx: Context): boolean => ctx.level.materials.includes('masonry');

/** Road members run from the road's start to its end with no gap. */
function roadIsContinuous(ctx: Context): boolean {
  const c = ctx.coverage();
  return c.merged.length > 0 && c.gaps.length === 0 && c.startsAt! <= ctx.road.start.x + EPS && c.endsAt! >= ctx.road.end.x - EPS;
}

/**
 * Unstable under self-weight, with the cables able to push (AC-M9-03). A missing road piece also leaves the truss
 * unstable, but then the gap in the road is the cause worth naming (AC-M9-07), so the road must be continuous.
 */
export const mechanism: Rule = {
  id: 'mechanism',
  matches: (ctx) => ctx.mechanism().unstable && roadIsContinuous(ctx),
  // On a level with stone (M18a2) the card ends with a sentence about why a stone bridge needs diagonals.
  variant: (ctx) => (hasStone(ctx) ? 'stone' : null),
  card: (ctx) => {
    const free = ctx.mechanism().free;
    return {
      title: 'Part of the bridge can fold',
      what: `Part of your bridge can move without stretching or squashing any member: ${free.length === 1 ? `joint ${free[0]} is` : `joints ${listAnd(free)} are`} free to move.`,
      why: `Part of your bridge can fold, like a square picture frame that can be pushed into a diamond. Triangles can't fold, so a bridge needs triangles everywhere it has to keep its shape.${hasStone(ctx) ? STONE_FOLD : ''}`,
    physics: 'A square, or any four-sided panel with no diagonal, can fold flat, because its joints can swing without stretching or squashing any member. A triangle can\'t: its three sides fix its shape. So a bridge needs triangles wherever it has to hold its shape under load.',
      fixes: ['Triangulate it: add a diagonal across each square so every panel is made of triangles.', 'Check the supports: a roller holds a joint up but lets it slide sideways, so something else must hold the bridge in place.'],
    };
  },
  seeIt: (ctx) => ({ kind: 'analysis', loadCase: 'self-weight', s: null, joint: null, focus: { kind: 'joints', ids: ctx.mechanism().free } }),
};
