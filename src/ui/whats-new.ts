import { NEW_SECTIONS, type WhatsNew } from '../game/whats-new';
import { button, el } from './dom';
import { SIGNS, signIcon } from './opening';

const LINES = [
  'explore famous bridges and change them.',
  'build what you like, with no budget or limits.',
  'hit bridges with earthquakes, tornadoes and monsters.',
];

export function mountWhatsNew(root: HTMLElement, news: WhatsNew, next: HTMLButtonElement, menu: () => void) {
  const card = el('dialog', { class: 'whats-new', 'data-testid': 'whats-new-card', 'aria-labelledby': 'whats-new-title' });
  const title = el('h2', { id: 'whats-new-title' }, 'Basics mastered!');
  const actions = el('footer');
  let goToMenu: boolean | undefined;
  const dismiss = (menuRequested = false) => {
    if (goToMenu !== undefined) return;
    goToMenu = menuRequested;
    history.back();
  };
  const see = button('whats-new-see', "See what's new", () => dismiss(true), 'primary');
  const keep = button('whats-new-keep', 'Keep building', () => dismiss());
  actions.append(see, keep);
  card.append(title, el('p', {}, 'Three new areas are open.'), ...NEW_SECTIONS.map((section, i) => {
    const [, name, , path] = SIGNS[i + 1];
    const line = el('p', { 'data-testid': `whats-new-${section}` });
    line.innerHTML = `${signIcon(path)}<b>${name}:</b> ${LINES[i]}`;
    return line;
  }), el('p', {}, 'Any time: Levels, then Menu.'), actions);
  root.append(card);
  card.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || document.activeElement !== (e.shiftKey ? see : keep)) return;
    e.preventDefault();
    (e.shiftKey ? keep : see).focus();
  });

  return {
    update() {
      if (!news.card || card.open) return;
      // An entry over this result lets browser Back dismiss only the card.
      history.pushState(history.state, '');
      card.showModal();
      see.focus();
    },
    escape() {
      if (!card.open) return false;
      dismiss();
      return true;
    },
    back() {
      if (!card.open) return false;
      news.closeCard();
      card.close();
      if (goToMenu) menu();
      else next.focus();
      return true;
    },
    dispose() {
      card.remove();
    },
  };
}
