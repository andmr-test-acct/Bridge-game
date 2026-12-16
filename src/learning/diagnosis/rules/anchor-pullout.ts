import { failureWhat } from '../shared';
import type { Rule } from '../rule';

export const anchorPullout: Rule = {
  id: 'anchor-pullout',
  matches: (ctx) => ctx.result.failure?.mode === 'anchor_pullout',
  variant: () => null,
  card: (ctx) => ({
    title: 'A soil anchor pulled out',
    what: failureWhat(ctx),
    why: `The ground let go of the anchor. Soft ground can only grip so hard, and each anchor carries its share of the bridge and the vehicle. More anchors share the load, and a lighter bridge leaves more grip for the vehicle.`,
    physics: 'Soil can hold only so much. Each soil anchor has a pull-out capacity, the largest force the ground can hold before the anchor comes loose. When the bridge\'s weight and the vehicle\'s push the anchor with more than that, it pulls out and the bridge loses its support.',
    fixes: [
      'Spread the load over more anchors: join the bridge to the ground at more points.',
      'Reduce the load on the anchor: a lighter bridge (wood rather than steel) pushes less on the soil.',
      'Reshape the bridge so the members at that anchor carry the load into the ground rather than pulling it out.',
    ],
  }),
  seeIt: (ctx) => ({ kind: 'analysis', loadCase: ctx.s === null ? 'self-weight' : 'vehicle', s: ctx.s, joint: ctx.result.failure!.anchorId, focus: { kind: 'anchor', ids: [ctx.result.failure!.anchorId!] } }),
};
