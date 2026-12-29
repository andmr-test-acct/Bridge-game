// "Where do you want to build?" (S14): the five sites, each with a picture of your free build there, or of the empty site.
import { designFits } from '../../core/level';
import type { Game } from '../../game';
import { SITES, siteOf } from '../../sandbox/sites';
import { el } from '../dom';
import { picture } from './bridge-picture';

/** What the panel shows below `back`, and the button to focus: the site `last`. */
export function siteChooser(game: Game, back: HTMLElement, last: string | undefined, pick: (id: string) => void) {
  const content = el('div');
  const list = el('div', { class: 'site-list', 'data-testid': 'sandbox-sites' });
  let focus: HTMLElement | undefined;
  for (const { line, level } of SITES) {
    const saved = game.progress.last(level.id);
    const built = !!(saved && (saved.members.length || saved.piers?.length) && designFits(saved, level));
    const button = el('button', { type: 'button', 'data-testid': `sandbox-site-${level.id.split(':').pop()}` });
    button.append(picture(level, built ? saved! : { schemaVersion: 1, joints: [], members: [] }),
      el('strong', {}, level.name), el('span', {}, line), el('span', {}, built ? 'Your bridge is here' : 'Empty'));
    button.onclick = () => pick(level.id);
    if (level === siteOf(last).level) focus = button;
    list.append(button);
  }
  content.append(back, el('h2', {}, 'Where do you want to build?'), list);
  return { content, focus };
}
