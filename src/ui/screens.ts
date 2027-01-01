import { resultCopies } from './result-copies';
// The game-loop screens (M6): main menu, level select, the result panel over the
// frozen scene, and the "can't save" notice. DOM. Test IDs are part of the M6
// contract (docs/acceptance/M06-game-loop.md).
import { inSandbox, unscored, type Game } from '../game';
import { mountBridgeView } from './discover/bridge-view';
import { mountChooser } from './discover/chooser';
import type { Camera } from '../render/camera';
import { mountDestroy } from './sandbox/destroy';
import { mountRemixes } from './sandbox/remixes';
import { assistedLine } from '../learning/hints';
import { mountResultForces } from './result-forces';
import { FIX_WORDS } from '../learning/fix-words';
import { ALL_LEVELS, packLabelOf, packOf } from '../levels/packs';
import { levelTitle } from './level-title';
import { setText } from './set-text';
import { storageNotice } from './storage-notice';
import { badge } from './badge';
import { button, el } from './dom';
import { mountOpening } from './opening';
import { mountWhatsNew } from './whats-new';
import { money } from '../scoring/best';
import { iconise, setLabel } from './chrome';
import { mountLevelSelect, starElements } from './level-select';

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
  /** Where Destroy it's scene shows, between its strip and its dock (S4). */
  destroyFree(): DOMRect;
  dispose(): void;
}

/** `closeReplay` leaves the replay for the result panel; the app passes it so it can keep browser history in step. */
export function mountScreens(root: HTMLElement, game: Game, camera: Camera, closeReplay: () => void = () => game.closeReplay()): Screens {
  const destroy = mountDestroy(root, game, camera);
  const remixes = mountRemixes(root, game, destroy.back);
  const opening = mountOpening(game);
  const menu = opening.menu;

  const levelSelect = mountLevelSelect(game);
  const levels = levelSelect.screen;
  const chooser = mountChooser(game);
  const bridgeView = mountBridgeView(root, game);

  // Result panel over the frozen scene; the backdrop counts as "Back to build".
  const backdrop = el('div', { class: 'result-backdrop', 'data-testid': 'result-backdrop' });
  backdrop.addEventListener('click', (e) => {
    if (e.target !== backdrop || game.cardView || game.bookPack !== null) return;
    if (game.fixStep) game.fixBack();
    else game.leaveResult('back');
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
  const fixButton = button('result-fix', FIX_WORDS.name, () => game.showFix());
  const actions = el('div', { class: 'result-actions' });
  const back = button('result-back', 'Back to build', () => game.leaveResult('back'), 'primary');
  const next = iconise(button('result-next', 'Next level', () => game.leaveResult('next')));
  // After a pass with a next level, Next level is the main button (AC-M13-14); after a test that didn't pass, Help me fix it (AC-M23-40);
  // otherwise Back to build.
  const setPrimary = (forward: boolean, book = false) => {
    next.classList.toggle('primary', forward);
    bookBtn.classList.toggle('primary', book);
    fixButton.classList.toggle('primary', game.canFix);
    back.classList.toggle('primary', !forward && !book && !game.canFix);
  };
  // The real bridge behind a passed world level, and at the pack's last level the main button (M18b1, AC-M18-17, AC-M18-18).
  const about = button('result-about-bridge', 'About the real bridge', () => game.openCard(game.level.id, 'result'));
  const bookBtn = button('result-bridge-book', 'Bridge book', () => {
    const pack = packOf(game.level.id);
    if (pack) game.openBook(pack.id);
  });
  const copies = resultCopies(root, game);
  const toLevels = button('result-levels', 'Level select', () => game.leaveResult('levels'));
  const replay = iconise(button('result-replay', 'Replay', () => game.openReplay()));
  replay.title = 'Watch the test again: scrub, step and slow it down';
  // About the real bridge and Bridge book are on the page only when they apply (M18b1).
  let actionsKey = '';
  const placeActions = (withAbout: boolean, withBook: boolean) => {
    const carry = game.bringBridge.available;
    const key = `${withAbout}|${withBook}|${carry}`;
    panel.classList.toggle('result-carry', carry);
    if (key === actionsKey) return;
    actionsKey = key;
    actions.replaceChildren(next, ...(withBook ? [bookBtn] : []), back, ...(withAbout ? [about] : []), fixButton, replay, toLevels, ...(carry ? copies : []));
  };
  placeActions(false, false);
  // Two columns, so that the panel fits the bottom band (AC-M13-01): the result on the left, what to do on the right.
  const left = el('div', { class: 'result-left' });
  const right = el('div', { class: 'result-right' });
  left.append(title, packLabelEl, score, bestLine, engineerLine, hintsLine, thresholds, packOpened);
  right.append(banner, actions, assistedNote);
  panel.append(left, right);
  const showForces = mountResultForces(game, banner, thresholds);

  const notice = el('div', { class: 'storage-notice', 'data-testid': 'storage-notice', role: 'status' });

  root.append(menu, levels, chooser.screen, backdrop, panel, notice);

  const news = mountWhatsNew(root, game.whatsNew, next, () => game.navigate('menu'));
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || root.querySelector('dialog[open][data-testid=destroy-copy-form]')) return;
    if (news.escape()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (game.screen === 'menu' || game.destroy || game.helpOpen) return; // Help closes itself, over a result too
    if (game.cardView || game.bookPack !== null) {
      if (game.cardView) game.closeCard();
      else game.closeBook();
      e.preventDefault();
      e.stopImmediatePropagation();
    } else if (game.screen === 'discover' && game.famous.splash) {
      game.famous.closeSplash();
      e.preventDefault();
    } else if (game.screen === 'levels' || game.screen === 'discover') {
      game.back();
      e.preventDefault();
    } else if (game.replay) {
      closeReplay();
      e.preventDefault();
      e.stopImmediatePropagation();
    } else if (game.result) {
      if (game.fixStep) game.closeFix();
      else game.leaveResult('back');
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
    destroy.update();
    // Written only when it changes, so that screen readers aren't told again (AC-M21-07).
    const words = storageNotice(game.progress, game.screen === 'build' && game.empty, game.progress.stars(game.level.id));
    setText(notice, words);
    if (notice.hidden !== !words) notice.hidden = !words;
    // At the bottom away from Build, clear of the titles; in Build the layout places it under the toolbar.
    notice.classList.toggle('low', game.screen !== 'build' && !onMenu);
    menu.classList.toggle('noted', onMenu && !!words);
    levelSelect.update(game.screen === 'levels');
    chooser.update();
    bridgeView.update();

    const r = game.screen === 'build' ? game.result : null;
    if (!r) starsFor = focusedFor = null;
    backdrop.hidden = !r || !!game.replay;
    panel.hidden = backdrop.hidden || !!game.fixStep; // the strip takes its place (AC-M23-41)
    if (r) {
      setText(titleLevel, levelTitle(game.place, game.level, ALL_LEVELS));
      const packLabel = game.place.kind === 'level' ? packLabelOf(game.level.id) : null;
      packLabelEl.hidden = !packLabel;
      setText(packLabelEl, packLabel ?? '');
      setText(packOpened, r.packOpened ? `New: ${r.packOpened} is open` : '');
      packOpened.hidden = !r.packOpened;
      setText(titleStatus, r.passed ? 'Passed!' : r.overBudgetBy !== null && r.outcome === 'win' ? `Not passed — over budget by ${money(r.overBudgetBy)}` : 'Not passed');
      title.dataset.passed = String(r.passed);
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
      assistedNote.hidden = !(r.passed && r.assisted);
      setText(assistedNote, r.passed && r.assisted ? assistedLine(game.visitAssisted, outlined) : '');
      const sandbox = unscored(game.place);
      // Under the buttons, to make room for the forces line; on the left when the note about help is there (M32).
      // Moved only when it has to be, so selected text stays selected.
      if (hintsLine.parentElement !== (assistedNote.hidden ? right : left)) {
        if (assistedNote.hidden) actions.after(hintsLine);
        else thresholds.before(hintsLine);
      }
      hintsLine.hidden = sandbox || r.hintsUsed === 0;
      setText(hintsLine, hintsLine.hidden ? '' : `Hints used: ${r.hintsUsed} of 4`);
      setText(costLine, r.overBudgetBy !== null ? `Cost ${money(r.cost)}, over budget by ${money(r.overBudgetBy)}` : `Cost ${money(r.cost)}`);
      bestLine.hidden = !game.bestLine;
      setText(bestLine, game.bestLine);
      bestLine.classList.toggle('new', game.bestLine.startsWith('New best!'));
      const haveBadge = game.engineerLine.startsWith('Engineer');
      panel.classList.toggle('result-river-badge', haveBadge && game.level.id === 'river-crossing');
      engineerLine.hidden = !game.engineerLine;
      setText(engineerLine, game.engineerLine);
      engineerLine.classList.toggle('new', haveBadge);
      // Drawn once, and on the page only while it shows.
      if (!haveBadge) badgePicture.remove();
      else if (!badgePicture.isConnected) left.append(badgePicture);
      thresholds.hidden = !game.goalLine;
      setText(thresholds, game.goalLine);
      banner.hidden = !r.banner;
      setText(banner, r.banner ?? '');
      showForces(r);
      next.hidden = !r.canGoNext;
      if (r.canGoNext) setLabel(next, `Next level: ${game.nextLevelName}`);
      placeActions(r.passed && !!r.card, game.bookAtEnd);
      // In the sandbox it goes back to the Sandbox screen, not the campaign's levels (AC-S2-09).
      setText(toLevels, game.place.kind === 'discover' ? 'Bridges' : inSandbox(game.place) ? 'Create' : 'Level select');
      setPrimary(r.canGoNext, game.bookAtEnd);
      // Enter goes on to the next level: it has the keyboard focus when the panel appears.
      if (focusedFor !== r) {
        focusedFor = r;
        if (r.canGoNext && !game.replay && !game.whatsNew.card) queueMicrotask(() => next.focus());
      }
      fixButton.hidden = !game.canFix;
      news.update();
    }
  };
  update();
  // Show screen changes at once, not on the next animation frame.
  const off = game.subscribe(() => update());
  return {
    update,
    back: (state) => news.back() || remixes.back(state),
    saveHistory: remixes.saveHistory,
    destroyFree: destroy.free,
    dispose() {
      off();
      window.removeEventListener('keydown', onKey, true);
      remixes.dispose();
      destroy.dispose();
      opening.dispose();
      news.dispose();
      levelSelect.dispose();
      chooser.dispose();
      bridgeView.dispose();
      backdrop.remove();
      notice.remove();
    },
  };
}
