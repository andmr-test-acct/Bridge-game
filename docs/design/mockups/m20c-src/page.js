// Mock-up only (M20c): the opening and the level selection, with a bar to switch between states. Not game code.
/* global document, location, performance, innerWidth, innerHeight, window, addEventListener, URLSearchParams, __LEVELS__ */
import { scene, LIGHTS } from './scene.js';
import { applyChrome, icon, picture, starSvg } from './pictures';
const LEVELS = __LEVELS__;
const ui = document.getElementById('ui');
applyChrome(ui);
const state = { screen: 'new', title: 'a', left: 'truss', card: 'a', done: 'a', bar: '1', ...Object.fromEntries(new URLSearchParams(location.hash.slice(1))) };
// What each screen shows. Stars: [your own, best with help].
const S3 = [3, 3], S2 = [2, 2], S1 = [1, 1], H3 = [1, 3], N = [0, 0];
const SCREENS = {
  new: ['New player'],
  returning: ['Returning player'],
  complete: ['All complete'],
  some: ['Levels: some locked', 'morning', [S3, S2, H3, S2, N], null, 4],
  eight: ['8 passed', 'morning', [S3, S2, H3, S2, S3, S1, S2, S1, N], [N], 8],
  ten3: ['All ten, 3 world', 'golden', [S3, S3, H3, S2, S3, S1, S2, S2, S1, S2], [S2, N], 10, 3],
  ten9: ['All ten, 9 world', 'golden', [S3, S3, H3, S2, S3, S1, S2, S2, S1, S2], [S2, S3, H3, S1, N], 10, 9],
};
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const words = (t) => t.split(' ').map((w) => `<span class="word">${[...w].map((c, i, a) => `<i style="--n:${(i - (a.length - 1) / 2).toFixed(1)};--m:${Math.abs(i - (a.length - 1) / 2).toFixed(1)}" data-c="${c}">${c}</i>`).join('')}</span>`).join(' ');
const button = (label, sub = '', cls = '') => el('button', cls, `<b>${label}</b>${sub ? `<small>${sub}</small>` : ''}`);

function opening() {
  const m = el('main', 'opening');
  const h = el('h1', `title title-${state.title}`, words('Bridge Builder'));
  h.setAttribute('aria-label', 'Bridge Builder');
  m.append(h);
  const nav = el('div', 'go');
  if (state.screen === 'new') nav.append(button('▶&ensp;Play', '', 'primary big'), button('Sandbox'));
  else if (state.screen === 'returning') nav.append(button('▶&ensp;Continue', 'Level 5 · River crossing', 'primary big'), button('Choose a level'), button('Sandbox'));
  else if (state.done === 'a') nav.append(el('p', 'done', 'Every bridge built! <span>31 of 39 stars</span>'), button('Choose a level', '', 'primary big'), button('Sandbox'));
  else nav.append(button('▶&ensp;Improve a bridge', 'Level 3 · 1 of 3 stars', 'primary big'), button('Choose a level'), button('Sandbox'));
  m.append(nav);
  return m;
}
let pics = 0;
function tile(n, level, stars) {
  const locked = !stars;
  const t = el('button', `tile card-${state.card}${locked ? ' locked' : ''}`);
  t.type = 'button';
  if (locked) {
    t.setAttribute('aria-label', `Level ${n}, locked`);
    t.setAttribute('aria-disabled', 'true');
    t.append(el('span', 'num', String(n)), icon('lock', 30));
    return t;
  }
  const c = el('canvas');
  const a = performance.now();
  if (state.card === 'a') picture(c, level, 204, 80, 2); else picture(c, level, 116, 78, 2);
  pics += performance.now() - a;
  const s = el('span', 'stars');
  if (!stars[1]) s.textContent = 'Not played yet';
  else for (let i = 0; i < 3; i++) s.append(starSvg(i < stars[0] ? 'solid' : i < stars[1] ? 'assisted' : 'empty', 16));
  const body = el('span', 'body');
  body.append(el('span', 'name', level.name), s);
  t.append(c, el('span', 'num', String(n)), body);
  return t;
}
function levels() {
  const [, , mainStars, worldStars, have, count = 3] = SCREENS[state.screen];
  const m = el('main', 'levels');
  const head = el('div', 'head');
  const back = el('button', 'back', '<b>‹&ensp;Menu</b>');
  head.append(back, el('h1', '', 'Choose a level'));
  const key = el('p', 'pill key');
  key.append(starSvg('assisted', 16), 'Earned with help: pass on your own to fill it in.');
  head.append(key);
  const grid = (list, stars, total) => { const g = el('div', `grid grid-${state.card}`); for (let i = 0; i < total; i++) g.append(tile(i + 1, list[i], stars[i])); return g; };
  m.append(head, el('div', 'sec', '<h2 class="pill">First bridges</h2>'), grid(LEVELS.main, mainStars, 10));
  if (!worldStars) {
    const p = el('section', 'closed');
    p.append(icon('lock', 26), el('div', '', `<h2>Bridges of the world</h2><p>Get a star on any 8 levels above to open these.</p>`), el('div', 'pips', `<span>${Array.from({ length: 8 }, (_, i) => `<i class="${i < have ? 'on' : ''}"></i>`).join('')}</span><b>${have} of 8</b>`));
    m.append(p);
  } else {
    const sec = el('div', 'sec', '<h2 class="pill">Bridges of the world</h2>');
    sec.append(el('button', 'book', `<b>Bridge book (${worldStars.filter((x) => x[1]).length} of ${count})</b>`));
    m.append(sec, grid(count === 9 ? LEVELS.world9 : LEVELS.world3, worldStars, count));
  }
  return m;
}
export let timings = {};
function show() {
  const def = SCREENS[state.screen], light = state.light ?? def[1] ?? 'morning';
  pics = 0;
  const t0 = performance.now();
  const svg = scene(innerWidth, innerHeight, LIGHTS[light], { collage: !def[1], left: state.left });
  const t1 = performance.now();
  const back = el('div', 'back-drop', svg);
  const body = def[1] ? levels() : opening();
  ui.dataset.light = light;
  ui.replaceChildren(back, body);
  void ui.offsetHeight;
  window.__m20c = { sceneMs: t1 - t0, picturesMs: pics, totalMs: performance.now() - t0, svgBytes: svg.length };
  if (state.bar === '1') bar();
}
function bar() {
  const b = el('nav', 'switch');
  const group = (key, opts) => { for (const [v, label] of opts) { const x = el('button', state[key] === v ? 'on' : '', label); x.onclick = () => { state[key] = v; show(); }; b.append(x); } b.append(el('hr')); };
  group('screen', Object.entries(SCREENS).map(([k, v]) => [k, v[0]]));
  if (!SCREENS[state.screen][1]) { group('title', [['a', 'Title A'], ['b', 'Title B']]); group('left', [['truss', 'Left bridge A'], ['piers', 'Left bridge B']]); }
  if (state.screen === 'complete') group('done', [['a', 'Continue A'], ['b', 'Continue B']]);
  if (SCREENS[state.screen][1]) group('card', [['a', 'Cards A'], ['b', 'Cards B']]);
  ui.append(b);
}
addEventListener('resize', show);
show();
