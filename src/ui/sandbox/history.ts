import type { Game, Place, Screen } from '../../game';

type State = { screen?: Screen; place?: Place; layer?: number; fromSandbox?: boolean };

export function sandboxHistory(game: Game, depth: () => number, dismiss: () => void) {
  let pending = false;

  function save() {
    if (pending) return true;
    const current = history.state as State | null;
    const state: State = { screen: game.screen, place: game.place };
    const layer = current?.layer ?? 0;
    let retreat = 0;
    if (state.screen === 'sandbox') {
      if (current?.screen === 'sandbox') retreat = layer - depth();
      if (!retreat && current?.screen === 'sandbox') return true;
      if (depth()) state.layer = depth();
    } else if (current?.screen === 'sandbox') {
      if (state.screen === 'menu') retreat = layer + 1;
      if (state.screen === 'build') {
        retreat = layer;
        state.fromSandbox = true;
      }
    } else if (state.screen === 'menu' && current?.fromSandbox) {
      retreat = 2;
    } else return false;

    // The controls have already changed the screen. Trim intermediate entries
    // before recording a Build reached from Create.
    try {
      if (retreat > 0) {
        pending = true;
        if (retreat === 1) history.back();
        else history.go(-retreat);
      } else history.pushState(state, '');
    } catch {
      pending = false;
    }
    return true;
  }

  return {
    save,
    back(value: unknown) {
      const state = value as State | null;
      if (pending) {
        pending = false;
        if (state?.screen !== game.screen || (state?.layer ?? 0) !== depth()) save();
        return true;
      }
      if (game.screen !== 'sandbox' || state?.screen !== 'sandbox') return false;
      while (depth() > (state.layer ?? 0)) dismiss();
      return true;
    },
  };
}
