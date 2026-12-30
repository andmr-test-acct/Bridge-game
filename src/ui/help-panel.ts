// Help (M23, AC-M23-34 to 36): the sheet that the toolbar's Help button opens, with its four tabs. The words and pictures are data
// (src/learning/intros.ts). DOM.
import type { Game } from '../game';
import { BUILD_TIPS, BUTTONS, DEMOS, FORCE_TIPS, forPointer, introOf, MATERIAL_TIPS, MOVING_TIP, OTHER_KEYS, WORDS, type DemoKind, type HelpTip } from '../learning/intros';
import { levelOpen } from '../levels/packs';

export interface HelpPanel {
  update(): void;
  dispose(): void;
}

const TABS = ['build', 'materials', 'buttons', 'forces'] as const;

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
  const open = (all: HelpTip[]) => all.filter((t) => levelOpen(t.level, game.progress));
  const tips = (all: HelpTip[], unlocks = false) =>
    all
      .map(({ level, title, text, mouse, picture }) => {
        const card = introOf(level);
        return item(picture ?? card!.picture, title, `${unlocks && card?.unlock ? ` <i>${WORDS.unlocked}</i>` : ''}<br>${(game.builder.pointerType === 'mouse' && mouse) || text}</p>`);
      })
      .join('');
  const later = (all: HelpTip[]) => (open(all).length < all.length ? `<div data-testid=help-item>${w.later}</div>` : '');
  const met = (all: HelpTip[], unlocks = false) => tips(open(all), unlocks) + later(all);
  // Demos, one entry with a button for each, then Moving around (AC-M30-03).
  const demos = () => item(DEMOS[0].picture, w.demos, `<br>${DEMOS.map((d) => `<button data-testid=help-play-${d.kind} data-demo=${d.kind}>${d.title}</button>`).join(' ')}</p>`);
  const PAGES: Record<(typeof TABS)[number], () => string> = {
    // Over a result there are no demos: one would leave it (M32).
    build: () => tips(open(BUILD_TIPS)) + (game.test ? '' : demos()) + tips([MOVING_TIP]) + later(BUILD_TIPS),
    materials: () => met(MATERIAL_TIPS, true),
    buttons: () => {
      // Keys, and the row of other ones, are for a mouse only (AC-M30-05).
      const mouse = game.builder.pointerType === 'mouse';
      const row = (name: string, does: string, key?: string) => `<p data-testid=help-item><b>${name}</b>${key && mouse ? ` (${key})` : ''}<b>:</b> ${does}${name === 'View' && mouse ? ' (G)' : ''}</p>`;
      return BUTTONS.map((c, i) => `<div><b>${c.title}</b>${c.rows.map((r) => row(...r)).join('')}${mouse && i === BUTTONS.length - 1 ? row('Other keys', OTHER_KEYS) : ''}</div>`).join('');
    },
    forces: () => met(FORCE_TIPS),
  };
  const show = (which: number) => {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === which)));
    page.innerHTML = forPointer(PAGES[TABS[which]](), game.builder.pointerType);
    for (const b of page.querySelectorAll('button')) b.onclick = () => game.playDemo(b.dataset.demo as DemoKind);
    const marked = TABS[which] === 'forces' && [...page.querySelectorAll('b')].find((b) => b.textContent === game.helpLink.entry)?.closest('div');
    if (marked) {
      marked.dataset.marked = 'true';
      marked.scrollIntoView({ block: 'nearest' });
    }
  };
  tabs.forEach((b, i) => (b.onclick = () => show(i)));
  close.onclick = () => sheet.close();
  // A press outside the sheet is on the dialog itself: its content fills it.
  sheet.onclick = (e) => e.target === sheet && sheet.close();
  // Also Esc, which a dialog sees to by itself.
  sheet.onclose = () => {
    game.helpLink.entry = null;
    game.setHelp(false);
  };
  return {
    update() {
      if (sheet.open === game.helpOpen) return;
      if (sheet.open) return sheet.close();
      const linked = !!game.helpLink.entry;
      // The dialog gives the focus back to whatever has it now. A toolbar button doesn't take it by a press, so it's put there first.
      show(0); // from the Help button, always How to build
      if (!linked) root.querySelector<HTMLElement>('[data-testid=help-button]')?.focus();
      sheet.showModal();
      if (linked) show(3); // Reading the forces, once open, so the entry can be scrolled to
    },
    dispose: () => sheet.remove(),
  };
}
