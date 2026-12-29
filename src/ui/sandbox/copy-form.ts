// The named copy form shared by the starter and the free build.
import { copyName } from '../../sandbox/save-copy';
import type { Result } from '../../sandbox/store';
import type { Game } from '../../game';
import { button, el } from '../dom';
import { setText } from '../set-text';

export const copyTitle = 'Save a copy';
export const copyEntries = (game: Game) => game.sandboxStore?.load(false) ?? { saves: [], reason: "Sandbox saves can't be used here." };

export function copyDialog(cancel: () => void) {
  const dialog = el('dialog', { class: 'remixes destroy-dialog' });
  function display(id: string, title: string, role: string, ...content: HTMLElement[]) {
    dialog.dataset.testid = 'destroy-' + id;
    dialog.setAttribute('role', role);
    dialog.setAttribute('aria-label', title);
    dialog.replaceChildren(el('h2', {}, title), ...content);
    if (!dialog.open) dialog.showModal();
  }
  dialog.oncancel = e => { e.preventDefault(); cancel(); };
  dialog.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Enter' && (e.repeat || e.isComposing)) e.preventDefault();
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) e.preventDefault();
    if (e.key === 'Tab') {
      const tabs = dialog.querySelectorAll<HTMLElement>('input,button');
      const end = tabs[e.shiftKey ? 0 : tabs.length - 1];
      if (e.target === end) {
        e.preventDefault();
        tabs[e.shiftKey ? tabs.length - 1 : 0].focus();
      }
    }
  };
  return { dialog, display };
}

export function showCopyForm(display: ReturnType<typeof copyDialog>['display'], { saves, reason }: ReturnType<typeof copyEntries>,
  cancel: () => void, save: (name: string) => Result<{ id: string }>, done: () => void, free = false,
  own?: { base: string; words: string }, site = 'sandbox', base = free ? 'Free build' : 'Starter bridge') {
  const btn = (id: string, text: string, act: () => void, cls = '') => button('destroy-copy-' + id, text, act, cls);
  const notice = (text: string) => {
    const ok = btn('cancel', 'OK', cancel);
    display('copy-form', copyTitle, 'dialog', el('p', {}, text), ok);
    ok.focus();
  };
  if (saves.length >= 100 || reason) {
    notice(reason ?? 'You have 100 saved bridges, the most there can be. Delete one in Sandbox, then save this copy.');
    return;
  }
  const field = el('input', { type: 'text', 'data-testid': 'destroy-copy-name' });
  field.value = copyName(saves, own?.base ?? base);
  const label = el('label', {}, 'Name');
  label.append(field);
  const error = el('p', { role: 'alert', 'data-testid': 'destroy-copy-error' });
  if (free) field.oninput = () => {
    const matches = saves.filter(s => s.name === field.value.trim());
    const local = matches.some(s => s.name !== undefined && s.packId === 'sandbox' && s.levelId === site);
    setText(error, matches.length && !local ? 'This name is already used on another level.' : '');
  };
  const confirm = btn('save', 'Save', () => {
    const result = save(field.value);
    if (result.ok) return done();
    if (free && result.recordWritten) return notice(result.reason + ' Your copy was saved.');
    setText(error, result.reason);
    setText(confirm, 'Try again');
  }, 'primary');
  field.onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat && !e.isComposing) confirm.click();
    }
  };
  display('copy-form', copyTitle, 'dialog', el('p', {}, own ? own.words : free
    ? "Find your copy in Your bridges and Destroy it. You'll keep working on your free build."
    : 'It joins your bridges in Sandbox. Changes to it then save by themselves.'), label, error, btn('cancel', 'Cancel', cancel), confirm);
  field.focus();
  field.select();
}
