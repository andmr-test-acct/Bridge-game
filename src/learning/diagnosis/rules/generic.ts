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
        title: "Stone is weak when it's stretched",
        what: failureWhat(ctx),
        why: 'In this game, stone can take a small pull, but its limit is low. In Force Analysis, red stone is squeezed and happy; blue stone is stretched. Keep the blue pieces few and short.',
        physics:
          'Masonry is strong in compression and weak in tension: mortar and the grip between blocks resist only a small pull. An arch is shaped so the load runs down and out along it to the supports, keeping the stones in compression. A frame that hangs from the road, like a truss under it, needs some parts to pull.',
      };
    }
    if (f?.memberId && stone === 'stone-crushed') {
      return {
        title: 'Every stone has a limit',
        what: failureWhat(ctx),
        why: 'This piece was squeezed harder than stone can take. A deeper arch, or more pieces sharing the load, squeezes each one less.',
        physics:
          'A member in compression is being squeezed, and it broke because it was squeezed harder than stone can take. How hard each piece is squeezed depends on the shape of the arch as well as on the load: a deeper arch pushes less hard.',
      };
    }
    if (f?.memberId) {
      const tension = f.mode === 'tension';
      return {
        title: 'Every piece has a limit',
        what: failureWhat(ctx),
        why: tension
          ? `This piece was stretched harder than its material can take, and it snapped. Steel takes more than wood, and how hard each piece is stretched depends on the shape of your bridge.`
          : `This piece was squeezed harder than its material can take, and it was crushed. Steel takes more than wood, and how hard each piece is squeezed depends on the shape of your bridge.`,
        physics: tension
          ? 'A member in tension is being pulled apart, and it broke because it was stretched harder than its material can take. Every material has a limit like this, and wood\'s is lower than steel\'s. The force in a member depends on the shape of the bridge as well as on the load.'
          : 'A member in compression is being squeezed, and it broke because it was squeezed harder than its material can take. Every material has a limit like this, and wood\'s is lower than steel\'s. The force in a member depends on the shape of the bridge as well as on the load.',
      };
    }
    if (ctx.result.reason === 'timeout') {
      return {
        title: 'The traffic has to cross in time',
        what: `Time ran out after ${num(ctx.result.duration)} s${ctx.during && `,${ctx.during},`} before every vehicle crossed.`,
        why: "Nothing broke, but the vehicles didn't all get across before time ran out.",
        physics: 'Nothing broke, but the vehicles did not all get across in time. A vehicle that is slowed down, held up behind another, or stopped by the road ahead can run out the clock. The time limit is part of the level.',
      };
    }
    return {
      title: 'The traffic has to get across',
      what: ctx.result.outcome === 'win' ? 'Every vehicle crossed, so there is nothing to explain.' : `The test ended without every vehicle crossing${ctx.during}.`,
      why: 'The test ended without every vehicle getting across.',
      physics: 'The test only passes when every vehicle gets across. Watching the replay and Force Analysis shows where the bridge is working hardest.',
    };
  },
  seeIt: (ctx) => {
    const f = ctx.result.failure;
    if (f?.memberId) return memberTarget(ctx, f.memberId);
    return { kind: 'analysis', loadCase: 'envelope', s: null, joint: null, focus: null };
  },
};
