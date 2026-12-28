// Help (M23, AC-M23-34 to 36): the sheet that the toolbar's Help button opens, with its four tabs. The words and pictures are data
// (src/learning/intros.ts). DOM.
import type { Game } from '../game';
import { BUILD_TIPS, BUTTONS, DEMOS, forPointer, introOf, MATERIAL_TIPS, MOVING_TIP, WORDS, type DemoKind, type HelpTip } from '../learning/intros';
import { levelOpen } from '../levels/packs';

export interface HelpPanel {
  update(): void;
  dispose(): void;
}

const TABS = ['build', 'materials', 'buttons', 'demos'] as const;

export function mountHelpPanel(root: HTMLElement, game: Game): HelpPanel {
  const w = WORDS.help;
  const sheet = document.createElement('dialog');
  sheet.className = 'help';
  sheet.dataset.testid = 'help';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', w.button);
  sheet.innerHTML = `<div><b>${w.button}</b> ${TABS.map((t) => `<button data-testid=help-${t}>${w[t]}</button>`).join(' ')} <button data-testid=help-close>${w.close}</button><section></section></div>`;
  root.append(sheet);
  const page = sheet.querySelector('section')!;
  const tabs = [...sheet.querySelectorAll('button')];
  const close = tabs.pop()!;

  const item = (picture: string, title: string, rest: string) => `<div data-testid=help-item>${picture}<p><b>${title}</b>${rest}</div>`;
  // What a level brings in is yours once the level is open; what's still to come has no name yet.
  const met = (all: HelpTip[], unlocks = false, last: HelpTip[] = []) => {
    const open = all.filter((t) => levelOpen(t.level, game.progress));
    return (
      [...open, ...last]
        .map(({ level, title, text, mouse, picture }) => {
          const card = introOf(level);
          return item(picture ?? card!.picture, title, `${unlocks && card?.unlock ? ` <i>${WORDS.unlocked}</i>` : ''}<br>${(game.builder.pointerType === 'mouse' && mouse) || text}</p>`);
        })
        .join('') + (open.length < all.length ? `<div data-testid=help-item>${w.later}</div>` : '')
    );
  };
  const PAGES: Record<(typeof TABS)[number], () => string> = {
    build: () => met(BUILD_TIPS, false, [MOVING_TIP]),
    materials: () => met(MATERIAL_TIPS, true),
    buttons: () => BUTTONS.map((c) => `<div><b>${c.title}</b>${c.rows.map(([name, does]) => `<p data-testid=help-item><b>${name}:</b> ${does}</p>`).join('')}</div>`).join(''),
    demos: () => DEMOS.map((d) => item(d.picture, d.title, `<br>${d.text}</p><button data-testid=help-play-${d.kind} data-demo=${d.kind}>${w.play}</button>`)).join(''),
  };
  const show = (which: number) => {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === which)));
    page.innerHTML = forPointer(PAGES[TABS[which]](), game.builder.pointerType);
    for (const b of page.querySelectorAll('button')) b.onclick = () => game.playDemo(b.dataset.demo as DemoKind);
  };
  tabs.forEach((b, i) => (b.onclick = () => show(i)));
  close.onclick = () => sheet.close();
  // A press outside the sheet is on the dialog itself: its content fills it.
  sheet.onclick = (e) => e.target === sheet && sheet.close();
  // Also Esc, which a dialog sees to by itself.
  sheet.onclose = () => game.setHelp(false);
  return {
    update() {
      if (sheet.open === game.helpOpen) return;
      if (sheet.open) return sheet.close();
      show(0); // it always opens on How to build
      // The dialog gives the focus back to whatever has it now. A toolbar button doesn't take it by a press, so it's put there first.
      root.querySelector<HTMLElement>('[data-testid=help-button]')?.focus();
      sheet.showModal();
    },
    dispose: () => sheet.remove(),
  };
}
