// On a Discover bridge (M26): the About panel, Restore original and Export to Sandbox.
import type { Game } from '../../game';
import { button, el } from '../dom';
import { setText } from '../set-text';
import { copyDialog, copyEntries, showCopyForm } from '../sandbox/copy-form';

/** "Try this", and the things to take out. */
function tryThis(tries: string[]): HTMLElement[] {
  const head = el('p', { class: 'discover-try' });
  head.append(el('b', {}, 'Try this:'));
  const list = el('ul', { class: 'discover-tries' });
  list.append(...tries.map((words) => el('li', {}, words)));
  return [head, list];
}

export function mountBridgeView(root: HTMLElement, game: Game) {
  const panel = el('aside', { class: 'discover-about', 'data-testid': 'discover-about', 'aria-label': 'About the bridge' });
  const bar = el('div', { class: 'discover-bar' });
  const why = el('p', { class: 'discover-why', role: 'status' });
  why.hidden = true;

  const restore = button('discover-restore', 'Restore original', () => game.famous.restore());
  const about = button('discover-about-open', 'About the bridge', () => game.famous.setAbout(true));
  const exportBtn = button('discover-export', 'Export to Sandbox', () => {
    const { bridge } = game.famous;
    if (!bridge) return;
    if (!game.editor.design.members.length) {
      why.hidden = false;
      return;
    }
    const close = () => {
      dialog.close();
      dialog.remove();
      game.freeCopyOpen = false;
    };
    const { dialog, display } = copyDialog(() => {
      close();
      exportBtn.focus();
    });
    let saveId = '';
    game.freeCopyOpen = true;
    root.append(dialog);
    showCopyForm(
      display,
      copyEntries(game),
      () => {
        close();
        exportBtn.focus();
      },
      (name) => {
        const result = game.famous.export(name);
        if (result.ok) saveId = result.id;
        return result;
      },
      () => {
        close();
        game.navigate('build', { kind: 'sandbox-save', saveId });
      },
      false,
      { base: bridge.name, words: 'It joins your bridges in Sandbox and opens there.' },
    );
  });
  why.textContent = 'Add a piece first.';
  bar.append(why, restore, about, exportBtn);

  const title = el('h2');
  const lines = el('div');
  const close = button('discover-about-close', 'Close', () => game.famous.setAbout(false));
  panel.append(close, title, lines);
  root.append(panel, bar);

  let filled = '';
  return {
    update() {
      const bridge = game.screen === 'build' ? game.famous.bridge : null;
      const shown = !!bridge && !game.test && !game.analysis.open && !game.compareOpen;
      bar.hidden = !shown;
      panel.hidden = !shown || !game.famous.aboutOpen;
      about.hidden = game.famous.aboutOpen;
      if (!shown) return;
      if (game.editor.design.members.length) why.hidden = true;
      if (filled !== bridge.id) {
        filled = bridge.id;
        setText(title, bridge.name);
        lines.replaceChildren(
          ...bridge.about.map(([label, words]) => {
            const p = el('p');
            p.append(el('b', {}, `${label}: `), words);
            return p;
          }),
          ...tryThis(bridge.tries),
          el('p', { class: 'discover-note' }, bridge.note),
        );
      }
      // Under the toolbar, however many rows it takes at this size.
      const top = root.querySelector('.toolbar')?.getBoundingClientRect().bottom;
      if (top) panel.style.top = `${Math.round(top) + 8}px`;
    },
    dispose() {
      panel.remove();
      bar.remove();
    },
  };
}
