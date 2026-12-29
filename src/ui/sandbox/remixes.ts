import type { Game } from '../../game';
import { packOf } from '../../levels/packs';
import { catalogue } from '../../sandbox/catalogue';
import { startOptions } from '../../sandbox/start-options';
import { readOnly } from '../../sandbox/save-index';
import type { Entry, Result } from '../../sandbox/store';
import { button, el } from '../dom';
import { setText } from '../set-text';
import { DESTROY_WORDS } from '../../learning/destroy-words';
import { recordFor, readCarryOn, writeCarryOn, type CarryOn } from '../../sandbox/carry-on';
import { READY, STARTER } from '../../sandbox/starter';
import { bridgePictures, doorPicture } from './bridge-picture';
import { siteChooser } from './site-chooser';
import { sandboxHistory } from './history';
import './remixes.css';

function action(text: string, run: (button: HTMLButtonElement) => void, primary?: boolean) {
  const button = el('button', { type: 'button', class: primary ? 'primary' : '' }, text);
  button.addEventListener('click', () => run(button));
  return button;
}

const starts = {
  empty: 'Empty — build from scratch',
  road: 'Road — start with just the road',
  best: 'Best — copy your best bridge',
  last: 'Last — copy your last design',
};

const changedAt = (save: Entry) => save.name === undefined ? -Infinity : Date.parse(save.updatedAt);

/** `closeLayer` goes one layer back in Destroy it, and says whether it's still open. */
export function mountRemixes(root: HTMLElement, game: Game, closeLayer: () => boolean = () => false) {
  const { sandboxStore: store, campaignView: view } = game;
  const screen = el('section', { class: 'screen sandbox', 'aria-labelledby': 'sandbox-heading' });
  const panel = el('dialog', { class: 'remixes' });
  const notice = el('div', { class: 'remix-warning', role: 'alert' });
  const list = el('div', { class: 'remix-list', 'data-testid': 'sandbox-bridges' });
  const warning = el('p', { id: 'remix-list-warning', role: 'alert' });
  const heading = el('h1', { id: 'sandbox-heading' }, 'Sandbox');
  const choices = el('div', { class: 'sandbox-choices' });
  const pictures = bridgePictures();
  const header = el('div', { class: 'sandbox-heading' });
  const free = button('sandbox-free', 'Build it', sites, 'primary');
  free.append(el('span', {}, 'Your free build, Unlimited spending, Experiment!'), doorPicture(false));
  const remix = action('Remix a level', choose);
  remix.setAttribute('data-testid', 'sandbox-remix');
  const eligibility = el('p', { id: 'remix-eligibility' });
  remix.setAttribute('aria-describedby', eligibility.id);
  const starterOpen = () => game.navigate('destroy', { kind: 'sandbox-copy' });
  const destroy = button('sandbox-destroy', 'Destroy it', () => { returnTo = destroy; starterOpen(); });
  destroy.append(el('span', {}, DESTROY_WORDS.entry), doorPicture(true));
  const readyButtons = READY.map((b, i) => button(b.id === STARTER.id ? 'sandbox-starter' : 'sandbox-ready-' + b.id, 'Open a copy', () => {
    returnTo = readyButtons[i];
    game.navigate('destroy', { kind: 'sandbox-copy', ready: b.id });
  }, 'primary'));
  const starter = readyButtons[0];
  let last: CarryOn | null = null;
  const carry = button('sandbox-carry-on', '', () => {
    if (!last) return;
    returnTo = carry;
    game.navigate(last.mode, { kind: 'sandbox-save', saveId: last.saveId });
  });
  const order = el('p', {}, 'Most recently changed first');
  header.append(action('Back', cancel), heading);
  choices.append(free, destroy);
  const subhead = el('div', { class: 'sandbox-heading' });
  subhead.append(el('h2', {}, 'Your bridges'), order, remix);
  screen.append(header, choices, subhead, eligibility, warning, list);
  let returnTo: HTMLElement | string = free;
  let previousRecord = '';
  root.append(screen, panel, notice);

  let caller: HTMLElement | null = null;
  let chooser: HTMLElement | null = null;
  let shown = game.screen;
  const rowAction = (id: string, selector = '') => list.querySelector<HTMLButtonElement>(
    `[data-save-id="${CSS.escape(id)}"] button${selector}`);
  const navigation = sandboxHistory(game, () => caller && chooser ? 2 : panel.open ? 1 : 0, dismiss, closeLayer);

  function cancel() {
    if (game.screen !== 'sandbox') return;
    if (panel.open) {
      dismiss();
      navigation.save();
    } else game.back();
  }

  panel.addEventListener('cancel', e => {
    e.preventDefault();
    cancel();
  });
  function keys(e: KeyboardEvent) {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!e.repeat) cancel();
    } else if (e.key === 'Enter' && e.repeat) e.preventDefault();
    else if (e.code === 'Space' && e.target instanceof HTMLButtonElement) e.preventDefault();
    else if (e.key === 'Tab') {
      const tabs = (panel.open ? panel : screen).querySelectorAll<HTMLElement>(
        'button:enabled,input:enabled:not([type=radio]),input:checked');
      const first = tabs[0], last = tabs[tabs.length - 1];
      if (e.target === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    }
  }
  panel.addEventListener('keydown', keys);
  screen.addEventListener('keydown', keys);

  /** The site you built on last since the page loaded (AC-S14-01). */
  let site: string | undefined;
  function sites() {
    caller = returnTo = free;
    const { content, focus } = siteChooser(game, action('Back', cancel), site, id => game.openSandbox(id));
    panel.dataset.sites = 'true';
    render('Where do you want to build?', content, focus);
    navigation.save();
  }

  function render(title: string, content: HTMLElement, focus?: HTMLElement) {
    panel.setAttribute('aria-label', title);
    panel.replaceChildren(content);
    if (!panel.open) {
      screen.setAttribute('aria-hidden', 'true');
      panel.showModal();
    }
    (focus?.isConnected ? focus : content.children[0] as HTMLElement).focus();
  }

  function open(saveId: string) {
    returnTo = saveId;
    game.navigate('build', { kind: 'sandbox-save', saveId });
    if (game.screen === 'sandbox' && game.sandboxMessage) warn(game.sandboxMessage);
  }

  function warn(message: string) {
    setText(warning, message);
  }

  function edit(button: HTMLElement, title: string, verb: string, apply: (value: string) => Result<{ id?: string }>,
                { id, source, choices }: {
                  id?: string;
                  source?: { packId: string; levelId: string; name?: string };
                  choices?: HTMLElement;
                }) {
    caller = button;
    const content = el('div');
    const input = el('input', { type: 'text' });
    const error = el('p', { role: 'alert' });
    const back = action(choices ? 'Back' : 'Cancel', cancel);
    content.append(el('h2', {}, title));
    if (choices) content.append(choices, el('p', {}, 'Changes save automatically.'));
    if (source) {
      const saves = store!.load(false).saves;
      const names = new Set(saves.map(save => save.name));
      let number = 1;
      input.value = source.name ?? 'Remix 1';
      if (choices) while (names.has(input.value)) input.value = 'Remix ' + ++number;
      const label = el('label', {}, 'Remix name');
      label.append(input);
      content.append(label);
      const checkName = () => {
        const name = input.value.trim();
        const matches = saves.filter(save => save.id !== id && save.name === name);
        const local = matches.some(save => save.name !== undefined &&
          save.packId === source.packId && save.levelId === source.levelId);
        setText(error, matches.length && !local ? 'This name is already used on another level.' : '');
      };
      input.oninput = checkName;
      checkName();
    }
    const confirm = action(verb, () => {
      const result = apply(input.value);
      // The record is written before the index. Reload after a partial write
      // so retrying cannot create another copy or delete a different row.
      if (!result.ok && !result.reason.includes('Could not save the list.')) {
        setText(error, result.reason);
        return;
      }
      if (result.ok && result.id) open(result.id);
      else {
        const row = button.parentElement!;
        const next = (row.nextElementSibling as HTMLElement | null)?.dataset.saveId ? row.nextElementSibling : row.previousElementSibling;
        const focusId = source ? id : (next as HTMLElement | null)?.dataset.saveId;
        refresh(result.ok ? '' : result.reason);
        close();
        const target = focusId && rowAction(focusId, source ? ':nth-of-type(2)' : '');
        (target || (id ? starter : remix)).focus();
        navigation.save();
      }
    }, true);
    input.onkeydown = e => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      if (!e.repeat) confirm.click();
    };
    content.append(error, back, confirm);
    render(id ? title + ' · ' + id : title, content, source ? input : back);
    panel.scrollTop = 0;
    navigation.save();
    if (choices) input.select?.();
  }

  function create(button: HTMLElement, packId: string, levelId: string, title: string) {
    const options = startOptions(view, levelId);
    if (!options.ok) return warn(options.reason);
    const choices = el('div');
    let selected = options.choices[0];
    for (const option of options.choices) {
      const label = el('label');
      const radio = el('input', { type: 'radio', name: 'start' });
      radio.disabled = !option.ok;
      radio.checked = option === selected;
      radio.onchange = () => { selected = option; };
      label.append(radio, starts[option.start] + (option.ok ? '' : ' (unavailable). ' + option.reason));
      choices.append(label);
    }
    edit(button, title, 'Create remix', name => selected.ok ? store!.create({ ...selected, name }) : selected,
      { source: { packId, levelId }, choices });
  }

  function choose() {
    chooser = el('div', { class: 'remix-chooser' });
    const back = action('Back', cancel);
    chooser.append(back, el('h2', {}, 'Remix a level'));
    let previous: string | undefined;
    for (const { packId, levelId, name, position } of catalogue(view)) {
      if (packId !== previous) chooser.append(el('h3', {}, packOf(levelId)!.title));
      previous = packId;
      chooser.append(action(position + ' · ' + name, b => create(b, packId, levelId, name)));
    }
    render('Remix a level', chooser, back);
    navigation.save();
  }

  function refresh(message = '') {
    const art = new Map<string, HTMLCanvasElement>();
    const { saves, reason } = store?.load(true, (id, level, design) => art.set(id, pictures.get(id, level, design))) ?? { saves: [], reason: "Sandbox saves can't be used here." };
    list.replaceChildren();
    warn(message || reason || '');
    const locked = !store || reason === readOnly;
    const eligible = catalogue(view).length > 0;
    remix.disabled = locked || !eligible;
    remix.setAttribute('aria-describedby', locked ? warning.id : eligibility.id);
    setText(eligibility, 'A level you’ve cleared. Your campaign stays unchanged.' +
      (!locked && !eligible ? ' Earn a star first. Help counts too.' : ''));
    try { last = readCarryOn(localStorage, saves); } catch { last = null; }
    carry.remove();
    if (last) {
      carry.replaceChildren(pictures.carry(last.saveId), el('span', {}, (last.mode === 'build' ? 'Carry on building' : 'Carry on destroying')),
        el('span', {}, last.name + ' · ' + last.levelName));
      header.append(carry);
    }
    if (!reason && !saves.length) list.append(el('p', {}, 'Your own saved bridges will appear above these.'));
    saves.sort((a, b) => changedAt(b) - changedAt(a) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    order.hidden = !saves.length;
    for (const save of saves) {
      const { id, name } = save;
      const title = name === undefined ? save.reason : name + ' · ' + save.levelName;
      const row = el('div', { role: 'group', 'data-save-id': id, 'aria-label': title + ' · ' + id });
      row.append(art.get(id) ?? el('canvas', { 'aria-hidden': 'true' }), el('strong', {}, title));
      const addEdit = (verb: string, apply: (name: string) => Result, source?: Extract<Entry, { name: string }>) => {
        row.append(action(verb, button => edit(button, verb + ' ' + title + (source ? '' : '?'), verb,
          apply, { id, source })));
      };
      if (name !== undefined) {
        row.append(action('Open', () => open(id), true));
        if (!locked) addEdit('Rename', value => store!.rename(id, value), save);
      }
      if (!locked) addEdit('Delete', () => store!.remove(id));
      list.append(row);
    }
    READY.forEach((b, i) => {
      const example = el('div', { role: 'group', 'aria-label': b.name });
      example.append(pictures.get(b.id, b.level, b.design),
        el('strong', {}, b.name + ' · ' + b.level.name + ' · Ready-made'),
        el('span', {}, "A bridge to shake. Save a copy to keep your changes."), readyButtons[i]);
      list.append(example);
    });
    pictures.start([...saves.map(s => s.id), ...READY.map(b => b.id)]);
  }

  function close() {
    screen.removeAttribute('aria-hidden');
    delete panel.dataset.sites;
    panel.close();
    panel.replaceChildren();
    caller = chooser = null;
  }

  function dismiss() {
    if (chooser && caller) {
      render('Remix a level', chooser, caller);
      caller = null;
    } else {
      const target = caller ?? remix;
      close();
      target.focus();
    }
  }

  return {
    back: navigation.back,
    saveHistory: navigation.save,
    update() {
      screen.hidden = game.screen !== 'sandbox';
      if (game.place.kind === 'sandbox' && game.screen === 'build') site = game.place.site;
      const record = recordFor(game.place, game.destroy ? 'destroy' : game.screen);
      const key = record ? JSON.stringify(record) : '';
      if (record && key !== previousRecord && store) {
        try { writeCarryOn(localStorage, record); } catch { /* Storage unavailable. */ }
      }
      previousRecord = key;
      if (shown !== game.screen) {
        if (shown === 'menu') returnTo = record?.kind === 'save' ? record.saveId : free;
        if (game.screen === 'sandbox') {
          refresh();
          list.scrollTop = 0;
          const target = typeof returnTo === 'string' ? rowAction(returnTo, '.primary') : returnTo;
          (shown === 'menu' ? free : target?.isConnected ? target : shown === 'destroy' ? destroy : free).focus();
        } else if (shown === 'sandbox') {
          pictures.stop();
          warn('');
          close();
          // The pressed button would keep the focus until the next frame, and `keys` would stop Space (AC-M2-07).
          const held = document.activeElement as HTMLElement | null;
          if (held && screen.contains(held)) held.blur();
          if (game.screen === 'menu') root.querySelector<HTMLElement>('[data-testid=menu-sandbox]')?.focus();
        }
        shown = game.screen;
      }
      const named = String(game.place.kind === 'sandbox-save');
      if (panel.dataset.named !== named) panel.dataset.named = named;
      const message = game.screen === 'sandbox' ? '' : game.sandboxMessage;
      setText(notice, message ? 'Could not save or open remix. ' + message : '');
    },
    dispose() {
      pictures.stop();
      screen.remove();
      panel.remove();
      notice.remove();
    },
  };
}
