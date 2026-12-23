// Mock-up only (M20c): the opening and the level selection, with a bar to switch between states. Not game code.
/* global document, location, performance, innerWidth, innerHeight, window, addEventListener, URLSearchParams, __LEVELS__ */
import { scene, LIGHTS } from './scene.js';
import { applyChrome, icon, picture, starSvg } from './pictures';
const LEVELS = __LEVELS__;
const ui = document.getElementById('ui');
applyChrome(ui);
const state = { screen: 'new', back: 'scenery', bar: '1', ...Object.fromEntries(new URLSearchParams(location.hash.slice(1))) };
// What each screen shows: name, light, stars of the main levels, of the world levels (null: locked), levels passed, world levels. Stars: [your own, best with help].
const S3 = [3, 3], S2 = [2, 2], S1 = [1, 1], H3 = [1, 3], N = [0, 0];
const SCREENS = {
  new: ['New player'],
  returning: ['Returning player'],
  complete: ['All passed'],
  help: ['39 stars, 2 with help'],
  stars: ['Every star'],
  some: ['4 passed', 'morning', [S3, S2, S1, S2, N], null, 4],
  eight: ['8 passed, 9 world', 'morning', [S3, S2, H3, S2, S3, S1, S2, S1, N], [N], 8, 9],
  ten3: ['10 passed, 3 world', 'golden', [S3, S3, H3, S2, S3, S1, S2, S2, S1, S2], [S2, N], 10, 3],
  ten9: ['10 passed, 9 world', 'golden', [S3, S3, H3, S2, S3, S1, S2, S2, S1, S2], [S2, S3, H3, S1, N], 10, 9],
};
const PLAY = '<svg class="play" viewBox="0 0 12 14" aria-hidden="true"><path d="M1.5 1.5v11L11 7z" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const words = (t) => t.split(' ').map((w) => `<span class="word" aria-hidden="true">${[...w].map((c) => `<i>${c}</i>`).join('')}</span>`).join(' ');
const button = (label, sub = '', cls = '') => el('button', cls, `<b>${label}</b>${sub ? `<small>${sub}</small>` : ''}`);

function opening() {
  const m = el('main', 'opening');
  const h = el('h1', 'title title-a', words('Bridge Builder'));
  h.setAttribute('aria-label', 'Bridge Builder');
  const nav = el('div', 'go');
  if (state.screen === 'new') nav.append(button(PLAY + 'Play', '', 'primary big'), button('Sandbox'));
  else if (state.screen === 'returning') nav.append(button(PLAY + 'Continue', 'Level 5 · River crossing', 'primary big'), button('Choose a level'), button('Sandbox'));
  else {
    const all = state.screen === 'stars';
    const p = el('p', all ? 'done all' : 'done', all ? 'Master builder! <span>All 39 stars earned on your own</span>' : state.screen === 'help' ? 'Every bridge built! <span>39 of 39 stars · 2 earned with help</span><small>Earn the half-filled ones on your own to become a Master builder.</small>' : 'Every bridge built! <span>31 of 39 stars · 2 earned with help</span>');
    nav.append(p, button('Choose a level', '', 'primary big'), button('Sandbox'));
  }
  m.append(h, nav);
  return m;
}
let pics = 0;
function tile(pack, n, level, stars, next) {
  const locked = !stars;
  const t = el('button', `tile${locked ? ' locked' : ''}${next ? ' next' : ''}`);
  t.type = 'button';
  if (locked) {
    t.setAttribute('aria-label', `${pack}, level ${n}, locked`);
    t.setAttribute('aria-disabled', 'true');
    t.append(el('span', 'num', String(n)), icon('lock', 30));
    return t;
  }
  const [own, best] = stars;
  t.setAttribute('aria-label', `${pack}, level ${n}, ${level.name}: ${!best ? 'not played yet' : `${own} of 3 stars on your own${best > own ? `, ${best} of 3 with help` : ''}`}${next ? '. Next level' : ''}`);
  const c = el('canvas');
  const a = performance.now();
  picture(c, level, 204, 80, 2);
  pics += performance.now() - a;
  const s = el('span', 'stars');
  if (!best) s.textContent = 'Not played yet';
  else for (let i = 0; i < 3; i++) s.append(starSvg(i < own ? 'solid' : i < best ? 'assisted' : 'empty', 16));
  const body = el('span', 'body');
  body.append(el('span', 'name', level.name), s);
  t.append(c, el('span', 'num', String(n)), body);
  if (next) t.append(el('span', 'go-on', PLAY));
  return t;
}
function levels() {
  const [, , mainStars, worldStars, have, count = 3] = SCREENS[state.screen];
  const m = el('main', 'levels');
  const head = el('div', 'head');
  head.append(el('button', 'back', '<b>‹&ensp;Menu</b>'), el('h1', '', 'Choose a level'));
  if ([...mainStars, ...(worldStars ?? [])].some(([own, best]) => best > own)) {
    const key = el('p', 'pill key');
    key.append(starSvg('assisted', 16), 'Earned with help: pass on your own to fill it in.');
    head.append(key);
  }
  // The level Continue would open: the first open one without a star, main levels first.
  const nextMain = mainStars.findIndex((x) => !x[1]), nextWorld = nextMain < 0 && worldStars ? worldStars.findIndex((x) => !x[1]) : -1;
  const grid = (pack, list, stars, total, next) => { const g = el('div', 'grid'); for (let i = 0; i < total; i++) g.append(tile(pack, i + 1, list[i], stars[i], i === next)); return g; };
  m.append(head, el('div', 'sec', `<h2 class="pill">First bridges${have >= 10 ? ' · 10/10 complete' : ''}</h2>`), grid('First bridges', LEVELS.main, mainStars, 10, nextMain));
  if (!worldStars) {
    const p = el('section', 'closed');
    p.append(icon('lock', 26), el('div', '', '<h2>Bridges of the world</h2><p>Get a star on any 8 levels above to open these.</p>'), el('div', 'pips', `<span>${Array.from({ length: 8 }, (_, i) => `<i class="${i < have ? 'on' : ''}"></i>`).join('')}</span><b>${have} of 8</b>`));
    m.append(p);
  } else {
    const sec = el('div', 'sec', '<h2 class="pill">Bridges of the world</h2>');
    sec.append(el('button', 'book', `<b>Bridge book (${worldStars.filter((x) => x[1]).length} of ${count})</b>`));
    m.append(sec, grid('Bridges of the world', count === 9 ? LEVELS.world9 : LEVELS.world3, worldStars, count, nextWorld));
  }
  return m;
}
function show() {
  const def = SCREENS[state.screen], light = def[1] ?? 'morning';
  pics = 0;
  const t0 = performance.now();
  const svg = scene(innerWidth, innerHeight, LIGHTS[light], { collage: !def[1], truss: !def[1] || state.back === 'bridge' });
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
  if (SCREENS[state.screen][1]) group('back', [['bridge', 'Background 1: bridge'], ['scenery', 'Background 2: scenery only']]);
  ui.append(b);
}
addEventListener('resize', show);
show();
