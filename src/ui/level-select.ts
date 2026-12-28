// The level selection (M20c2, AC-M20-08 to 13): picture cards five in a row over the scenery, locked levels as a number and
// a padlock, a closed collection as one row, and a mark on the level Continue would open.
import type { Game } from '../game';
import { starsLabel } from '../learning/hints';
import type { StarState } from '../scoring/stars';
import { starStates } from '../scoring/stars';
import { comingSoon } from '../levels/packs';
import { badge } from './badge';
import { icon, ICON_PX, iconise, starSvg } from './chrome';
import { drawPictures, pictureOf } from './level-pictures';
import { button, el } from './dom';
import { PLAY } from './opening';
import { selectorScene } from './opening-scene';
import { selectorLight, startState } from './start-state';

// AC-M18-64: the finish flag over a passed First bridges scene.
const FINISH_FLAG = '<svg class="level-passed" data-testid="level-passed" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="44" height="34" viewBox="0 0 44 34" fill="none"><g stroke-linejoin="round" stroke-linecap="round"><path d="M9 32V3M10 4Q18 0 25 4T40 4V22Q32 26 25 22T10 22Z" stroke="#1e1b2e" stroke-width="5" opacity=".25"/><g opacity=".75"><path d="M9 32V3" stroke="#fff" stroke-width="3"/><path d="M10 4Q18 0 25 4T40 4V22Q32 26 25 22T10 22Z" fill="#fff"/></g><path d="M10 4Q15 1.500 20 2.500V11.500Q15 10.500 10 13ZM30 5.500Q35 6.500 40 4V13Q35 15.500 30 14.500ZM20 11.500Q25 13 30 14.500V23.500Q25 22 20 20.500Z" fill="#1e1b2e" opacity=".35"/></g></svg>';

/** Three star elements, each one drawn star (M14e2, AC-M14-36); `px` is the size: 20 on the result panel, 16 on tiles. */
export function starElements(testId: string, states: readonly StarState[], px: number): HTMLElement[] {
  return states.map((state) => {
    const star = el('span', { class: 'star', 'data-testid': testId, 'data-state': state, role: 'img', 'aria-label': state === 'assisted' ? 'star earned with help' : state === 'solid' ? 'star earned' : 'star not earned' });
    star.append(starSvg(state, px));
    if (state === 'assisted') star.title = 'Earned with help';
    return star;
  });
}

export function mountLevelSelect(game: Game): { screen: HTMLElement; update(shown: boolean): void; dispose(): void } {
  const screen = el('div', { class: 'screen levels', 'data-testid': 'level-select', role: 'dialog', 'aria-label': 'Choose a level' });
  const scenery = el('div', { class: 'scenery', 'data-testid': 'screen-scenery' });
  const back = iconise(button('level-select-back', 'Menu', () => game.back()));
  const keyLine = el('p', { class: 'level-select-key', 'data-testid': 'level-select-key' }, 'Earned with help: pass on your own to fill it in.');
  // The same half-filled star as on the cards below it, not an outline.
  const half = starSvg('assisted', ICON_PX.other);
  half.setAttribute('data-icon', 'star-half');
  keyLine.prepend(half);
  const head = el('div', { class: 'level-head' });
  head.append(back, el('h1', {}, 'Choose a level'), keyLine);
  const packsEl = el('div', { class: 'level-packs' });
  const page = el('div', { class: 'level-page' });
  page.append(head, packsEl);
  screen.append(scenery, page);

  const draw = () => (scenery.innerHTML = selectorScene(window.innerWidth, window.innerHeight, selectorLight(game.progress)));
  let was = false;
  const onResize = () => {
    if (was) draw();
  };
  window.addEventListener('resize', onResize);

  let key = '';
  let pictured: string[] = [];
  const build = (list: ReturnType<Game['levelList']>, packs: ReturnType<Game['packList']>) => {
    // The level Continue opens; for a sandbox bridge, the first without a star (M24).
    const resume = game.resume;
    const next = resume?.kind === 'level' ? resume.id : startState(game.progress).next?.id;
    const golden = selectorLight(game.progress) === 'golden';
    keyLine.hidden = !list.some((l) => l.unlocked && l.stars > l.ownStars);
    pictured = [];
    packsEl.replaceChildren(
      ...packs.map((p) => {
        const section = el('section', { class: 'level-pack', 'data-testid': 'level-pack', 'data-pack': p.id });
        const n = p.levels.length;
        const title = el('h2', { 'data-testid': 'level-pack-title' }, golden && p.id === 'main' ? `${p.title} · ${n}/${n} complete` : p.title);
        const line = el('div', { class: 'level-pack-head' });
        if (p.open) {
          line.append(title);
          // A pack other than the first has a bridge book, once it is open (M18b1, AC-M18-18).
          if (p.id !== 'main') {
            const b = game.bookCount(p.id);
            const book = button('level-bridge-book', `Bridge book (${b.have} of ${b.total})`, () => game.openBook(p.id), 'level-bridge-book');
            book.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M12 4Q8 1 2 2v14q6-1 10 2 4-3 10-2V2q-6-1-10 2v14"/></svg>');
            line.append(book);
          }
        } else {
          line.setAttribute('class', 'level-closed');
          const words = el('div');
          words.append(title, el('p', { class: 'level-pack-lock', 'data-testid': 'level-pack-lock' }, `Get a star on any ${p.need} levels above to open these. You have ${p.have} of ${p.need}.`));
          const dots = el('span', { class: 'level-dots', 'aria-hidden': 'true' });
          dots.append(...Array.from({ length: p.need! }, (_, i) => el('i', { 'data-testid': 'level-pack-dot', 'data-filled': String(i < p.have!) })));
          line.append(icon('lock', 26), words, dots);
        }
        const grid = el('div', { class: 'level-grid' });
        list.forEach((l, i) => {
          // A closed collection has no cards, but a level already starred (an older save) is still playable.
          if (l.pack !== p.id || (!p.open && !l.unlocked)) return;
          const stars = !l.unlocked ? '' : l.ownStars === 0 && l.stars === 0 ? 'Not played yet' : starsLabel(l.ownStars, l.stars);
          const tile = el('button', {
            type: 'button',
            class: 'level-tile',
            'data-testid': 'level-tile',
            'data-level-id': l.id,
            'data-stars': String(l.ownStars),
            'data-assisted-stars': String(l.stars),
            'data-locked': String(!l.unlocked),
            'aria-disabled': String(!l.unlocked),
            'aria-label': `${p.title}, level ${l.number}, ${l.unlocked ? `${l.name}. ${stars}.${l.badge ? " Engineer's badge." : ''}` : 'locked.'}${l.id === next ? ' Next level.' : ''}`,
          });
          const number = el('span', { class: 'level-number' }, String(l.number));
          if (!l.unlocked) {
            tile.append(number, icon('lock', 30));
          } else {
            const row = el('span', { class: l.stars ? 'level-stars' : 'level-stars level-unplayed', 'aria-label': stars }, l.stars ? '' : stars);
            if (l.stars) row.append(...starElements('level-star', starStates(l.ownStars, l.stars), 16));
            const body = el('span', { class: 'level-body' });
            body.append(el('span', { class: 'level-name' }, l.name), row);
            const picture = pictureOf(l.id, l.pack === 'world' && l.stars > 0);
            if (p.id === 'main' && l.stars > 0) {
              const frame = el('span', { class: 'level-picture-frame' });
              frame.append(picture);
              frame.insertAdjacentHTML('beforeend', FINISH_FLAG);
              tile.append(frame);
            } else tile.append(picture);
            tile.append(number, body);
            if (l.badge) tile.append(badge('level-badge'));
            pictured.push(l.id);
          }
          // The slot for an assisted badge is on every card, locked ones too (AC-M6-08).
          tile.append(el('span', { class: 'level-assisted', 'data-testid': 'level-tile-assisted' }));
          if (l.id === next) {
            const mark = el('span', { class: 'level-next', 'data-testid': 'level-next' });
            mark.innerHTML = PLAY;
            tile.append(mark);
          }
          tile.addEventListener('click', () => {
            if (l.unlocked) game.openLevel(i);
          });
          grid.append(tile);
        });
        // Bridges still to come (AC-M18-61): not buttons, and one line for a screen reader.
        const soon = p.open ? comingSoon(p.id, n) : [];
        grid.append(
          ...soon.map((number, i) => {
            const words = `${soon.length} more bridge${soon.length > 1 ? 's' : ''} coming soon`;
            const card = el('div', { class: 'level-soon', 'data-testid': 'level-soon', ...(i ? { 'aria-hidden': 'true' } : { role: 'img', 'aria-label': words }) });
            card.append(el('span', { class: 'level-number' }, String(number)), 'Coming soon');
            return card;
          }),
        );
        section.append(line, ...(grid.childElementCount ? [grid] : []));
        return section;
      }),
    );
  };

  return {
    screen,
    update(shown) {
      screen.hidden = !shown;
      const came = shown && !was;
      if (shown !== was) {
        was = shown;
        if (shown) draw();
        else {
          scenery.replaceChildren();
          drawPictures([]);
        }
      }
      if (!shown) return;
      const list = game.levelList();
      const packs = game.packList().filter((p) => p.levels.length > 0);
      const now = JSON.stringify([list, packs]);
      if (now !== key) {
        key = now;
        build(list, packs);
        drawPictures(pictured);
      } else if (came) drawPictures(pictured);
      // The marked card is on screen when the level selection opens.
      if (came) {
        screen.scrollTop = 0;
        screen.querySelector('[data-testid="level-next"]')?.parentElement?.scrollIntoView({ block: 'nearest' });
      }
    },
    dispose() {
      window.removeEventListener('resize', onResize);
      drawPictures([]);
      screen.remove();
    },
  };
}
