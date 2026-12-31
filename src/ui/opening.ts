// The opening screen (M20c1; M27 AC-M27-07 to 09): the scenery, the title on its two boards, the message once every open
// level is passed, Continue, and four signs hung under the front bridge. The scenery and the words are made when the screen shows; the scenery goes when it's left.
import { NEW_SECTIONS } from '../game/whats-new';
import type { Game } from '../game';
import { PACKS } from '../levels/packs';
import { siteOf } from '../sandbox/sites';
import { openingScene } from './opening-scene';
import { signsOpen, startMessage, startState } from './start-state';
import { button, el } from './dom';

/** The game's name, typed once. */
export const GAME_NAME = 'Bridge Builder';

export { el }; // for the sandbox's list

export const PLAY = '<svg class="play" viewBox="0 0 12 14" aria-hidden="true"><path d="M1.5 1.5v11L11 7z" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';

/** Each sign's test id, name, line and icon. */
export const SIGNS = [
  ['menu-play', 'Build', 'Levels to solve', 'M2 18l6-11h8l6 11zM8 7l4 11 4-11'],
  ['menu-discover', 'Discover', 'Famous bridges', 'M2 16h20M6 4v17M18 4v17M2 15q3-1 4-11 6 14 12 0 1 10 4 11'],
  ['menu-sandbox', 'Create', 'No budget, no limits', 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4'],
  ['menu-survive', 'Survive', 'Disasters!', 'M2 12h5l3 3-2 6M14 21l1-7 7-1M9 3l2 4M16 4l-2 3'],
] as const;
export const signIcon = (path: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const LOCK = 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3';

/** Every sign open, for tests; never in the production build. */
function testOpen(): boolean {
  if (typeof __BRIDGE_TEST_HOOK__ !== 'undefined' && __BRIDGE_TEST_HOOK__) {
    try {
      return localStorage.getItem('bridge-game.test.open-all') === '1';
    } catch {
      /* no storage */
    }
  }
  return false;
}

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
  const nav = el('div', { class: 'go' });
  nav.append(message, go);
  const opens = [
    () => game.navigate('levels'),
    () => game.famous.enter(),
    () => game.navigate('sandbox'),
    () => game.navigate('destroy', { kind: 'sandbox-copy' }),
  ];
  const signs = el('div', { class: 'signs' });
  signs.append(...SIGNS.map(([id], i) => {
    const sign = button(id, '', () => {
      if (!sign.ariaDisabled) opens[i]();
    });
    return sign;
  }));
  menu.append(scenery, title, nav, signs);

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
        let words = `Create · ${level.name}`;
        open = () => game.openSandbox(level.id);
        if (target.kind === 'save') {
          words = `Create · ${target.name}`;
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
      const all = signsOpen(game.progress) || testOpen();
      SIGNS.forEach(([, name, line, icon], i) => {
        const sign = signs.children[i] as HTMLElement;
        const locked = i > 0 && !all;
        sign.ariaDisabled = locked ? 'true' : null;
        sign.innerHTML = `<b><span${locked ? ' data-testid="menu-lock"' : ''} aria-hidden="true">${signIcon(locked ? LOCK : icon)}</span>${name}</b><small>${locked ? 'Unlocked after Level 2' : line}</small>`;
        if (i && game.whatsNew.isNew(NEW_SECTIONS[i - 1])) sign.append(el('span', { 'data-testid': 'menu-new' }, 'New'));
      });
      signs.firstElementChild!.className = target ? '' : 'primary';
    },
    dispose() {
      window.removeEventListener('resize', onResize);
      menu.remove();
    },
  };
}
