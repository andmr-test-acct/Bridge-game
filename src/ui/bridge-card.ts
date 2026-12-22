// The bridge card and the bridge book (M18b1, AC-M18-17, AC-M18-18). DOM. The card shows the real bridge behind a world level:
// beside the result panel on a first pass (placed by layout-dom), or in the middle of the screen when opened from the book.
// The book (M18b3) is a travel diary: one spread per level, a stamp when passed, an empty outline while locked.
import type { BridgeCard } from '../core/level';
import type { Game } from '../game';
import { listAnd } from '../learning/format';
import { setText } from './set-text';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
}

/** A drawing's frame: the card's picture inside it (M18b3). The picture is checked by the schema (a few shapes, no scripts), so it is set as markup. */
function drawingBox(testId: string, cls: string): { box: HTMLElement; set(picture: string | null): void } {
  const box = el('div', { class: cls, 'data-testid': testId, 'aria-hidden': 'true' });
  let shown = '';
  return {
    box,
    set(picture) {
      const next = picture ?? '';
      if (next === shown) return;
      shown = next;
      box.innerHTML = next;
    },
  };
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
  const cardDrawing = drawingBox('bridge-card-drawing', 'bridge-card-drawing');
  const name = el('h3', { class: 'bridge-card-name', 'data-testid': 'bridge-card-name' });
  const place = el('div', { class: 'bridge-card-place', 'data-testid': 'bridge-card-place' });
  const year = el('div', { class: 'bridge-card-year', 'data-testid': 'bridge-card-year' });
  const span = el('div', { class: 'bridge-card-span', 'data-testid': 'bridge-card-span' });
  const about = el('p', { class: 'bridge-card-about', 'data-testid': 'bridge-card-about' });
  const more = el('p', { class: 'bridge-card-more', 'data-testid': 'bridge-card-more' });
  const link = el('a', { class: 'bridge-card-link', 'data-testid': 'bridge-card-link', target: '_blank', rel: 'noopener' }, 'Read more on Wikipedia');
  const play = el('button', { type: 'button', class: 'primary bridge-card-play', 'data-testid': 'bridge-card-play' }, 'Play this level');
  play.addEventListener('mousedown', (e) => e.preventDefault());
  play.addEventListener('click', () => {
    const id = game.cardView?.levelId;
    const index = id ? game.levelList().findIndex((l) => l.id === id) : -1;
    if (index >= 0) game.openLevel(index);
  });

  // ---- the book (M18b3, AC-M18-50): grape cover, ruled paper, numbered tabs on the right edge ----
  const layer = el('div', { class: 'bridge-book-layer', 'data-testid': 'bridge-book-layer' });
  const book = el('div', { class: 'bridge-book', 'data-testid': 'bridge-book', role: 'dialog', 'aria-label': 'Bridge book' });
  const bookClose = el('button', { type: 'button', class: 'bridge-book-close', 'data-testid': 'bridge-book-close', 'aria-label': 'Close' }, '×');
  bookClose.addEventListener('mousedown', (e) => e.preventDefault());
  bookClose.addEventListener('click', () => game.closeBook());
  const bookTitle = el('h2', {}, 'Bridge book');
  const bookCount = el('span', { class: 'bridge-book-count' });
  const prev = el('button', { type: 'button', class: 'bridge-book-prev', 'data-testid': 'bridge-book-prev' }, '← Previous');
  const next = el('button', { type: 'button', class: 'bridge-book-next', 'data-testid': 'bridge-book-next' }, 'Next →');
  for (const [b, d] of [[prev, -1], [next, 1]] as const) {
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', () => game.turnBook(game.bookPage + d));
  }
  const spreadHost = el('div', { class: 'bridge-book-spread' });
  const tabs = el('div', { class: 'bridge-book-tabs' });
  const footer = el('div', { class: 'bridge-book-footer' });
  footer.append(prev, next);
  const head = el('div', { class: 'bridge-book-head' });
  head.append(bookTitle, bookCount, bookClose);
  const body = el('div', { class: 'bridge-book-body' });
  body.append(spreadHost, tabs);
  book.append(head, body, footer);
  layer.append(book);
  layer.addEventListener('click', (e) => {
    if (e.target === layer) game.closeBook();
  });
  // A swipe of more than 60 px, mostly sideways, turns the page; the arrow keys too.
  let swipe: { x: number; y: number; id: number } | null = null;
  spreadHost.addEventListener('pointerdown', (e) => {
    swipe = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  spreadHost.addEventListener('pointerup', (e) => {
    const s = swipe;
    swipe = null;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - s.y)) game.turnBook(game.bookPage + (dx < 0 ? 1 : -1));
  });
  spreadHost.addEventListener('pointercancel', () => (swipe = null));
  const onKey = (e: KeyboardEvent) => {
    if (game.bookPack === null || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    game.turnBook(game.bookPage + (e.key === 'ArrowRight' ? 1 : -1));
  };
  document.addEventListener('keydown', onKey);

  /** The stamp: two grape rings, the name round the top, the place round the bottom, PASSED and a star in the middle. Locked: an empty dashed ring. */
  const stampOf = (card: BridgeCard | null): HTMLElement => {
    const box = el('div', { class: 'bridge-book-stamp', 'data-testid': 'bridge-book-stamp', 'data-state': card ? 'passed' : 'locked', 'aria-hidden': 'true' });
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    const add = (tag: string, attrs: Record<string, string>, text = '') => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      if (text) n.textContent = text;
      svg.append(n);
      return n;
    };
    if (!card) {
      add('circle', { cx: '60', cy: '60', r: '54', fill: 'none', stroke: '#9a86b3', 'stroke-width': '2.5', 'stroke-dasharray': '6 5' });
    } else {
      add('circle', { cx: '60', cy: '60', r: '56', fill: 'none', stroke: '#5a2d82', 'stroke-width': '3' });
      add('circle', { cx: '60', cy: '60', r: '31', fill: 'none', stroke: '#5a2d82', 'stroke-width': '1.5' });
      add('path', { id: 'stamp-top', d: 'M 22 60 A 38 38 0 0 1 98 60', fill: 'none' });
      add('path', { id: 'stamp-bottom', d: 'M 11 60 A 49 49 0 0 0 109 60', fill: 'none' });
      const arc = (id: string, text: string) => {
        const size = Math.max(8.5, Math.min(12, 120 / (0.62 * text.length)));
        const t = add('text', { 'font-size': String(size), 'font-weight': '700', fill: '#5a2d82', 'text-anchor': 'middle', 'letter-spacing': '0.5' });
        const tp = document.createElementNS(NS, 'textPath');
        tp.setAttribute('href', `#${id}`);
        tp.setAttribute('startOffset', '50%');
        tp.textContent = text;
        t.append(tp);
      };
      arc('stamp-top', card.name.toUpperCase());
      arc('stamp-bottom', card.place.toUpperCase());
      add('text', { x: '60', y: '58', 'font-size': '13', 'font-weight': '800', fill: '#5a2d82', 'text-anchor': 'middle' }, 'PASSED');
      add('text', { x: '60', y: '74', 'font-size': '14', fill: '#5a2d82', 'text-anchor': 'middle' }, '★');
    }
    box.append(svg);
    return box;
  };

  const spreadOf = (e: ReturnType<Game['bookEntries']>[number], index: number): HTMLElement => {
    const open = e.state === 'open' && !!e.card;
    const card = open ? e.card : null;
    const sp = el('div', { class: 'bridge-book-page', 'data-testid': 'bridge-book-page', 'data-level-id': e.levelId, 'data-state': open ? 'open' : 'locked', 'data-index': String(index) });
    const frame = drawingBox('bridge-book-drawing', open ? 'bridge-book-drawing' : 'bridge-book-drawing empty');
    if (card) frame.set(card.picture);
    const label = el('div', { class: 'bridge-book-level' }, `Level ${e.number} · ${e.name}`);
    const left = el('div', { class: 'bridge-book-left' });
    left.append(frame.box, label, stampOf(card));
    const right = el('div', { class: 'bridge-book-right' });
    if (card) {
      const chips = el('div', { class: 'bridge-book-chips' });
      chips.append(el('span', { 'data-testid': 'bridge-book-year' }, card.year), el('span', { 'data-testid': 'bridge-book-span' }, card.span));
      const link = el('a', { class: 'bridge-book-link', 'data-testid': 'bridge-book-link', href: card.link, target: '_blank', rel: 'noopener' }, 'Read more on Wikipedia');
      const play = el('button', { type: 'button', class: 'primary bridge-book-play', 'data-testid': 'bridge-book-play' }, 'Play this level');
      play.addEventListener('click', () => {
        const at = game.levelList().findIndex((l) => l.id === e.levelId);
        if (at >= 0) game.openLevel(at);
      });
      right.append(
        el('div', { class: 'bridge-book-kicker' }, 'Inspired by a real bridge'),
        el('h3', { class: 'bridge-book-name', 'data-testid': 'bridge-book-name' }, card.name),
        el('div', { class: 'bridge-book-place', 'data-testid': 'bridge-book-place' }, card.place),
        chips,
        el('p', { class: 'bridge-book-about', 'data-testid': 'bridge-book-about' }, card.about),
        ...(card.more.length ? [el('p', { class: 'bridge-book-more', 'data-testid': 'bridge-book-more' }, `More like this: ${listAnd(card.more)}.`)] : []),
        el('p', { class: 'bridge-book-why', 'data-testid': 'bridge-book-why' }, `Why this structure works: ${card.why}`),
        el('div', { class: 'bridge-book-actions' }),
      );
      right.lastElementChild!.append(link, play);
    } else {
      right.append(el('div', { class: 'bridge-book-kicker' }, 'Not visited yet'), el('h3', { class: 'bridge-book-name' }, 'A blank page'), el('p', { class: 'bridge-book-about' }, `Pass Level ${e.number} · ${e.name} to add this card.`));
    }
    sp.append(left, right);
    return sp;
  };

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
      const page = Math.min(game.bookPage, Math.max(0, entries.length - 1));
      const key = JSON.stringify([entries, page]);
      if (key !== bookKey) {
        bookKey = key;
        setText(bookCount, `${entries.filter((e) => e.state === 'open').length} of ${entries.length} stamped`);
        prev.disabled = page <= 0;
        next.disabled = page >= entries.length - 1;
        if (entries[page]) spreadHost.replaceChildren(spreadOf(entries[page], page));
        tabs.replaceChildren(
          ...entries.map((e, i) => {
            const tab = el('button', { type: 'button', class: 'bridge-book-entry', 'data-testid': 'bridge-book-entry', 'data-level-id': e.levelId, 'data-state': e.state, 'aria-label': e.state === 'open' ? `Level ${e.number} · ${e.name}` : `Level ${e.number}, not yet visited` });
            if (i === page) tab.setAttribute('aria-current', 'true');
            tab.append(el('span', { class: 'bridge-book-dot' }), String(e.number));
            tab.addEventListener('mousedown', (ev) => ev.preventDefault());
            tab.addEventListener('click', () => game.turnBook(i));
            return tab;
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
    cardDrawing.set(data.picture);
    setText(name, data.name);
    setText(place, data.place);
    setText(year, data.year);
    setText(span, data.span);
    setText(about, data.about);
    link.setAttribute('href', data.link);
    setText(more, data.more.length ? `More like this: ${listAnd(data.more)}` : '');
    const shape = `${data.more.length > 0}|${view.from}`;
    if (shape !== cardShape) {
      cardShape = shape;
      card.replaceChildren(close, kicker, cardDrawing.box, name, place, year, span, about, ...(data.more.length ? [more] : []), link, ...(view.from === 'book' ? [play] : []));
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
      document.removeEventListener('keydown', onKey);
      layer.remove();
      card.remove();
    },
  };
}
