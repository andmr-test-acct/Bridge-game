// The hint panel under the level note, and the confirmation before the guide first shows (M8; AC-M8-01, 04, 06).
// DOM. Test IDs are part of the M8 contract (docs/acceptance/M08-hints-solution.md).
import { pierCost } from '../core/level';
import type { Game } from '../game';
import { HINT_TITLES, assistNote, confirmBody, confirmTitle, partialLine } from '../learning/hints';
import { guideParts, referenceOf, solutionCost } from '../learning/solution';
import { leftRail } from './layout-dom';
import { setText } from './set-text';
import { iconise } from './chrome';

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

export interface HintPanel {
  update(): void;
  dispose(): void;
}

export function mountHintPanel(root: HTMLElement, game: Game): HintPanel {
  const panel = el('div', { class: 'hint-panel', 'data-testid': 'hint-panel', role: 'region', 'aria-label': 'Hints' });
  const toggle = button('hint-toggle', 'Hide hints', () => game.toggleHints());
  const note = el('div', { class: 'assist-note', 'data-testid': 'assist-note' });
  const list = el('div', { class: 'hint-list' });
  // "More below" sits at the panel's bottom edge while more of it is out of view (AC-M13-05).
  const more = iconise(button('hint-more', 'More below', () => scrollOneHint(), 'hint-more'));
  more.hidden = true;
  panel.append(toggle, note, list, more);
  leftRail(root).append(panel);

  const hintItems = () => [...panel.querySelectorAll<HTMLElement>('[data-testid="hint-item"]')];
  /** Scroll so `target` is fully in view above the "More below" button, if it isn't. */
  const reveal = (target: HTMLElement) => {
    const room = panel.clientHeight - (more.hidden ? 0 : more.offsetHeight) - 4;
    const top = target.offsetTop;
    const bottom = top + target.offsetHeight;
    if (top < panel.scrollTop) panel.scrollTop = top;
    else if (bottom > panel.scrollTop + room) panel.scrollTop = Math.min(top, bottom - room);
  };
  const scrollOneHint = () => {
    const edge = panel.scrollTop + panel.clientHeight;
    const next = hintItems().find((it) => it.offsetTop + it.offsetHeight > edge + 1);
    if (next) panel.scrollTo({ top: Math.max(panel.scrollTop + 1, next.offsetTop - panel.offsetTop - 4) });
    else panel.scrollTo({ top: panel.scrollHeight });
  };
  const syncMore = () => {
    more.hidden = !(panel.scrollHeight > panel.clientHeight + panel.scrollTop + 1);
  };
  panel.addEventListener('scroll', syncMore);
  const openRail = () => {
    const rail = panel.closest<HTMLElement>('.left-rail');
    if (rail?.dataset.collapsed === 'true') rail.querySelector<HTMLElement>('[data-testid="left-rail-toggle"]')?.click();
  };
  // "Show hints" (AC-M14-35): open the rail if it's collapsed, expand the panel and bring the last hint into view.
  const showHints = () => {
    openRail();
    game.showHints();
    const last = hintItems().pop();
    if (last) reveal(last);
    syncMore();
  };
  root.addEventListener('show-hints', showHints);
  let seenRevealed = 0;
  // The level and count last seen: a count that goes up on the same level is a hint you just asked for.
  let seen = '';
  let seenCount = 0;
  let whySeen = false;

  // The confirmation: a modal dialog over a backdrop; a tap outside it, or Esc, cancels.
  const backdrop = el('div', { class: 'hint-backdrop', 'data-testid': 'hint-confirm-backdrop' });
  const dialog = el('div', { class: 'hint-confirm', 'data-testid': 'hint-confirm', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'hint-confirm-title' });
  const title = el('h2', { id: 'hint-confirm-title' });
  const body = el('p');
  const ok = button('hint-confirm-ok', 'Show it', () => game.answerConfirm(true), 'primary');
  const cancel = button('hint-confirm-cancel', 'Cancel', () => game.answerConfirm(false));
  const actions = el('div', { class: 'hint-confirm-actions' });
  actions.append(ok, cancel);
  dialog.append(title, body, actions);
  backdrop.append(dialog);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) game.answerConfirm(false);
  });
  root.append(backdrop);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !game.confirm) return;
    game.answerConfirm(false);
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  window.addEventListener('keydown', onKey, true);

  const guideButton = (kind: 'partial' | 'full') => {
    const on = game.guide === kind;
    const b = button(`hint-guide-${kind}`, on ? 'Hide guide' : 'Show guide', () => game.toggleGuide(kind));
    b.setAttribute('aria-pressed', String(on));
    return b;
  };

  /** While a hint's guide is on, a line under its button says so: the guide can be faint on some levels (M18a2). */
  const guideLine = (kind: 'partial' | 'full'): HTMLElement[] => (game.guide === kind ? [el('p', { class: 'hint-guide-on', 'data-testid': 'hint-guide-on' }, 'The guide is now drawn on the canvas.')] : []);

  const item = (index: number, expanded: boolean): HTMLElement => {
    const it = el('div', { class: 'hint-item', 'data-testid': 'hint-item', 'data-index': String(index), 'data-expanded': String(expanded) });
    it.append(el('div', { class: 'hint-head' }, `Hint ${index}: ${HINT_TITLES[index - 1]}`));
    return it;
  };

  /** "Why?" under hints 1 and 2, closed at first; it opens in place, so the button keeps the focus (AC-M19-11). */
  const whyOf = (it: HTMLElement, n: 1 | 2, why: string): HTMLElement[] => {
    const text = el('p', { 'data-testid': 'hint-why' }, why);
    const b = button('hint-why-toggle', 'Why?', () => {
      game.expanded[n] = !game.expanded[n];
      sync();
      reveal(it);
      syncMore();
    });
    const sync = () => {
      text.hidden = !game.expanded[n];
      b.setAttribute('aria-expanded', String(!text.hidden));
    };
    sync();
    return [b, text];
  };

  /** The costs line of hint 4: the reference's cost, naming the pier(s) it buys. */
  const costText = (): string => {
    const total = solutionCost(game.level) ?? 0;
    const piers = referenceOf(game.level)?.piers ?? [];
    if (!piers.length) return `The solution costs ${money(total)}.`;
    return `The solution costs ${money(total)}, including the ${piers.length === 1 ? 'pier' : `${piers.length} piers`} (${money(pierCost(game.level, piers))}).`;
  };

  /** The written explanation, the solver's facts, and the way into the compare view. */
  const whySection = (): HTMLElement => {
    const section = el('div', { class: 'why-section', 'data-testid': 'why-section' });
    section.append(el('p', { 'data-testid': 'why-text' }, game.level.why ?? ''));
    const facts = game.why()?.facts ?? [];
    const list = el('ul', { class: 'why-facts' });
    for (const f of facts) list.append(el('li', { 'data-testid': 'why-fact', 'data-kind': f.kind, 'data-id': f.id }, f.text));
    section.append(list);
    return section;
  };

  let renderedKey = '';
  const update = () => {
    const shown = game.hintPanelShown;
    const confirm = game.confirm;
    panel.hidden = !shown;
    backdrop.hidden = !confirm || game.screen !== 'build' || !!game.test;
    if (confirm) {
      setText(title, confirmTitle(confirm));
      setText(body, confirmBody(confirm));
      if (!backdrop.hidden && !dialog.contains(document.activeElement)) ok.focus({ preventScroll: true });
    }
    const revealed = game.hintsRevealed();
    // A new hint opens a collapsed rail (AC-M19-11); arriving on a level with hints already revealed doesn't.
    const asked = seen === game.level.id && revealed > seenCount;
    seen = game.level.id;
    seenCount = revealed;
    // Recorded first: opening the rail lays the screen out again, which calls this back at once.
    if (asked) openRail();
    if (!shown) return;

    const collapsed = game.hintsCollapsed;
    setText(toggle, collapsed ? `Show hints (${revealed})` : 'Hide hints');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    const text = assistNote(game.visitAssisted, game.editor.design.origin === 'solution' ? 'solution' : 'player');
    setText(note, text ?? '');
    note.hidden = collapsed || !text;
    list.hidden = collapsed;

    const key = JSON.stringify([game.level.id, revealed, game.guide, game.expanded, game.whyOpen, game.whyAvailable]);
    if (key === renderedKey) {
      syncMore();
      return;
    }
    renderedKey = key;
    const hints = game.level.hints!;
    const items: HTMLElement[] = [];
    for (let n = 1; n <= revealed; n++) {
      if (n <= 2) {
        const it = item(n, true);
        it.append(el('p', {}, hints.text[n - 1]));
        if (hints.why) it.append(...whyOf(it, n as 1 | 2, hints.why[n - 1]));
        items.push(it);
      } else if (n === 3) {
        const expanded = game.expanded.partial;
        const it = item(3, expanded);
        if (expanded) it.append(el('p', {}, partialLine(guideParts(game.level, 'partial')?.members.length ?? 0, referenceOf(game.level)?.members.length ?? 0)));
        it.append(guideButton('partial'), ...guideLine('partial'));
        items.push(it);
      } else {
        const it = item(4, game.expanded.full);
        const actions = el('div', { class: 'hint-actions' });
        actions.append(guideButton('full'));
        if (game.guide === 'full') {
          it.append(el('p', { 'data-testid': 'solution-cost' }, costText()));
          actions.append(button('solution-load', 'Load into editor', () => game.loadSolution()));
          // "Why this works" (M9), collapsed by default (decision 6).
          if (game.whyAvailable) {
            const toggle = button('why-toggle', game.whyOpen ? 'Hide why this works' : 'Why this works', () => game.toggleWhy());
            toggle.setAttribute('aria-expanded', String(game.whyOpen));
            // Compare with my design sits with the other buttons, where it's easy to find (M9 play-testing).
            actions.append(toggle, button('why-compare', 'Compare with my design', () => game.openCompare()));
          }
        }
        it.append(actions, ...guideLine('full'));
        if (game.guide === 'full' && game.whyAvailable && game.whyOpen) it.append(whySection());
        items.push(it);
      }
    }
    list.replaceChildren(...items);
    syncMore();
    const items2 = hintItems();
    if (revealed > seenRevealed && items2.length) reveal(items2[items2.length - 1]);
    seenRevealed = revealed;
    const whyNow = game.guide === 'full' && game.whyAvailable && game.whyOpen;
    const section = panel.querySelector<HTMLElement>('[data-testid="why-section"]');
    if (whyNow && !whySeen && section) reveal(section);
    whySeen = whyNow;
    syncMore();
  };
  update();
  const off = game.subscribe(() => update());
  return {
    update,
    dispose() {
      off();
      root.removeEventListener('show-hints', showHints);
      window.removeEventListener('keydown', onKey, true);
      panel.remove();
      backdrop.remove();
    },
  };
}
