// The bridge card and the bridge book (M18b1, AC-M18-17, AC-M18-18). DOM. The card shows the real bridge behind a world level:
// beside the result panel on a first pass (placed by layout-dom), or in the middle of the screen when opened from the book.
// The book lists the pack's levels, a card for each level with a star and a locked line for the rest.
import type { Game } from '../game';
import { listAnd } from '../learning/format';
import { setText } from './set-text';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
}

export interface BridgeCardView {
  update(): void;
  dispose(): void;
}

export function mountBridgeCard(root: HTMLElement, game: Game): BridgeCardView {
  // ---- the card ----
  const card = el('div', { class: 'bridge-card', 'data-testid': 'bridge-card', role: 'dialog', 'aria-label': 'About the real bridge' });
  const close = el('button', { type: 'button', class: 'bridge-card-close', 'data-testid': 'bridge-card-close', 'aria-label': 'Close' }, '×');
  close.addEventListener('mousedown', (e) => e.preventDefault());
  close.addEventListener('click', () => game.closeCard());
  const kicker = el('div', { class: 'bridge-card-kicker', 'data-testid': 'bridge-card-kicker' }, 'Inspired by a real bridge');
  const name = el('h3', { class: 'bridge-card-name', 'data-testid': 'bridge-card-name' });
  const place = el('div', { class: 'bridge-card-place', 'data-testid': 'bridge-card-place' });
  const year = el('div', { class: 'bridge-card-year', 'data-testid': 'bridge-card-year' });
  const span = el('div', { class: 'bridge-card-span', 'data-testid': 'bridge-card-span' });
  const why = el('p', { class: 'bridge-card-why', 'data-testid': 'bridge-card-why' });
  const more = el('p', { class: 'bridge-card-more', 'data-testid': 'bridge-card-more' });
  const link = el('a', { class: 'bridge-card-link', 'data-testid': 'bridge-card-link', target: '_blank', rel: 'noopener' }, 'Read more on Wikipedia');
  const play = el('button', { type: 'button', class: 'primary bridge-card-play', 'data-testid': 'bridge-card-play' }, 'Play this level');
  play.addEventListener('mousedown', (e) => e.preventDefault());
  play.addEventListener('click', () => {
    const id = game.cardView?.levelId;
    const index = id ? game.levelList().findIndex((l) => l.id === id) : -1;
    if (index >= 0) game.openLevel(index);
  });

  // ---- the book ----
  const layer = el('div', { class: 'bridge-book-layer', 'data-testid': 'bridge-book-layer' });
  const book = el('div', { class: 'bridge-book', 'data-testid': 'bridge-book', role: 'dialog', 'aria-label': 'Bridge book' });
  const bookClose = el('button', { type: 'button', class: 'bridge-book-close', 'data-testid': 'bridge-book-close', 'aria-label': 'Close' }, '×');
  bookClose.addEventListener('mousedown', (e) => e.preventDefault());
  bookClose.addEventListener('click', () => game.closeBook());
  const bookTitle = el('h2', {}, 'Bridge book');
  const list = el('div', { class: 'bridge-book-list' });
  book.append(bookClose, bookTitle, list);
  layer.append(book);
  layer.addEventListener('click', (e) => {
    if (e.target === layer) game.closeBook();
  });

  // Closed, neither is on the page (M18b1: the tests count them).

  let bookKey = '';
  let cardShape = '';
  const update = () => {
    // The book.
    const bookOpen = game.bookPack !== null;
    if (!bookOpen) {
      bookKey = '';
      layer.remove();
    } else {
      if (!layer.isConnected) root.append(layer);
      const entries = game.bookEntries();
      const key = JSON.stringify(entries);
      if (key !== bookKey) {
        bookKey = key;
        list.replaceChildren(
          ...entries.map((e) => {
            const item = el('div', { class: 'bridge-book-entry', 'data-testid': 'bridge-book-entry', 'data-level-id': e.levelId, 'data-state': e.state });
            if (e.state === 'open' && e.card) {
              item.append(el('span', { class: 'bridge-book-name' }, e.card.name), el('span', { class: 'bridge-book-place' }, e.card.place), el('span', { class: 'bridge-book-level' }, `Level ${e.number} · ${e.name}`));
              const a = el('a', { class: 'bridge-book-link', 'data-testid': 'bridge-book-link', href: e.card.link, target: '_blank', rel: 'noopener' }, 'Read more on Wikipedia');
              a.addEventListener('click', (ev) => ev.stopPropagation());
              item.append(a);
              item.setAttribute('role', 'button');
              item.tabIndex = 0;
              item.addEventListener('click', () => game.openCard(e.levelId, 'book'));
              item.addEventListener('keydown', (ev) => {
                if (ev.target === item && (ev.key === 'Enter' || ev.key === ' ')) {
                  ev.preventDefault();
                  game.openCard(e.levelId, 'book');
                }
              });
            } else {
              item.append(el('span', { class: 'bridge-book-locked' }, `Pass Level ${e.number} · ${e.name} to add this card.`));
            }
            return item;
          }),
        );
      }
    }
    // The card: beside the result panel (hidden while the replay covers it), or from the book.
    const view = game.cardView;
    const data = view ? game.cardOfLevel(view.levelId) : null;
    const showing = !!view && !!data && (view.from === 'book' ? bookOpen : game.screen === 'build' && !!game.result && !game.replay);
    if (!showing || !view || !data) {
      card.remove();
      cardShape = '';
      return;
    }
    if (!card.isConnected) root.append(card);
    card.dataset.from = view.from;
    card.dataset.levelId = view.levelId;
    setText(name, data.name);
    setText(place, data.place);
    setText(year, data.year);
    setText(span, data.span);
    setText(why, data.why);
    link.setAttribute('href', data.link);
    setText(more, data.more.length ? `More like this: ${listAnd(data.more)}` : '');
    const shape = `${data.more.length > 0}|${view.from}`;
    if (shape !== cardShape) {
      cardShape = shape;
      card.replaceChildren(close, kicker, name, place, year, span, why, ...(data.more.length ? [more] : []), link, ...(view.from === 'book' ? [play] : []));
    }
    if (view.from === 'book') {
      card.style.left = '';
      card.style.top = '';
      card.style.width = '';
      card.style.height = '';
      card.style.maxHeight = '';
    }
  };
  update();
  const off = game.subscribe(() => update());
  return {
    update,
    dispose() {
      off();
      layer.remove();
      card.remove();
    },
  };
}
