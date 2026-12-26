import { MATERIALS } from '../../../core/materials';
import { failureWhat, memberTarget } from '../shared';
import type { Rule } from '../rule';
import { isMidSpanBottomChord } from './bottom-chord-tension';

export const deckOverload: Rule = {
  id: 'deck-overload',
  matches: (ctx) => {
    const f = ctx.result.failure;
    if (!f?.memberId || (f.mode !== 'tension' && f.mode !== 'compression')) return false;
    const m = ctx.design.members.find((q) => q.id === f.memberId);
    return !!m && MATERIALS[m.material].deck && !isMidSpanBottomChord(ctx);
  },
  variant: () => null,
  card: (ctx) => ({
    title: 'The road was doing too much',
    what: failureWhat(ctx),
    why: `The road was helping to hold the bridge up, and it was stretched or squeezed harder than it can take. The longer the stretch between supports, and the flatter the bridge beside it, the harder the road has to work.`,
    physics: 'The road carries part of the bridge\'s pull between its supports, and a chord\'s force grows with the span and shrinks with depth: chord force ≈ bending moment ÷ depth. A long stretch of road with little truss depth beside it takes a big force. When that passes what the road can take, the road member fails.',
  }),
  seeIt: (ctx) => memberTarget(ctx, ctx.result.failure!.memberId!),
};
