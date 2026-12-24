import type { Game } from '../../game';
import { packOf } from '../../levels/packs';
import { catalogue } from '../../sandbox/catalogue';
import { startOptions } from '../../sandbox/start-options';
import { readOnly } from '../../sandbox/save-index';
import type { Result } from '../../sandbox/store';
import { el } from '../opening';
import { setText } from '../set-text';
import './remixes.css';

function action(text: string, run: (button: HTMLButtonElement) => void, primary = false) {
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

export function mountRemixes(root: HTMLElement, game: Game) {
  const { sandboxStore: store, campaignView: view } = game;
  const panel = el('dialog', { class: 'remixes' });
  const notice = el('div', { class: 'remix-warning', role: 'alert' });
  root.append(panel, notice);
  const list = el('div');
  const warning = el('p', { role: 'alert' });
  let caller: HTMLElement | null = null;
  let entry: HTMLElement | undefined;
  const cancel = () => history.back();
  panel.addEventListener('cancel', e => {
    e.preventDefault();
    cancel();
  });
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!e.repeat) cancel();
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

  function page(title: string, content: HTMLElement, focus: HTMLElement) {
    history.pushState({ screen: 'menu', remixes: true }, '');
    panel.setAttribute('aria-label', title);
    panel.replaceChildren(content);
    if (!panel.open) panel.showModal();
    focus.focus();
    panel.scrollTop = 0;
  }

  function open(saveId: string) {
    game.navigate('build', { kind: 'sandbox-save', saveId });
    if (panel.open && game.sandboxMessage) warn(game.sandboxMessage);
  }

  function warn(message: string) {
    setText(warning, message);
    panel.scrollTop = 0;
  }

  function edit(button: HTMLElement, title: string, verb: string, name: string | null,
                apply: (value: string) => Result<{ id?: string }>, choices?: HTMLElement) {
    caller = button;
    const content = el('div');
    const input = el('input', { type: 'text' });
    const error = el('p', { role: 'alert' });
    const back = action(choices ? 'Back' : 'Cancel', cancel);
    content.append(el('h2', {}, title));
    if (choices) content.append(choices, el('p', {}, 'Changes save automatically.'));
    if (name !== null) {
      input.value = name;
      const label = el('label', {}, 'Remix name');
      label.append(input);
      content.append(label);
    }
    content.append(error, back, action(verb, () => {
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
        cancel();
      }
    }, true));
    page(title, content, name === null ? back : input);
  }

  function create(button: HTMLElement, id: string, title: string) {
    const options = startOptions(view, id);
    if (!options.ok) return warn(options.reason);
    const choices = el('div');
    let selected = options.choices[0];
    for (const option of options.choices) {
      const label = el('label');
      const radio = el('input', { type: 'radio', name: 'start' });
      radio.disabled = !option.ok;
      radio.checked = option === selected;
      radio.addEventListener('change', () => { selected = option; });
      label.append(radio, starts[option.start] + (option.ok ? '' : ' (unavailable). ' + option.reason));
      choices.append(label);
    }
    edit(button, title, 'Create remix', '', name => selected.ok ? store!.create({ ...selected, name }) : selected, choices);
  }

  function refresh(message = '') {
    const { saves, reason } = store?.load() ?? { saves: [], reason: "Sandbox saves can't be used here." };
    list.replaceChildren(action('Back', cancel), el('h2', {}, 'Remixes'),
      el('p', {}, 'Unlimited spending. Your campaign stays unchanged. Changes save automatically.'), warning);
    warn(message || reason || '');
    if (!reason && !saves.length) list.append(el('p', {}, 'No saved remixes yet.'));
    const locked = reason === readOnly;
    for (const { id, name, reason } of saves) {
      const title = (name ?? reason) + ' · ' + id;
      const row = el('div', { role: 'group', 'aria-label': title });
      row.append(el('strong', {}, title));
      if (name) {
        row.append(action('Open', () => open(id), true));
        if (!locked) row.append(action('Rename', b => edit(b, 'Rename ' + title, 'Rename', name, value => store!.rename(id, value))));
      }
      if (!locked) row.append(action('Delete', b => edit(b, 'Delete ' + title + '?', 'Delete', null, () => store!.remove(id))));
      list.append(row);
    }
    if (!store || locked) return;
    list.append(el('h3', {}, 'Make a remix'));
    const levels = catalogue(view);
    if (!levels.length) list.append(el('p', {}, 'Earn a star to remix a level. Help counts too.'));
    let previous = '';
    for (const { packId, levelId, name, position } of levels) {
      if (packId !== previous) list.append(el('h4', {}, packOf(levelId)!.title));
      previous = packId;
      list.append(action(position + ' · ' + name, b => create(b, levelId, name)));
    }
  }

  return {
    show(button?: HTMLElement) {
      entry = button;
      refresh();
      page('Remixes', list, list.children[0] as HTMLElement);
    },
    back() {
      if (!panel.open) return false;
      if (caller) {
        panel.setAttribute('aria-label', 'Remixes');
        panel.replaceChildren(list);
        (caller.isConnected ? caller : list.children[0] as HTMLElement).focus();
        caller = null;
      } else {
        panel.close();
        panel.replaceChildren();
        entry?.focus();
      }
      return true;
    },
    update() {
      if (panel.open && game.screen !== 'menu') {
        panel.close();
        panel.replaceChildren();
        caller = null;
      }
      const named = game.place.kind === 'sandbox-save';
      if (panel.dataset.named !== String(named)) panel.dataset.named = String(named);
      setText(notice, game.sandboxMessage ? 'Could not save or open remix. ' + game.sandboxMessage : '');
    },
    dispose() {
      panel.remove();
      notice.remove();
    },
  };
}
