import { failureWhat } from '../shared';
import type { Context } from '../context';
import type { Rule } from '../rule';
import { solveTruss } from '../../../physics/static/solver';
import { modelFromDesign } from '../../../physics/static/analyse';
import type { Design } from '../../../core/design';

/** The cables that are slack in the state at the failure. */
function slackCables(ctx: Context): string[] {
  const a = ctx.stateAtFailure();
  return a.slack.filter((id) => ctx.design.members.find((m) => m.id === id)?.material === 'cable');
}

function sharedJoint(ctx: Context, cableId: string, memberId: string | null): string | null {
  const cable = ctx.design.members.find((m) => m.id === cableId)!;
  const failed = memberId ? ctx.design.members.find((m) => m.id === memberId) : null;
  if (!failed) return null;
  return [failed.a, failed.b].find((j) => j === cable.a || j === cable.b) ?? null;
}

export const cableSlackCollapse: Rule = {
  id: 'cable-slack-collapse',
  matches: (ctx) => {
    if (!ctx.design.members.some((m) => m.material === 'cable')) return false;
    if (ctx.mechanism().unstable) return false;
    const slack = slackCables(ctx);
    if (!slack.length) return false;
    const failedId = ctx.result.failure?.memberId ?? null;
    if (slack.some((id) => sharedJoint(ctx, id, failedId))) return true;
    // Or the state without the slack cables is unstable.
    const without: Design = { ...ctx.design, members: ctx.design.members.filter((m) => !slack.includes(m.id)) };
    return !solveTruss(modelFromDesign(ctx.level, without)).stable;
  },
  variant: () => null,
  card: (ctx) => ({
    title: 'A cable went slack and the bridge collapsed',
    what: ctx.result.failure?.memberId ? failureWhat(ctx) : `A cable went slack: cable ${slackCables(ctx)[0]} was asked to push, and the bridge couldn't carry the load without it.`,
    why: `A cable is like a rope: it can pull, but it can't push. This one was in a place where something had to push, so it went floppy and the bridge lost that support.`,
    physics: 'A cable can only pull: it goes slack as soon as it is asked to push. Here a cable that needed to act as a strut went slack, so the rest of the bridge lost part of its support and the load took a different path. A cable is only useful where the force on it is a pull.',
    fixes: [
      'Replace the cable with a wood or steel member, which can push as well as pull (it must then carry the compression without buckling).',
      'Reshape the bridge so the cable stays in tension: a cable that hangs from above, or ties two points apart, is pulled rather than pushed.',
    ],
  }),
  seeIt: (ctx) => {
    const slack = slackCables(ctx);
    const failedId = ctx.result.failure?.memberId ?? null;
    const cableId = slack.find((id) => sharedJoint(ctx, id, failedId)) ?? slack[0];
    const cable = ctx.design.members.find((m) => m.id === cableId)!;
    const joint = sharedJoint(ctx, cableId, failedId) ?? cable.a;
    return { kind: 'analysis', loadCase: ctx.s === null ? 'self-weight' : 'vehicle', s: ctx.s, joint, focus: { kind: 'member', ids: [cableId] } };
  },
};
