// The opening screen (M20c1, AC-M20-02 to 05): the scenery, the title on its two boards, the message once every open level
// is passed, and the buttons. The scenery and the words are made when the screen shows; the scenery goes when it's left.
import type { Game } from '../game';
import { PACKS } from '../levels/packs';
import { siteOf } from '../sandbox/sites';
import { openingScene } from './opening-scene';
import { startMessage, startState } from './start-state';
import { button, el } from './dom';

/** The game's name, typed once. */
export const GAME_NAME = 'Bridge Builder';

export { el }; // for the sandbox's list

export const PLAY = '<svg class="play" viewBox="0 0 12 14" aria-hidden="true"><path d="M1.5 1.5v11L11 7z" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';

export function mountOpening(game: Game): { menu: HTMLElement; update(shown: boolean): void; dispose(): void } {
  const menu = el('div', { class: 'screen menu', 'data-testid': 'main-menu', role: 'dialog', 'aria-label': 'Main menu' });
  const scenery = el('div', { class: 'scenery', 'data-testid': 'screen-scenery' });

  // Each word on its own board; a screen reader hears the heading's name, not the letters.
  const title = el('h1', { class: 'title', 'aria-label': GAME_NAME });
  for (const word of GAME_NAME.split(' ')) {
    const board = el('span', { class: 'word', 'data-testid': 'title-board', 'aria-hidden': 'true' });
    board.append(...[...word].map((c) => el('i', {}, c)));
    title.append(board, ' ');
  }

  const message = el('div', { class: 'done', 'data-testid': 'menu-message' });
  const lines = (['title', 'stars', 'how'] as const).map((k) => [k, el('div', { 'data-testid': `menu-message-${k}` })] as const);
  message.append(...lines.map(([, e]) => e));

  let open = () => {};
  const go = button('menu-continue', '', () => open(), 'primary big');
  const play = button('menu-play', '', () => game.navigate('levels'));
  const nav = el('div', { class: 'go' });
  // Side by side (M26): a fourth row would crowd the scenery.
  const pair = el('div', { class: 'go-pair' });
  pair.append(button('menu-discover', 'Discover', () => game.famous.enter()), button('menu-sandbox', 'Sandbox', () => game.navigate('sandbox')));
  nav.append(message, go, play, pair);
  menu.append(scenery, title, nav);

  const draw = () => (scenery.innerHTML = openingScene(window.innerWidth, window.innerHeight));
  let was = false;
  // A resize redraws the scenery only, so the keyboard focus stays where it was.
  const onResize = () => {
    if (was) draw();
  };
  window.addEventListener('resize', onResize);

  return {
    menu,
    update(shown) {
      menu.hidden = !shown;
      if (shown === was) return;
      was = shown;
      if (!shown) {
        scenery.replaceChildren();
        return;
      }
      draw();
      const state = startState(game.progress);
      // The last bridge you changed (M24); with none, the first level without a star.
      const target = game.resume ?? (state.kind === 'continue' && state.next ? { kind: 'level' as const, ...state.next } : null);
      go.hidden = !target;
      if (target) {
        const { level } = siteOf(target.kind === 'free' ? target.site : undefined);
        let words = `Sandbox · ${level.name}`;
        open = () => game.openSandbox(level.id);
        if (target.kind === 'save') {
          words = `Sandbox · ${target.name}`;
          open = () => game.navigate('build', { kind: 'sandbox-save', saveId: target.saveId });
        } else if (target.kind === 'level') {
          const pack = target.pack === 'main' ? 'Level' : PACKS.find((p) => p.id === target.pack)!.title;
          words = `${pack} ${target.number} · ${target.name}`;
          open = () => game.openLevel(target.index);
        }
        go.innerHTML = `<b>${PLAY}Continue</b>`;
        go.append(el('small', {}, words));
      }
      message.hidden = state.kind !== 'complete';
      if (!message.hidden) {
        const words = startMessage(state);
        for (const [k, e] of lines) {
          e.textContent = words[k];
          e.hidden = !words[k];
        }
        message.classList.toggle('all', state.master);
      }
      play.innerHTML = state.kind === 'new' ? `${PLAY}Play` : 'Choose a level';
      play.className = target ? '' : 'primary big';
    },
    dispose() {
      window.removeEventListener('resize', onResize);
      menu.remove();
    },
  };
}
