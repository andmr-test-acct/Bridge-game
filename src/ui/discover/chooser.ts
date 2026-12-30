// Discover's cards, with the splash over them (M26). Built like the level selection.
import { BRIDGES, COMING_SOON, SPLASH } from '../../discover/bridges';
import goldenGate from '../../discover/golden-gate-card.svg?raw';
import type { Game } from '../../game';
import { iconise } from '../chrome';
import { button, el } from '../dom';
import { selectorScene } from '../opening-scene';
import { newPicture } from './pictures';

/** The Golden Gate's drawing (Suspension's card had it before M29), filling its frame as on a level's tile. */
const goldenGatePicture = goldenGate.replace('<svg', '<svg class="discover-picture" preserveAspectRatio="xMidYMid slice" aria-hidden="true"');

/** The arch, its hangers and the water, for Sydney's card. */
function picture(): string {
  const arch = [[0, 72], [24, 46], [48, 32], [72, 26], [96, 32], [120, 46], [144, 72]];
  const hangers = arch.slice(1, -1).map(([x, y]) => `M${x} ${y}V60`).join('');
  return `<svg class="discover-picture" viewBox="-10 0 164 92" aria-hidden="true"><rect x="-10" y="78" width="164" height="14" fill="#7fcfe6"/>
<path d="${hangers}" stroke="#d9822b" stroke-width="1.6"/><path d="M${arch.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#3b4a66" stroke-width="3"/>
<path d="M0 60C40 14 104 14 144 60" fill="none" stroke="#3b4a66" stroke-width="2"/><path d="M-10 60H154" stroke="#2b2b33" stroke-width="3.5"/></svg>`;
}

export function mountChooser(game: Game) {
  const screen = el('div', { class: 'screen levels', 'data-testid': 'discover-screen', role: 'dialog', 'aria-label': 'Discover' });
  const scenery = el('div', { class: 'scenery', 'data-testid': 'screen-scenery' });
  const back = iconise(button('discover-back', 'Menu', () => game.back()));
  const head = el('div', { class: 'level-head' });
  head.append(back, el('h1', {}, 'Discover'));
  const grid = el('div', { class: 'level-grid' });
  /** On the page only while this screen is: other screens' searches for "Coming soon" mustn't find these. */
  const cards: HTMLElement[] = [];
  BRIDGES.forEach((b, i) => {
    const tile = el('button', { type: 'button', class: 'level-tile', 'data-testid': 'discover-card' });
    tile.innerHTML = b.id === 'sydney' ? picture() : b.id === 'golden-gate' ? goldenGatePicture : newPicture(b.id);
    const body = el('span', { class: 'level-body' });
    body.append(el('span', { class: 'level-name' }, b.name), el('span', { class: 'level-stars level-unplayed' }, b.place));
    tile.append(el('span', { class: 'level-number' }, String(i + 1)), body);
    tile.addEventListener('click', () => game.famous.open(b.id));
    cards.push(tile);
  });
  COMING_SOON.forEach((name, i) => {
    const card = el('div', { class: 'level-soon discover-soon', 'data-testid': 'discover-soon' });
    card.append(el('span', { class: 'level-number' }, String(BRIDGES.length + i + 1)), el('span', {}, name), el('span', {}, 'Coming soon'));
    cards.push(card);
  });
  const section = el('section', { class: 'level-pack' });
  const line = el('div', { class: 'level-pack-head' });
  line.append(el('h2', {}, 'Famous bridges'));
  section.append(line, grid);
  const packs = el('div', { class: 'level-packs' });
  packs.append(section);
  const page = el('div', { class: 'level-page' });
  page.append(head, packs);

  const splash = el('div', { class: 'discover-splash-backdrop' });
  const box = el('div', { class: 'discover-splash', 'data-testid': 'discover-splash', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'About Discover' });
  const choose = button('discover-splash-close', 'Choose a bridge', () => game.famous.closeSplash(), 'primary');
  box.append(el('h2', {}, 'Discover'), el('p', {}, SPLASH), choose);
  splash.append(box);
  screen.append(scenery, page, splash);

  const draw = () => (scenery.innerHTML = selectorScene(window.innerWidth, window.innerHeight, 'morning'));
  let was = false;
  let up = false;
  const onResize = () => {
    if (was) draw();
  };
  window.addEventListener('resize', onResize);

  return {
    screen,
    update() {
      const shown = game.screen === 'discover';
      screen.hidden = !shown;
      if (shown !== was) {
        was = shown;
        grid.replaceChildren(...(shown ? cards : []));
        if (shown) draw();
        else scenery.replaceChildren();
      }
      const splashed = shown && game.famous.splash;
      splash.hidden = !splashed;
      page.inert = splashed;
      if (splashed !== up) {
        up = splashed;
        // Once it's on the page: focus goes to the only button, and back to the first card.
        queueMicrotask(() => (up ? choose : was ? grid.querySelector<HTMLElement>('button') : null)?.focus());
      }
    },
    dispose() {
      window.removeEventListener('resize', onResize);
      screen.remove();
    },
  };
}
