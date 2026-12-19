// The game-loop screens (M6): main menu, level select, the result panel over the
// frozen scene, and the "can't save" notice. DOM. Test IDs are part of the M6
// contract (docs/acceptance/M06-game-loop.md).
import type { Game } from '../game';
import { assistedLine, starsLabel } from '../learning/hints';
import { ALL_LEVELS, packLabelOf, packOf } from '../levels/packs';
import { levelTitle } from './level-title';
import type { StarState } from '../scoring/stars';
import { starStates } from '../scoring/stars';
import { setText } from './set-text';
import { icon, iconise, starSvg } from './chrome';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
}

function button(testId: string, label: string, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = el('button', { type: 'button', 'data-testid': testId, ...(cls ? { class: cls } : {}) }, label);
  b.addEventListener('mousedown', (e) => e.preventDefault());
  b.addEventListener('click', onClick);
  return b;
}

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/** Three star elements, each one drawn star (M14e2, AC-M14-36); `px` is the size: 20 on the result panel, 16 on tiles. */
function starElements(testId: string, states: readonly StarState[], px: number): HTMLElement[] {
  return states.map((state) => {
    const star = el('span', { class: 'star', 'data-testid': testId, 'data-state': state, role: 'img', 'aria-label': state === 'assisted' ? 'star earned with help' : state === 'solid' ? 'star earned' : 'star not earned' });
    star.append(starSvg(state, px));
    if (state === 'assisted') star.title = 'Earned with help';
    return star;
  });
}

/** Each earned star pops in: scale 0.3 to 1.15 to 1 and opacity 0 to 1 over 120 ms, k x 120 ms after the panel opens (AC-M14-37). */
function popIn(stars: readonly HTMLElement[]): void {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  let k = 0;
  for (const star of stars) {
    if (star.dataset.state === 'empty') continue;
    star.animate(
      [
        { transform: 'scale(0.3)', opacity: 0 },
        { transform: 'scale(1.15)', opacity: 1, offset: 0.6 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 120, delay: k * 120, fill: 'backwards', easing: 'ease-out' },
    );
    k++;
  }
}

export interface Screens {
  update(): void;
  dispose(): void;
}

export const STORAGE_NOTICE = "Progress can't be saved in this browser";

/** `closeReplay` leaves the replay for the result panel; the app passes it so it can keep browser history in step. */
export function mountScreens(root: HTMLElement, game: Game, closeReplay: () => void = () => game.closeReplay()): Screens {
  // Main menu.
  const menu = el('div', { class: 'screen menu', 'data-testid': 'main-menu', role: 'dialog', 'aria-label': 'Main menu' });
  const card = el('div', { class: 'screen-card' });
  card.append(
    el('h1', {}, 'Bridge Builder'),
    el('p', { class: 'tagline' }, 'Build a bridge, then drive across it.'),
    button('menu-play', 'Play', () => game.navigate('levels'), 'primary big'),
    button('menu-sandbox', 'Sandbox', () => game.openSandbox(), 'big'),
  );
  menu.append(card);

  // Level select.
  const levels = el('div', { class: 'screen levels', 'data-testid': 'level-select', role: 'dialog', 'aria-label': 'Choose a level' });
  const levelsCard = el('div', { class: 'screen-card wide' });
  // One section per pack that has levels (M18a1): its heading, a lock line while it's closed, and its tiles.
  const grid = el('div', { class: 'level-packs' });
  const levelsBack = iconise(button('level-select-back', 'Menu', () => game.back()));
  const levelsKeyLine = iconise(el('p', { class: 'level-select-key', 'data-testid': 'level-select-key' }, 'Earned with help: pass on your own to fill it in.'));
  levelsKeyLine.hidden = true;
  levelsCard.append(el('h2', {}, 'Choose a level'), grid, levelsKeyLine, levelsBack);
  levels.append(levelsCard);

  // Result panel over the frozen scene; the backdrop counts as "Back to build".
  const backdrop = el('div', { class: 'result-backdrop', 'data-testid': 'result-backdrop' });
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop && !game.cardView && game.bookPack === null) game.leaveResult('back');
  });
  const panel = el('div', { class: 'result-panel', 'data-testid': 'result-panel', role: 'dialog', 'aria-label': 'Result' });
  const title = el('h2', { 'data-testid': 'result-title' });
  const titleLevel = el('span', { class: 'result-level', 'data-testid': 'result-level' });
  const titleStatus = el('span', { class: 'result-status', 'data-testid': 'result-status' });
  title.append(titleLevel, ' ', titleStatus);
  let starsFor: unknown = null;
  let starsSig = '';
  const stars = el('div', { class: 'result-stars', 'data-testid': 'result-stars' });
  const assistedNote = el('div', { 'data-testid': 'result-assisted', class: 'result-assisted' });
  const hintsLine = el('div', { 'data-testid': 'result-hints', class: 'result-hints' });
  const costLine = el('div', { 'data-testid': 'result-cost', class: 'result-cost' });
  // "New: Bridges of the world is open", under the cost lines, on the result that opens a pack (M18a1, AC-M18-05).
  const packOpened = el('div', { 'data-testid': 'result-pack-opened', class: 'result-pack-opened' });
  const packLabelEl = el('div', { 'data-testid': 'result-pack-label', class: 'pack-label' });
  const thresholds = el('div', { 'data-testid': 'result-thresholds', class: 'result-thresholds' });
  const banner = el('div', { 'data-testid': 'failure-banner', class: 'failure-banner', role: 'alert' });
  const explain = button('result-explain', 'Explain', () => game.explain());
  explain.title = 'Why did it fail? A short explanation, and what to try';
  const actions = el('div', { class: 'result-actions' });
  const back = button('result-back', 'Back to build', () => game.leaveResult('back'), 'primary');
  const next = iconise(button('result-next', 'Next level', () => game.leaveResult('next')));
  // After a pass with a next level, Next level is the main button (AC-M13-14); otherwise Back to build is.
  const setPrimary = (forward: boolean, book = false) => {
    next.classList.toggle('primary', forward);
    bookBtn.classList.toggle('primary', book);
    back.classList.toggle('primary', !forward && !book);
  };
  // The real bridge behind a passed world level, and at the pack's last level the main button (M18b1, AC-M18-17, AC-M18-18).
  const about = button('result-about-bridge', 'About the real bridge', () => game.openCard(game.level.id, 'result'));
  const bookBtn = button('result-bridge-book', 'Bridge book', () => {
    const pack = packOf(game.level.id);
    if (pack) game.openBook(pack.id);
  });
  const toLevels = button('result-levels', 'Level select', () => game.leaveResult('levels'));
  const replay = iconise(button('result-replay', 'Replay', () => game.openReplay()));
  replay.title = 'Watch the test again: scrub, step and slow it down';
  // About the real bridge and Bridge book are on the page only when they apply (M18b1).
  let actionsKey = '';
  const placeActions = (withAbout: boolean, withBook: boolean) => {
    const key = `${withAbout}|${withBook}`;
    if (key === actionsKey) return;
    actionsKey = key;
    actions.replaceChildren(next, ...(withBook ? [bookBtn] : []), back, ...(withAbout ? [about] : []), explain, replay, toLevels);
  };
  placeActions(false, false);
  // Two columns, so that the panel fits the bottom band (AC-M13-01): the result on the left, what to do on the right.
  const left = el('div', { class: 'result-left' });
  const right = el('div', { class: 'result-right' });
  left.append(title, packLabelEl, stars, assistedNote, hintsLine, costLine, thresholds, packOpened);
  right.append(banner, actions);
  panel.append(left, right);

  const notice = el('div', { class: 'storage-notice', 'data-testid': 'storage-notice', role: 'status' }, STORAGE_NOTICE);
  notice.hidden = game.progress.available;

  root.append(menu, levels, backdrop, panel, notice);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (game.screen === 'menu') return;
    if (game.cardView || game.bookPack !== null) {
      if (game.cardView) game.closeCard();
      else game.closeBook();
      e.preventDefault();
      e.stopImmediatePropagation();
    } else if (game.screen === 'levels') {
      game.back();
      e.preventDefault();
    } else if (game.replay) {
      closeReplay();
      e.preventDefault();
      e.stopImmediatePropagation();
    } else if (game.result) {
      game.leaveResult('back');
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };
  window.addEventListener('keydown', onKey, true);

  let levelsKey = '';
  let focusedFor: object | null = null;
  const update = () => {
    menu.hidden = game.screen !== 'menu';
    levels.hidden = game.screen !== 'levels';
    if (game.screen === 'levels') {
      const list = game.levelList();
      const packs = game.packList().filter((p) => p.levels.length > 0);
      const key = JSON.stringify([list, packs]);
      levelsKeyLine.hidden = !list.some((l) => l.unlocked && l.stars > l.ownStars);
      if (key !== levelsKey) {
        levelsKey = key;
        grid.replaceChildren(
          ...packs.map((p) => {
            const section = el('section', { class: 'level-pack', 'data-testid': 'level-pack', 'data-pack': p.id });
            // With only one section the heading would say nothing, so the level select looks as it did before M18.
            if (packs.length > 1) {
              const head = el('div', { class: 'level-pack-head' });
              head.append(el('h3', { 'data-testid': 'level-pack-title' }, p.title));
              // A pack other than the first has a bridge book, once it is open (M18b1, AC-M18-18).
              if (p.id !== 'main' && p.open) {
                const n = game.bookCount(p.id);
                head.append(button('level-bridge-book', `Bridge book (${n.have} of ${n.total})`, () => game.openBook(p.id), 'level-bridge-book'));
              }
              section.append(head);
            }
            if (!p.open) section.append(el('p', { class: 'level-pack-lock', 'data-testid': 'level-pack-lock' }, `Get a star on any ${p.need} levels above to open these. You have ${p.have} of ${p.need}.`));
            const tiles = el('div', { class: 'level-grid' });
            tiles.append(
              ...list.flatMap((l, i) => {
                if (l.pack !== p.id) return [];
                const tile = el('button', {
                  type: 'button',
                  class: 'level-tile',
                  'data-testid': 'level-tile',
                  'data-level-id': l.id,
                  'data-stars': String(l.ownStars),
                  'data-assisted-stars': String(l.stars),
                  'data-locked': String(!l.unlocked),
                  'aria-disabled': String(!l.unlocked),
                });
                tile.append(
                  el('span', { class: 'level-number' }, String(l.number)),
                  el('span', { class: 'level-name' }, l.name),
                  !l.unlocked
                    ? el('span', { class: 'level-stars', 'aria-label': '0 of 3 stars' })
                    : l.ownStars === 0 && l.stars === 0
                      ? el('span', { class: 'level-stars level-unplayed', 'aria-label': 'Not played yet' }, 'Not played yet')
                      : el('span', { class: 'level-stars', 'aria-label': starsLabel(l.ownStars, l.stars) }),
                  el('span', { class: 'level-assisted', 'data-testid': 'level-tile-assisted' }),
                );
                const starBox = tile.querySelector('.level-stars');
                if (!l.unlocked) starBox?.append(icon('lock', 16));
                if (l.unlocked && starBox && !starBox.classList.contains('level-unplayed')) starBox.append(...starElements('level-star', starStates(l.ownStars, l.stars), 16));
                tile.addEventListener('click', () => {
                  if (l.unlocked) game.openLevel(i);
                });
                return [tile];
              }),
            );
            section.append(tiles);
            return section;
          }),
        );
      }
    }

    const r = game.screen === 'build' ? game.result : null;
    if (!r) starsFor = null;
    backdrop.hidden = !r || !!game.replay;
    panel.hidden = backdrop.hidden;
    if (r) {
      setText(titleLevel, levelTitle(game.place, game.level, ALL_LEVELS));
      const packLabel = game.place.kind === 'level' ? packLabelOf(game.level.id) : null;
      packLabelEl.hidden = !packLabel;
      setText(packLabelEl, packLabel ?? '');
      setText(packOpened, r.packOpened ? `New: ${r.packOpened} is open` : '');
      packOpened.hidden = !r.packOpened;
      setText(titleStatus, r.passed ? 'Passed!' : r.overBudgetBy !== null && r.outcome === 'win' ? `Not passed — over budget by ${money(r.overBudgetBy)}` : 'Not passed');
      title.dataset.passed = String(r.passed);
      // Compact form while the explanation is open: the title, the stars and the buttons in one row (AC-M13-14).
      const compact = !!game.explanation;
      panel.dataset.compact = String(compact);
      // After a loss there's no star row (AC-M13-15).
      stars.hidden = !r.thresholds || r.outcome === 'lose';
      const states = game.resultStarStates();
      stars.dataset.stars = String(r.stars);
      stars.dataset.assisted = String(r.assisted);
      // The stars are drawn again only when the result or what they show changes: a redraw would start the pop over (AC-M14-37).
      const sig = `${r.stars}|${states.join(',')}`;
      if (starsFor !== r || starsSig !== sig) {
        const fresh = starsFor !== r;
        starsFor = r;
        starsSig = sig;
        const row = starElements('result-star', states, 20);
        stars.replaceChildren(...row);
        if (fresh && r.passed && !stars.hidden) popIn(row);
      }
      const outlined = states.includes('assisted');
      assistedNote.hidden = compact || !(r.passed && r.assisted);
      setText(assistedNote, r.passed && r.assisted ? assistedLine(game.visitAssisted, outlined) : '');
      const sandbox = game.place.kind === 'sandbox';
      hintsLine.hidden = compact || sandbox || r.hintsUsed === 0;
      setText(hintsLine, hintsLine.hidden ? '' : `Hints used: ${r.hintsUsed} of 4`);
      setText(costLine, r.overBudgetBy !== null ? `Cost ${money(r.cost)}, over budget by ${money(r.overBudgetBy)}` : `Cost ${money(r.cost)}`);
      costLine.hidden = compact;
      thresholds.hidden = compact || !r.thresholds;
      setText(thresholds, r.thresholds ? `★★ at ${money(r.thresholds.two)} or less · ★★★ at ${money(r.thresholds.three)} or less` : '');
      banner.hidden = compact || !r.banner;
      setText(banner, r.banner ?? '');
      next.hidden = !r.canGoNext;
      placeActions(r.passed && !!r.card, game.bookAtEnd);
      setPrimary(r.canGoNext, game.bookAtEnd);
      // Enter goes on to the next level: it has the keyboard focus when the panel appears.
      if (focusedFor !== r) {
        focusedFor = r;
        if (r.canGoNext && !game.replay) queueMicrotask(() => next.focus());
      }
      explain.hidden = !game.canExplain;
      explain.setAttribute('aria-pressed', String(!!game.explanation));
    }
  };
  update();
  // Show screen changes at once, not on the next animation frame.
  const off = game.subscribe(() => update());
  return {
    update,
    dispose() {
      off();
      window.removeEventListener('keydown', onKey, true);
      menu.remove();
      levels.remove();
      backdrop.remove();
      notice.remove();
    },
  };
}
