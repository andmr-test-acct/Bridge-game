import { listAnd } from '../../format';
import { solvePushing, type Context } from '../context';
import type { Rule } from '../rule';

const EPS = 1e-9;

const STONE_FOLD = ' On a stone bridge, the stone fill above the arch stops each panel changing shape. Here a diagonal does that job.';
const hasStone = (materials: Context['level']['materials']): boolean => materials.includes('masonry');

/** Road members run from the road's start to its end with no gap. */
function roadIsContinuous(ctx: Context): boolean {
  const c = ctx.coverage();
  return c.merged.length > 0 && c.gaps.length === 0 && c.startsAt! <= ctx.road.start.x + EPS && c.endsAt! >= ctx.road.end.x - EPS;
}

/** What a road with nothing holding it up is told, in place of the general advice (AC-M19-12). */
const ROAD_CARDS = {
  'bare-road': (vehicle: string, piece: string) => ({
    title: 'Nothing is holding the road up',
    what: `Your road is a row of pieces joined end to end, and nothing holds up the joints between them. So it folds as soon as the ${vehicle} drives on.`,
    why: "Road pieces can swing where they join, like the links of a chain. Triangles can't fold, so they keep the road straight.",
    fixes: [`Make a triangle on each road piece: join both its ends to a point above it with two ${piece} pieces.`, `Then join the tops of the triangles to each other with ${piece}.`],
  }),
  'loose-tops': (_: string, piece: string) => ({
    title: 'The tops of your triangles are loose',
    what: 'Each triangle keeps its shape, but nothing joins one to the next. So they tip, and the road folds between them.',
    why: 'The road joints work like hinges. Joining the tops stops the triangles tipping towards each other.',
    fixes: [`Join the top of each triangle to the next one with a ${piece} piece.`, 'Keep the tops about 1 m or more above the road: a very low bridge is squeezed too hard.'],
  }),
};

/** What their fixes build with: wood, or steel on a level without it (AC-M18-56). Stone levels keep their own card. */
const roadPiece = ({ materials }: Context['level']) => (hasStone(materials) ? null : (['wood', 'steel'] as const).find((m) => materials.includes(m)));

/** Which of them this design gets, if either. A "top" is a joint off the road line whose pieces all go to the road. */
function roadCard(ctx: Context): keyof typeof ROAD_CARDS | null {
  const { design, level } = ctx;
  const piece = roadPiece(level);
  if (!piece) return null;
  const onRoad = new Set(design.members.flatMap((m) => (m.material === 'road' ? [m.a, m.b] : [])));
  const at = (id: string) => design.members.filter((m) => m.a === id || m.b === id);
  if (design.joints.some((j) => onRoad.has(j.id) && at(j.id).every((m) => m.material === 'road'))) return 'bare-road';
  const tops = design.joints
    .filter((j) => !onRoad.has(j.id) && Math.abs(j.y - ctx.road.start.y) > EPS && at(j.id).length && at(j.id).every((m) => onRoad.has(m.a === j.id ? m.b : m.a)))
    .sort((p, q) => p.x - q.x);
  if (tops.length < 2) return null;
  const joins = tops.slice(1).map((t, i) => ({ id: `+${i}`, a: tops[i].id, b: t.id, material: piece }));
  return solvePushing(level, { ...design, members: [...design.members, ...joins] }).stable ? 'loose-tops' : null;
}

/**
 * Unstable under self-weight, with the cables able to push (AC-M9-03). A missing road piece also leaves the truss
 * unstable, but then the gap in the road is the cause worth naming (AC-M9-07), so the road must be continuous.
 */
export const mechanism: Rule = {
  id: 'mechanism',
  matches: (ctx) => ctx.mechanism().unstable && roadIsContinuous(ctx),
  // On a level with stone (M18a2) the card ends with a sentence about why a stone bridge needs diagonals.
  variant: (ctx) => (hasStone(ctx.level.materials) ? 'stone' : roadCard(ctx)),
  card: (ctx) => {
    const free = ctx.mechanism().free;
    const road = roadCard(ctx);
    const card = {
      title: 'Part of the bridge can fold',
      what: `Part of your bridge can move without stretching or squashing any member: ${free.length === 1 ? `joint ${free[0]} is` : `joints ${listAnd(free)} are`} free to move.`,
      why: `Part of your bridge can fold, like a square picture frame that can be pushed into a diamond. Triangles can't fold, so a bridge needs triangles everywhere it has to keep its shape.${hasStone(ctx.level.materials) ? STONE_FOLD : ''}`,
      physics: 'A square, or any four-sided panel with no diagonal, can fold flat, because its joints can swing without stretching or squashing any member. A triangle can\'t: its three sides fix its shape. So a bridge needs triangles wherever it has to hold its shape under load.',
      fixes: ['Triangulate it: add a diagonal across each square so every panel is made of triangles.', 'Check the supports: a roller holds a joint up but lets it slide sideways, so something else must hold the bridge in place.'],
    };
    return road ? { ...card, ...ROAD_CARDS[road](ctx.lead.name, roadPiece(ctx.level)!) } : card;
  },
  seeIt: (ctx) => ({ kind: 'analysis', loadCase: 'self-weight', s: null, joint: null, focus: { kind: 'joints', ids: ctx.mechanism().free } }),
};
