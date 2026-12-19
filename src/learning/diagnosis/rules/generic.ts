import { num } from '../../format';
import type { Context } from '../context';
import type { Rule } from '../rule';
import { failureWhat, memberTarget } from '../shared';

/** The first failure is a stone member (M18a2): in tension 'stone-pulled', in compression 'stone-crushed'. Buckling stays plain. */
function stoneVariant(ctx: Context): 'stone-pulled' | 'stone-crushed' | null {
  const f = ctx.result.failure;
  if (f?.memberId && f.material === 'masonry') return f.mode === 'tension' ? 'stone-pulled' : f.mode === 'compression' ? 'stone-crushed' : null;
  return null;
}

export const generic: Rule = {
  id: 'generic',
  matches: () => true,
  variant: (ctx) => stoneVariant(ctx),
  card: (ctx) => {
    const f = ctx.result.failure;
    const stone = stoneVariant(ctx);
    if (f?.memberId && stone === 'stone-pulled') {
      return {
        title: 'Stone is weak when pulled',
        what: failureWhat(ctx),
        why: "Stone holds well when it's squeezed, but its blocks hold on to each other only a little, so this piece was pulled apart. A stone bridge works by its shape: the load keeps every stone squeezed.",
        physics:
          'Masonry is strong in compression and weak in tension: mortar and the grip between blocks resist only a small pull. An arch is shaped so the load runs down and out along it to the supports, keeping the stones in compression. A frame that hangs from the road, like a truss under it, needs some parts to pull.',
        fixes: ['Shape the stone into an arch from ledge to ledge, so the load pushes down and out along it.', 'Rest the road on the arch, so the weight presses on the stone instead of hanging from it.'],
      };
    }
    if (f?.memberId && stone === 'stone-crushed') {
      return {
        title: 'A stone piece was crushed',
        what: failureWhat(ctx),
        why: 'This piece was squeezed harder than stone can take. A deeper arch, or more pieces sharing the load, squeezes each one less.',
        physics:
          'A member in compression is being squeezed, and it broke because it was squeezed harder than stone can take. How hard each piece is squeezed depends on the shape of the arch as well as on the load: a deeper arch pushes less hard.',
        fixes: ['Make the arch deeper, so it pushes less hard.', 'Add pieces so the load is shared.'],
      };
    }
    if (f?.memberId) {
      const tension = f.mode === 'tension';
      return {
        title: tension ? 'A member was pulled apart' : 'A member was crushed',
        what: failureWhat(ctx),
        why: tension
          ? `This piece was pulled harder than its material can take, and it snapped. Steel takes more than wood, and how hard each piece is pulled depends on the shape of your bridge.`
          : `This piece was squeezed harder than its material can take, and it was crushed. Steel takes more than wood, and how hard each piece is squeezed depends on the shape of your bridge.`,
        physics: tension
          ? 'A member in tension is being pulled apart, and it broke because it was pulled harder than its material can take. Every material has a limit like this, and wood\'s is lower than steel\'s. The force in a member depends on the shape of the bridge as well as on the load.'
          : 'A member in compression is being squeezed, and it broke because it was squeezed harder than its material can take. Every material has a limit like this, and wood\'s is lower than steel\'s. The force in a member depends on the shape of the bridge as well as on the load.',
        fixes: ['Use a stronger material for that member (steel is stronger, but heavier and dearer).', 'Share the load: add members so the force is spread over more of them.'],
      };
    }
    if (ctx.result.reason === 'timeout') {
      return {
        title: 'Time ran out',
        what: `Time ran out after ${num(ctx.result.duration)} s before every vehicle crossed.`,
        why: "Nothing broke, but the vehicles didn't all get across before time ran out.",
        physics: 'Nothing broke, but the vehicles did not all get across in time. A vehicle that is slowed down, held up behind another, or stopped by the road ahead can run out the clock. The time limit is part of the level.',
        fixes: ['Check that the road is level and continuous, so the vehicles can keep moving.', 'Watch the replay to see where the vehicles slow down or stop.'],
      };
    }
    return {
      title: 'The test did not pass',
      what: ctx.result.outcome === 'win' ? 'Every vehicle crossed, so there is nothing to explain.' : 'The test ended without every vehicle crossing.',
      why: 'The test ended without every vehicle getting across.',
      physics: 'The test only passes when every vehicle gets across. Watching the replay and Force Analysis shows where the bridge is working hardest.',
      fixes: ['Watch the replay to see where things go wrong.', 'Use Force Analysis to see which members are working hardest.'],
    };
  },
  seeIt: (ctx) => {
    const f = ctx.result.failure;
    if (f?.memberId) return memberTarget(ctx, f.memberId);
    return { kind: 'analysis', loadCase: 'envelope', s: null, joint: null, focus: null };
  },
};
