import { DEFAULT_LEVEL } from '../../core/level';
import type { Game } from '../../game';
import { saveCopy } from '../../sandbox/save-copy';
import { button, el } from '../dom';
import { setText } from '../set-text';
import { copyDialog, copyEntries, copyTitle, showCopyForm } from './copy-form';

export function mountFreeCopy(root: HTMLElement, game: Game) {
  const notice = el('div', { class: 'message', id: 'free-copy-notice', role: 'status' });
  notice.hidden = true;
  root.append(notice);
  let why = '';
  let storageReason = '';
  const tell = (text: string) => {
    setText(notice, text);
    notice.hidden = !text;
  };
  const close = () => {
    dialog.close();
    dialog.remove();
    game.freeCopyOpen = false;
    save.focus();
  };
  const { dialog, display } = copyDialog(close);
  const save = button('free-save-copy', copyTitle, () => {
    const entries = copyEntries(game);
    storageReason = entries.reason ?? '';
    availability();
    save.focus();
    if (why) return tell(why);
    tell('');
    game.freeCopyOpen = true;
    root.append(dialog);
    showCopyForm(display, entries, close, name => saveCopy(game.sandboxStore!, {
      level: DEFAULT_LEVEL, packId: 'sandbox', name, design: game.editor.design, vehicle: game.vehicleChoice,
    }), () => {
      close();
      tell('Copy saved. Choose it by name in Destroy it.');
    }, true);
  });
  save.onkeydown = e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); };
  save.onfocus = () => {
    storageReason = copyEntries(game).reason ?? '';
    availability();
  };
  save.onblur = () => { if (why) notice.hidden = true; else tell(''); };
  function availability() {
    why = storageReason || (game.editor.design.members.length ? '' : 'Add a piece first.');
    save.setAttribute('aria-disabled', String(!!why));
    if (why) {
      save.setAttribute('aria-describedby', notice.id);
      setText(notice, why);
      notice.hidden = document.activeElement !== save;
    } else {
      save.removeAttribute('aria-describedby');
      if (notice.textContent !== 'Copy saved. Choose it by name in Destroy it.') tell('');
    }
  }
  return {
    update(hud: HTMLElement, active: boolean) {
      if (active) {
        if (!save.parentElement) {
          storageReason = copyEntries(game).reason ?? '';
          hud.after(save);
        }
        availability();
      } else if (save.parentElement) {
        if (dialog.open) close();
        save.remove();
        tell('');
      }
    },
    dispose() {
      if (dialog.open) close();
      notice.remove();
    },
  };
}
