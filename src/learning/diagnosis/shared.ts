// Pieces several rules share: the "What happened" sentences for a failed member or anchor, Force Analysis's figure
// beside the test's (decision 5), and See it's targets for a failed member (M9, AC-M9-11, AC-M9-14). DOM-free.
import { materialName } from '../../core/materials';
import { kn, pct, pctAcross } from '../format';
import type { Context } from './context';
import type { Focus, SeeItTarget } from './types';

/** The sentence ending a failure: where the vehicle was, or that the bridge failed under its own weight (or in a disaster). */
function when(ctx: Context): string {
  const f = ctx.result.failure!;
  const v = ctx.lead.name;
  const during = ctx.during.trim();
  if (f.loadCase === 'self-weight') {
    // Traffic can repeat, or be off, in a run with events: "before the car reached the bridge" may not be true.
    return during ? `${during}, with no vehicle on the bridge.` : `under the bridge's own weight, before the ${v} reached the bridge.`;
  }
  return `${during && `${during}, `}when the ${v}'s front wheels were ${pctAcross(f.vehicleXRatio ?? 0)}% across.`;
}

/** "Wood member M14 failed in buckling at 100% of its capacity (… kN against … kN) when the truck's front wheels were 66% across." */
export function memberSentence(ctx: Context): string {
  const f = ctx.result.failure!;
  return `${materialName(f.material ?? 'unknown')} member ${f.memberId} failed in ${f.mode} at ${pct(f.utilisation)}% of its capacity (${kn(f.force)} kN against ${kn(f.capacity)} kN) ${when(ctx)}`;
}

/** "Soil anchor A1 pulled out: the ground had to hold … kN but can hold only … kN (…%), when …" */
export function anchorSentence(ctx: Context): string {
  const f = ctx.result.failure!;
  return `Soil anchor ${f.anchorId} pulled out: the ground had to hold ${kn(f.force)} kN but can hold only ${kn(f.capacity)} kN (${pct(f.utilisation)}%), ${when(ctx)}`;
}

/**
 * Force Analysis's figure at the failure position, or null when the position is null or that analysis is unstable. None for a run
 * with events: that analysis leaves the disaster out.
 */
export function analysisSentence(ctx: Context): string | null {
  const f = ctx.result.failure;
  if (!f || ctx.s === null || ctx.during) return null;
  const a = ctx.stateAtFailure();
  if (!a.stable) return null;
  const u = f.memberId ? a.members[f.memberId]?.utilisation : f.anchorId ? a.reactions[f.anchorId]?.utilisation : null;
  if (u === null || u === undefined || !Number.isFinite(u)) return null;
  const v = ctx.lead.name;
  const u2 = pct(u);
  return `Force Analysis, with the ${v} in the same place, shows ${u2}%.${u2 < 100 ? ` The test can go higher, because the bridge moves and bounces as the ${v} drives on.` : ''}`;
}

/** "What happened" for a member or anchor failure: the test's figures, then Force Analysis's. */
export function failureWhat(ctx: Context): string {
  const f = ctx.result.failure!;
  const first = f.anchorId ? anchorSentence(ctx) : memberSentence(ctx);
  const second = analysisSentence(ctx);
  return second ? `${first} ${second}` : first;
}

/** The failed member's more heavily loaded end in the state at the failure: the larger sum of member-force sizes, `a` on a tie. */
export function heavierEnd(ctx: Context, memberId: string): string | null {
  const m = ctx.design.members.find((q) => q.id === memberId);
  if (!m) return null;
  const a = ctx.stateAtFailure();
  if (!a.stable) return m.a;
  const load = (joint: string) => ctx.design.members.filter((q) => q.a === joint || q.b === joint).reduce((sum, q) => sum + Math.abs(a.memberForces[q.id] ?? 0), 0);
  return load(m.b) > load(m.a) ? m.b : m.a;
}

/** See it for a failed member: Force Analysis at the failure position, the heavier end's free body diagram, the member in focus. */
export function memberTarget(ctx: Context, memberId: string): SeeItTarget {
  const focus: Focus = { kind: 'member', ids: [memberId] };
  return { kind: 'analysis', loadCase: ctx.s === null ? 'self-weight' : 'vehicle', s: ctx.s, joint: heavierEnd(ctx, memberId), focus };
}

/** How a vehicle that left the road ended, as the banner words it. */
export function offEnding(state: string | undefined): string {
  return state === 'hanging' ? 'was left hanging off the edge' : 'fell into the gap';
}

/** The why and the physics of a run with events, once a disaster has started (AC-S3-06, AC-S5-06): the rules' own explain ordinary loads. No advice. */
export function eventWhy({ result, lead, offBank }: Context): string {
  const carrying = result.failure ? result.failure.loadCase === 'vehicle' : result.leftRoad;
  if (result.event?.kind === 'rock') return `${result.event.strength === 'extreme' ? 'A meteor hit the bridge' : 'Falling rocks hit the bridge'}${carrying ? ` while it was carrying the ${lead.name}` : ''}. A bridge that is fine for ordinary traffic can still break when it's hit this hard.`;
  const [did, how] =
    result.event?.kind === 'monster'
      ? ['The monster thumped the road', "it's hit this hard"]
      : result.event?.kind === 'tornado'
      ? [`The tornado lifted the road${offBank ? ' off its bank' : ''}`, 'the wind lifts it this hard']
      : result.event?.kind === 'snow'
      ? ['Snow piled up on every piece', "there's this much extra weight"]
      : ['The earthquake shook the ground under the supports', 'the ground moves'];
  return `${did}${carrying ? ` while the bridge was carrying the ${lead.name}` : ''}. A bridge that is fine for ordinary traffic can still break when ${how}.`;
}
