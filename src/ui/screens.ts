// The game-loop screens (M6): main menu, level select, the result panel over the
// frozen scene, and the "can't save" notice. DOM. Test IDs are part of the M6
// contract (docs/acceptance/M06-game-loop.md).
import { inSandbox, type Game } from '../game';
import { mountRemixes } from './sandbox/remixes';
import { assistedLine } from '../learning/hints';
import { ALL_LEVELS, packLabelOf, packOf } from '../levels/packs';
import { levelTitle } from './level-title';
import { setText } from './set-text';
import { storageNotice } from './storage-notice';
import { badge } from './badge';
import { button, el, mountOpening } from './opening';
import { iconise, setLabel } from './chrome';
import { mountLevelSelect, starElements } from './level-select';

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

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
  back(state: unknown): boolean;
  saveHistory(): boolean;
  update(): void;
  dispose(): void;
}

/** `closeReplay` leaves the replay for the result panel; the app passes it so it can keep browser history in step. */
export function mountScreens(root: HTMLElement, game: Game, closeReplay: () => void = () => game.closeReplay()): Screens {
  const remixes = mountRemixes(root, game);
  const opening = mountOpening(game);
  const menu = opening.menu;

  const levelSelect = mountLevelSelect(game);
  const levels = levelSelect.screen;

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
  // The stars and the cost share a line (AC-M20-34).
  const score = el('div', { class: 'result-score' });
  score.append(stars, costLine);
  const bestLine = el('div', { 'data-testid': 'result-best', class: 'result-best' });
  // About the engineer's cost, with the badge's picture once you have it (M17a, AC-M17-36).
  const engineerLine = el('div', { 'data-testid': 'result-engineer', class: 'result-best' });
  const badgePicture = badge('result-badge');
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
  left.append(title, packLabelEl, score, bestLine, engineerLine, hintsLine, thresholds, packOpened);
  right.append(banner, actions, assistedNote);
  panel.append(left, right);

  const notice = el('div', { class: 'storage-notice', 'data-testid': 'storage-notice', role: 'status' });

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

  let focusedFor: object | null = null;
  const update = () => {
    const onMenu = game.screen === 'menu';
    opening.update(onMenu);
    remixes.update();
    // Written only when it changes, so that screen readers aren't told again (AC-M21-07).
    const words = storageNotice(game.progress, game.screen === 'build' && game.empty, game.progress.stars(game.level.id));
    setText(notice, words);
    if (notice.hidden !== !words) notice.hidden = !words;
    // At the bottom away from Build, clear of the titles; in Build the layout places it under the toolbar.
    notice.classList.toggle('low', game.screen !== 'build');
    levelSelect.update(game.screen === 'levels');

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
      const sandbox = inSandbox(game.place);
      hintsLine.hidden = compact || sandbox || r.hintsUsed === 0;
      setText(hintsLine, hintsLine.hidden ? '' : `Hints used: ${r.hintsUsed} of 4`);
      setText(costLine, r.overBudgetBy !== null ? `Cost ${money(r.cost)}, over budget by ${money(r.overBudgetBy)}` : `Cost ${money(r.cost)}`);
      costLine.hidden = compact;
      bestLine.hidden = compact || !game.bestLine;
      setText(bestLine, game.bestLine);
      bestLine.classList.toggle('new', game.bestLine.startsWith('New best!'));
      const haveBadge = game.engineerLine.startsWith('Engineer');
      engineerLine.hidden = compact || !game.engineerLine;
      setText(engineerLine, game.engineerLine);
      engineerLine.classList.toggle('new', haveBadge);
      // Drawn once, and on the page only while it shows.
      if (compact || !haveBadge) badgePicture.remove();
      else if (!badgePicture.isConnected) left.append(badgePicture);
      // The engineer's line takes the place of the two-star target (AC-M17-37).
      thresholds.hidden = compact || !r.thresholds;
      setText(thresholds, r.thresholds ? `${game.engineerLine ? '' : `★★ at ${money(r.thresholds.two)} or less\n`}★★★ at ${money(r.thresholds.three)} or less` : '');
      banner.hidden = compact || !r.banner;
      setText(banner, r.banner ?? '');
      next.hidden = !r.canGoNext;
      if (r.canGoNext) setLabel(next, `Next level: ${game.nextLevelName}`);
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
    back: remixes.back,
    saveHistory: remixes.saveHistory,
    dispose() {
      off();
      window.removeEventListener('keydown', onKey, true);
      remixes.dispose();
      opening.dispose();
      levelSelect.dispose();
      backdrop.remove();
      notice.remove();
    },
  };
}
