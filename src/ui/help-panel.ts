// Help (M23, AC-M23-34 to 36): the sheet that the toolbar's Help button opens, with its four tabs. The words and pictures are data
// (src/learning/intros.ts). DOM.
// S20: Create and Discover have the same sheet without the campaign's parts, so does Destroy it's Edit without what isn't true there,
// and Destroy it itself has one page with no tabs.
import { MATERIALS } from '../core/materials';
import { unscored, type Game } from '../game';
import { BUILD_TIPS, BUTTONS, DEMOS, FORCE_TIPS, forPointer, introOf, MATERIAL_TIPS, MOVING_TIP, OTHER_KEYS, SURVIVE_TIPS, WORDS, type DemoKind, type HelpTip } from '../learning/intros';
import { levelOpen } from '../levels/packs';

export interface HelpPanel {
  update(): void;
  dispose(): void;
}

const TABS = ['build', 'materials', 'buttons', 'forces'] as const;
const CAMPAIGN = ['The goal', 'Stars and the badge', 'Bridges of the world'];
const NOT_IN_EDIT = ['Estimate or test?', 'Help me fix it', 'Pause and replay'];
type Row = [name: string, does: string, key?: string];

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
  // Outside the levels there's no campaign progress to go by: everything is there but the campaign's own entries.
  const free = () => unscored(game.place) || !!game.destroy;
  // What a level brings in is yours once the level is open; what's still to come has no name yet.
  const open = (all: HelpTip[]) => all.filter((t) => (free() ? !CAMPAIGN.includes(t.title) : levelOpen(t.level, game.progress)));
  const tips = (all: HelpTip[], unlocks = false) =>
    all
      .map(({ level, title, text, mouse, picture }) => {
        const card = introOf(level);
        return item(picture ?? card!.picture, title, `${unlocks && card?.unlock ? ` <i>${WORDS.unlocked}</i>` : ''}<br>${(game.builder.pointerType === 'mouse' && mouse) || text}</p>`);
      })
      .join('');
  const later = (all: HelpTip[]) => (!free() && open(all).length < all.length ? `<div data-testid=help-item>${w.later}</div>` : '');
  const met = (all: HelpTip[], unlocks = false) => tips(open(all), unlocks) + later(all);
  // Demos, one entry with a button for each, then Moving around (AC-M30-03).
  const demos = () => item(DEMOS[0].picture, w.demos, `<br>${DEMOS.map((d) => `<button data-testid=help-play-${d.kind} data-demo=${d.kind}>${d.title}</button>`).join(' ')}</p>`);
  // Outside the levels, the materials are the ones the toolbar offers, and none is new.
  const offered = () => tips(MATERIAL_TIPS.filter((t) => game.materialPrices.some((m) => !m.locked && MATERIALS[m.id].name === t.title)));
  /** What the buttons do, without the buttons that aren't there, and with the ones only this place has. */
  const rows = (all: Row[]): Row[] => {
    if (!free()) return all;
    const edit = !!game.destroy;
    return all.flatMap(([name, does, key]): Row[] => {
      if (name === 'Hint' || (edit && name === 'Normal or Slow-mo')) return [];
      if (edit && name === 'Test') return [[root.querySelector('[data-testid=test-start]')!.textContent!.trim(), 'Goes back and starts the disaster', key]];
      if (edit && name === 'Force Analysis') return [[name, 'Shows which pieces work hardest', key]];
      if (name !== 'Levels') return [[name, does, key]];
      const { kind } = game.place;
      const copy = edit ? game.destroy!.bridge.kind === 'starter' : kind === 'sandbox';
      const to = kind === 'discover' ? 'Bridges' : 'Menu';
      return [
        ...(game.canChooseVehicle ? [['Vehicle', 'Chooses what crosses the bridge'] as Row] : []),
        ...(copy ? [['Save a copy', 'Keeps this bridge under a name of its own'] as Row] : []),
        [to, `Goes back to the ${to.toLowerCase()}${kind === 'sandbox-copy' ? '' : '. Your bridge is kept'}`],
      ];
    });
  };
  const PAGES: Record<(typeof TABS)[number], () => string> = {
    // Over a result there are no demos: one would leave it (M32).
    build: () => tips(open(BUILD_TIPS)) + (game.test || free() ? '' : demos()) + tips([MOVING_TIP]) + later(BUILD_TIPS),
    materials: () => (free() ? offered() : met(MATERIAL_TIPS, true)),
    buttons: () => {
      // Keys, and the row of other ones, are for a mouse only (AC-M30-05).
      const mouse = game.builder.pointerType === 'mouse';
      const row = (name: string, does: string, key?: string) => `<p data-testid=help-item><b>${name}</b>${key && mouse ? ` (${key})` : ''}<b>:</b> ${does}${name === 'View' && mouse ? ' (G)' : ''}</p>`;
      const others = game.destroy ? OTHER_KEYS.split('.')[0] : OTHER_KEYS; // Edit has no test of its own to pause
      return BUTTONS.map((c, i) => `<div><b>${c.title}</b>${rows(c.rows).map((r) => row(...r)).join('')}${mouse && i === BUTTONS.length - 1 ? row('Other keys', others) : ''}</div>`).join('');
    },
    forces: () => met(game.destroy ? FORCE_TIPS.filter((t) => !NOT_IN_EDIT.includes(t.title)) : FORCE_TIPS),
  };
  const show = (which: number) => {
    const survive = game.screen === 'destroy';
    for (const t of tabs) t.hidden = survive;
    if (survive) {
      page.innerHTML = SURVIVE_TIPS.map(([title, text, picture]) => item(picture, title, `<br>${text}</p>`)).join('');
      return;
    }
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
      if (!linked) root.querySelector<HTMLElement>(`[data-testid=${game.destroy && game.screen === 'destroy' ? 'destroy-help' : 'help-button'}]`)?.focus();
      sheet.showModal();
      if (linked) show(3); // Reading the forces, once open, so the entry can be scrolled to
    },
    dispose: () => sheet.remove(),
  };
}
