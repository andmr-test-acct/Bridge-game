// The confirmation before the Clear button removes the whole bridge (M8, AC-M8-24). DOM. A modal dialog over a
// backdrop: Cancel, Esc and a tap outside it close it with nothing changed.
import type { Game } from '../game';
import { CLEAR_BODY, CLEAR_TITLE } from '../learning/hints';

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

export interface ClearDialog {
  update(): void;
  dispose(): void;
}

export function mountClearDialog(root: HTMLElement, game: Game): ClearDialog {
  const backdrop = el('div', { class: 'hint-backdrop', 'data-testid': 'clear-confirm-backdrop' });
  const dialog = el('div', { class: 'hint-confirm', 'data-testid': 'clear-confirm', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'clear-confirm-title' });
  const title = el('h2', { id: 'clear-confirm-title' }, CLEAR_TITLE);
  const body = el('p', {}, CLEAR_BODY);
  const structure = button('clear-confirm-structure', 'Clear the structure (keep the road)', () => game.answerClear('structure'), 'primary');
  const everything = button('clear-confirm-everything', 'Clear everything', () => game.answerClear('everything'));
  const cancel = button('clear-confirm-cancel', 'Cancel', () => game.answerClear(false));
  const actions = el('div', { class: 'hint-confirm-actions' });
  actions.append(structure, everything, cancel);
  dialog.append(title, body, actions);
  backdrop.append(dialog);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) game.answerClear(false);
  });
  root.append(backdrop);

  // Esc closes the dialog only: it doesn't also cancel a placement or clear the selection.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !game.clearConfirm) return;
    game.answerClear(false);
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  window.addEventListener('keydown', onKey, true);

  const update = () => {
    backdrop.hidden = !game.clearConfirm || game.screen !== 'build' || !!game.test;
    // Keeping the road needs something that isn't road to remove; the default is then the structure, else Cancel.
    structure.disabled = !game.editor.hasStructure;
    if (!backdrop.hidden && !dialog.contains(document.activeElement)) (structure.disabled ? cancel : structure).focus({ preventScroll: true });
  };
  update();
  const off = game.subscribe(() => update());
  return {
    update,
    dispose() {
      off();
      window.removeEventListener('keydown', onKey, true);
      backdrop.remove();
    },
  };
}
