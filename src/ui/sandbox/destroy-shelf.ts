import type { Game } from '../../game';
import { BRIDGES } from '../../discover/bridges';
import { PACKS } from '../../levels/packs';
import { DESTROY_WORDS as W } from '../../learning/destroy-words';
import { READY, STARTER } from '../../sandbox/starter';
import { button, el } from '../dom';
import { copyEntries } from './copy-form';

export function fillShelf(shelf: HTMLElement, game: Game, cancel: () => void, choose: (id: string | null, ready?: string) => void) {
  const { saves, reason } = copyEntries(game);
  const pick = (label: string, id: string | null, ready?: string) => button('', label, () => choose(id, ready));
  const scroll = el('div', { class: 'destroy-shelf-scroll' });
  const groups: { heading: HTMLButtonElement; items: HTMLElement }[] = [];
  function group(id: string, title: string, count: string, buttons: HTMLElement[], notes: string[]) {
    const testId = 'destroy-group-' + id;
    const items = el('div', { id: testId + '-items', 'data-testid': testId + '-items', class: 'destroy-group-items' });
    const grid = el('div', { class: id === 'mine' || id === 'ready' ? '' : 'destroy-group-grid' });
    grid.append(...buttons);
    items.append(...notes.map(note => el('p', {}, note)), grid);
    items.hidden = true;
    const heading = button(testId, title, () => {
      const open = items.hidden;
      for (const group of groups) {
        const active = open && group.items === items;
        group.items.hidden = !active;
        group.heading.setAttribute('aria-expanded', String(active));
      }
      if (open) {
        const lastVisible = items.offsetTop + items.offsetHeight - scroll.clientHeight;
        scroll.scrollTop = Math.min(heading.offsetTop, Math.max(scroll.scrollTop, lastVisible));
      }
    }, 'destroy-group');
    heading.append(el('span', {}, count));
    heading.setAttribute('aria-expanded', 'false');
    heading.setAttribute('aria-controls', items.id);
    groups.push({ heading, items });
    scroll.append(heading, items);
  }
  group('ready', 'Ready-made', String(READY.length),
    READY.map(b => pick(b.id === STARTER.id ? b.name : b.name + ' · ' + b.level.name, null, b.id)), []);
  const good = saves.filter(s => s.name !== undefined)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt) || a.id.localeCompare(b.id));
  const notes = good.length ? [] : [reason ?? 'Bridges you save appear here.'];
  const bad = saves.filter(s => s.name === undefined);
  for (const why of new Set(bad.map(s => s.reason!))) notes.push(W.leftOut(bad.filter(s => s.reason === why).length, why));
  group('mine', 'My bridges', String(good.length), good.map(s => pick(`${s.name} · ${s.levelName}`, s.id)), notes);
  for (const pack of PACKS) {
    const buttons = pack.levels.flatMap((level, index) => game.campaignView.offered(level.id)
      ? [pick(`${index + 1} · ${level.name ?? level.id}`, null, 'level:' + level.id)] : []);
    group(pack.id === 'main' ? 'first' : pack.id, pack.title, `${buttons.length} of ${pack.levels.length}`, buttons, [
      buttons.length ? 'Your best bridge from each level.' : `Nothing to import yet. Pass a level in ${pack.title} and its bridge appears here.`,
    ]);
  }
  group('discover', 'Discover', `${BRIDGES.length} of ${BRIDGES.length}`, BRIDGES.map(b => pick(b.name, null, 'discover:' + b.id)), []);
  shelf.replaceChildren(el('h2', {}, W.shelf), scroll, button('', W.cancel, cancel, 'destroy-shelf-cancel'));
}
