import type { Game } from '../../game';
import { packOf } from '../../levels/packs';
import { catalogue } from '../../sandbox/catalogue';
import { startOptions } from '../../sandbox/start-options';
import { readOnly } from '../../sandbox/save-index';
import type { Entry, Result } from '../../sandbox/store';
import { el } from '../opening';
import { setText } from '../set-text';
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
const listTitle = 'Remixes';

export function mountRemixes(root: HTMLElement, game: Game) {
  const { sandboxStore: store, campaignView: view } = game;
  const panel = el('dialog', { class: 'remixes' });
  const notice = el('div', { class: 'remix-warning', role: 'alert' });
  root.append(panel, notice);
  const list = el('div');
  const warning = el('p', { role: 'alert' });
  let caller: HTMLElement | null = null;
  let entry: HTMLElement | undefined;
  let backing = false;
  const browserBack = () => history.back();

  function syncHistory() {
    if (backing) return;
    const depth = panel.open ? (caller ? 2 : 1) : 0;
    const current = history.state?.remixes || 0;
    try {
      if (current > depth) {
        backing = true;
        browserBack();
      } else {
        for (let layer = current + 1; layer <= depth; layer++) {
          history.pushState({ screen: 'menu', remixes: layer }, '');
        }
      }
    } catch {
      backing = false; // Some embedded viewers block history.
    }
  }

  const cancel = () => {
    if (dismiss()) syncHistory();
  };
  panel.addEventListener('cancel', e => {
    e.preventDefault();
    browserBack();
  });
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter' && e.repeat) e.preventDefault();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!e.repeat) browserBack();
      return;
    }
    if (e.key !== 'Tab') return;
    const tabs = panel.querySelectorAll<HTMLElement>('button:enabled,input:enabled:not([type=radio]),input:checked');
    const first = tabs[0], last = tabs[tabs.length - 1];
    if (e.target === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  });

  function render(title: string, content: HTMLElement, focus?: HTMLElement) {
    panel.setAttribute('aria-label', title);
    panel.replaceChildren(content);
    if (!panel.open) panel.showModal();
    (focus?.isConnected ? focus : content.children[0] as HTMLElement).focus();
  }

  function open(saveId: string) {
    game.navigate('build', { kind: 'sandbox-save', saveId });
    if (panel.open && game.sandboxMessage) warn(game.sandboxMessage);
  }

  function warn(message: string) {
    setText(warning, message);
    panel.scrollTop = 0;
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
        refresh(result.ok ? '' : result.reason);
        browserBack();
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
    syncHistory();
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

  function refresh(message = '') {
    const { saves, reason } = store?.load() ?? { saves: [], reason: "Sandbox saves can't be used here." };
    list.replaceChildren(action('Back', cancel), el('h2', {}, listTitle),
      el('p', {}, 'Unlimited spending. Your campaign stays unchanged. Changes save automatically.'), warning);
    warn(message || reason || '');
    const locked = reason === readOnly;
    if (store && !locked) {
      list.append(el('h3', {}, 'Make a remix'));
      const levels = catalogue(view);
      if (!levels.length) list.append(el('p', {}, 'Earn a star to remix a level. Help counts too.'));
      let previous: string | undefined;
      for (const { packId, levelId, name, position } of levels) {
        if (packId !== previous) list.append(el('h4', {}, packOf(levelId)!.title));
        previous = packId;
        list.append(action(position + ' · ' + name, b => create(b, packId, levelId, name)));
      }
    }
    list.append(el('h3', {}, 'Your remixes'));
    if (!reason && !saves.length) list.append(el('p', {}, 'No saved remixes yet.'));
    saves.sort((a, b) => changedAt(b) - changedAt(a) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (saves[0]?.name) list.append(el('p', {}, 'Most recently changed first'));
    for (const save of saves) {
      const { id, name } = save;
      const title = name === undefined ? save.reason : name + ' · ' + save.levelName;
      const row = el('div', { role: 'group', 'aria-label': title + ' · ' + id });
      row.append(el('strong', {}, title));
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
  }

  function close() {
    panel.close();
    panel.replaceChildren();
    caller = null;
  }

  function dismiss() {
    if (!panel.open) return false;
    if (caller) {
      render(listTitle, list, caller);
      caller = null;
    } else {
      close();
      entry?.focus();
    }
    return true;
  }

  return {
    show(button?: HTMLElement) {
      entry = button;
      refresh();
      render(listTitle, list);
      syncHistory();
    },
    back() {
      if (!backing) return dismiss();
      // Back and Cancel already dismissed the layer before popping its entry.
      backing = false;
      if (game.screen === 'menu') syncHistory();
      return true;
    },
    update() {
      if (panel.open && game.screen !== 'menu') close();
      const named = String(game.place.kind === 'sandbox-save');
      if (panel.dataset.named !== named) panel.dataset.named = named;
      const message = game.sandboxMessage;
      setText(notice, message ? 'Could not save or open remix. ' + message : '');
    },
    dispose() {
      panel.remove();
      notice.remove();
    },
  };
}
