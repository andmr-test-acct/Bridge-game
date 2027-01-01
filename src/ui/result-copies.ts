import type { Game } from '../game';
import { button } from './dom';
import { copyDialog, copyEntries, showCopyForm } from './sandbox/copy-form';

export function resultCopies(root: HTMLElement, game: Game) {
  const create = button('result-to-create', 'Save a copy to Create', () => {
    const close = () => {
      dialog.close();
      dialog.remove();
      create.focus();
    };
    const { dialog, display } = copyDialog(close);
    root.append(dialog);
    showCopyForm(display, copyEntries(game), close, name => game.bringBridge.saveCopy(name), close,
      false, { base: game.level.name ?? game.level.id, words: 'Your copy will be added to My bridges.' });
  });
  return [create, button('result-try-survive', 'Try in Survive', () => game.bringBridge.trySurvive())];
}
