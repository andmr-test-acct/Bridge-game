// Help (M23, AC-M23-14 and 15): its button beside Hide, which layout-dom puts in place, and the sheet it opens. The words and pictures are
// data (src/learning/intros.ts). DOM.
import { inSandbox, type Game } from '../game';
import { BUTTONS, introOf, LEARNED, WORDS } from '../learning/intros';
import { levelOpen } from '../levels/packs';

export interface HelpPanel {
  update(): void;
  dispose(): void;
}

export function mountHelpPanel(root: HTMLElement, game: Game): HelpPanel {
  const w = WORDS.help;
  const box = document.createElement('div');
  box.innerHTML = `<button data-testid=help-button>${w.button}</button><dialog class=help data-testid=help role=dialog aria-label=${w.button}><div><b>${w.button}</b> <button data-testid=help-learned>${w.learned}</button> <button data-testid=help-buttons>${w.buttons}</button> <button data-testid=help-demo>${w.demo}</button> <button data-testid=help-close>${w.close}</button><section></section></div></dialog>`;
  root.append(box);
  const open = box.querySelector('button')!;
  const sheet = box.querySelector('dialog')!;
  const page = sheet.querySelector('section')!;
  const [learned, buttons, demo, close] = sheet.querySelectorAll('button');

  const show = (which: HTMLElement) => {
    for (const b of [learned, buttons]) b.setAttribute('aria-pressed', String(b === which));
    // What a level brings in is yours once the level is open; the next one is still to come, and has no name yet.
    const met = LEARNED.filter((l) => levelOpen(l.level, game.progress));
    page.innerHTML =
      which === buttons
        ? BUTTONS.map((c) => `<div><b>${c.title}</b>${c.rows.map(([name, does]) => `<p data-testid=help-item><b>${name}:</b> ${does}</p>`).join('')}</div>`).join('')
        : met
            .map(({ level, title, text, picture }) => {
              const card = introOf(level);
              return `<div data-testid=help-item>${picture ?? card!.picture}<p><b>${title}</b>${card?.unlock ? ` <i>${WORDS.unlocked}</i>` : ''}<br>${text}</p></div>`;
            })
            .join('') + (met.length < LEARNED.length ? `<div data-testid=help-item>${w.later}</div>` : '');
  };
  open.onclick = () => {
    show(LEARNED.some((l) => introOf(l.level)?.unlock && levelOpen(l.level, game.progress)) ? learned : buttons);
    game.setHelp(true);
  };
  learned.onclick = buttons.onclick = (e) => show(e.currentTarget as HTMLElement);
  demo.onclick = () => game.playDemo();
  close.onclick = () => sheet.close();
  // A press outside the sheet is on the dialog itself: its content fills it.
  sheet.onclick = (e) => e.target === sheet && sheet.close();
  // Also Esc, which a dialog sees to by itself.
  sheet.onclose = () => {
    game.setHelp(false);
    open.focus();
  };
  return {
    update() {
      open.hidden = game.screen !== 'build' || !!game.test || inSandbox(game.place);
      if (sheet.open === game.helpOpen) return;
      if (sheet.open) sheet.close();
      else sheet.showModal();
    },
    dispose: () => box.remove(),
  };
}
