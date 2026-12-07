import { failureWhat, memberTarget } from '../shared';
import type { Rule } from '../rule';

export const buckling: Rule = {
  id: 'buckling',
  matches: (ctx) => ctx.result.failure?.mode === 'buckling',
  variant: () => null,
  card: (ctx) => ({
    title: 'A long member buckled',
    what: failureWhat(ctx),
    why: `A long piece that's being squeezed bends sideways and gives way, like a ruler pressed from both ends. The longer the piece, the less it can take: twice as long holds only a quarter as much.`,
    physics: 'A long, slender member under compression bends sideways before it crushes. The compression it can carry falls with the square of its length (capacity ∝ 1/L²), so a strut twice as long carries only a quarter as much. Wood is weaker and more flexible than steel, which makes long wooden struts especially prone to it.',
    fixes: [
      'You could shorten it by adding a joint and bracing the middle, so each piece is half as long and carries about four times the load.',
      'Use a stiffer material (steel is stronger, but heavier and dearer).',
    ],
  }),
  seeIt: (ctx) => memberTarget(ctx, ctx.result.failure!.memberId!),
};
