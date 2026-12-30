// "Help me fix it": the strip along the bottom, with the bridge in view (M23, AC-M23-41 to 50). The game says what each step says; layout-dom
// places it. DOM. Test IDs are part of the contract (tests/acceptance/m23/support/fix-page.ts).
import type { Game } from '../game';
import { HELP_LINK } from '../game/help-link';
import { FIX_STEPS } from '../learning/fix';
import { FIX_WORDS as W } from '../learning/fix-words';
import { iconise } from './chrome';
import { button, el } from './dom';
import { setText } from './set-text';

export interface FixPanel {
  update(): void;
  dispose(): void;
}

export function mountFixPanel(root: HTMLElement, game: Game): FixPanel {
  const panel = el('section', { class: 'fix-panel strip-panel', 'data-testid': 'fix-panel', 'aria-label': W.name });
  const tabs = FIX_STEPS.map((s, i) => button(`fix-${s}`, W.steps[i], () => game.showFix(s)));
  const back = button('fix-back', W.back, () => game.fixBack(), 'primary');
  const close = iconise(button('fix-close', W.close, () => game.closeFix()));
  const head = el('div');
  head.append(el('b', {}, W.name), ...tabs, el('i'), back, close);
  const words = el('div', { 'aria-live': 'polite' });
  const title = el('h2', { 'data-testid': 'fix-title' });
  const text = el('p', { 'data-testid': 'fix-text' });
  words.append(title, text);
  const more = button('fix-more', '', () => game.fixMore());
  // Outside the words that are read out.
  const help = button('fix-help', HELP_LINK, () => game.helpLink.open(game.fix!.help!), 'help-link');
  const body = el('div', { class: 'fix-body' });
  body.append(words, help, more);
  const physics = el('div', { class: 'fix-physics', 'data-testid': 'fix-physics' });
  const [what, how] = [el('p'), el('p')];
  physics.append(what, how);
  panel.append(head, body, physics);
  root.append(panel);

  // Opened with the keyboard, the focus goes to Try this, and on Close back to Help me fix it (AC-M23-50).
  let pressed = '';
  let keyboard = '';
  const onClick = (e: MouseEvent) => {
    const id = (e.target as Element).closest('[data-testid$="-fix"]')?.getAttribute('data-testid') ?? '';
    pressed = e.detail === 0 ? id : '';
  };
  root.addEventListener('click', onClick, true);

  let open = false;
  const update = () => {
    const step = game.screen === 'build' ? game.fixStep : null;
    const was = open;
    open = !!step;
    panel.hidden = !step;
    if (!step) {
      if (was && keyboard && game.result) queueMicrotask(() => root.querySelector<HTMLElement>('[data-testid="result-fix"]')!.focus());
      keyboard = '';
      return;
    }
    const fix = game.fix!;
    const words = fix.steps[step]!;
    FIX_STEPS.forEach((s, i) => {
      tabs[i].hidden = !fix.steps[s];
      tabs[i].setAttribute('aria-pressed', String(s === step));
    });
    setText(title, words.title);
    setText(text, words.text);
    more.hidden = !words.more;
    help.hidden = step !== 'why' || !fix.help;
    setText(more, words.more ?? '');
    const why = step === 'why' && !!fix.physics;
    if (why) more.setAttribute('aria-expanded', String(game.fixPhysics));
    else more.removeAttribute('aria-expanded');
    physics.hidden = !why || !game.fixPhysics;
    setText(what, fix.physics?.what ?? '');
    setText(how, fix.physics?.text ?? '');
    if (!was && pressed) {
      keyboard = pressed;
      queueMicrotask(() => tabs[0].focus());
    }
    pressed = '';
  };
  update();
  const off = game.subscribe(() => update());
  return {
    update,
    dispose() {
      off();
      root.removeEventListener('click', onClick, true);
      panel.remove();
    },
  };
}
