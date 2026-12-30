import { failureWhat, memberTarget } from '../shared';
import type { Rule } from '../rule';

export const buckling: Rule = {
  id: 'buckling',
  matches: (ctx) => ctx.result.failure?.mode === 'buckling',
  variant: () => null,
  card: (ctx) => ({
    title: "A long piece bends when it's squeezed",
    what: failureWhat(ctx),
    why: `A long piece that's being squeezed bends sideways and gives way, like a ruler pressed from both ends. The longer the piece, the less it can take.`,
    physics: 'A long, slender member under compression bends sideways before it crushes. The longer a strut is, the less compression it can carry before it bends. Wood is weaker and more flexible than steel, which makes long wooden struts especially prone to it.',
  }),
  seeIt: (ctx) => memberTarget(ctx, ctx.result.failure!.memberId!),
};
