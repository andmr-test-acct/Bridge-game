// S6 landing layout trial (throwaway; not a test). Run main's game with `npx vite --port 5199`, then:
//   FONTCONFIG_FILE=tests/support/fonts.conf node docs/design/sandbox-disasters/landing/measure-landing.mjs [doorPicturePx...]
// It opens today's Sandbox screen (S2), rebuilds it in the page as S6's landing using the game's own CSS
// (remixes.css), and measures fit, overlaps and target sizes. The wide font is DejaVu Sans, as in the tests.
import { chromium } from 'playwright';

const URL = process.env.LANDING_URL ?? 'http://localhost:5199/';
const pictures = process.argv.slice(2).map(Number);
const sizes = [
  { name: 'laptop 1280x720', width: 1280, height: 720, touch: false, dpr: 1 },
  { name: 'laptop 1366x768', width: 1366, height: 768, touch: false, dpr: 1 },
  { name: 'laptop 1280x800', width: 1280, height: 800, touch: false, dpr: 1 },
  { name: 'iPad 1024x768', width: 1024, height: 768, touch: true, dpr: 2 },
  { name: 'iPad 1180x820', width: 1180, height: 820, touch: true, dpr: 2 },
];
const LONG = 'Abcdefghijklmnopqrstuvwxyzabcdefghijklmn'; // 40 characters, unbroken

function build({ doorPx, long }) {
  const screen = document.querySelector('.screen.sandbox');
  const css = document.createElement('style');
  css.textContent = `
    .trial-head { display: flex; align-items: center; gap: 12px; }
    .trial-head h1 { flex: 1 1 auto; min-width: 0; }
    #ui .trial-carry { display: flex; align-items: center; gap: 8px; max-width: 46%; min-width: 0; text-align: start; }
    .trial-carry span { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
    .trial-carry b, .trial-carry small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .trial-carry canvas, .trial-list canvas { flex: none; width: 80px; height: 45px; background: #cfe8f7; border-radius: 6px; }
    #ui .sandbox-choices button { flex-direction: column; padding: 8px; gap: 2px; }
    .trial-door-pic { width: 100%; background: linear-gradient(#bfe3f8, #8bc34a); border-radius: 10px; }
    .trial-door-line { font-size: 0.9rem; font-weight: normal; }
    .trial-lib { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .trial-lib h2 { flex: 0 0 auto; } .trial-lib p { flex: 1 1 auto; }
    .trial-reason { text-align: end; font-size: 0.9rem; }
    .trial-list { flex: 1 1 auto; }`;
  document.head.append(css);
  const mk = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; };
  const btn = (text, cls = '', id) => { const b = mk('button', { type: 'button', class: cls }); if (id) b.dataset.testid = id; b.append(...[].concat(text)); return b; };
  const back = btn('Back');
  const carry = btn([mk('canvas'), mk('span', {}, mk('b', {}, 'Carry on destroying'), mk('small', {}, long + ' · Wider gap'))], 'trial-carry', 'sandbox-carry-on');
  const head = mk('div', { class: 'trial-head' }, back, mk('h1', { id: 'sandbox-heading' }, 'Sandbox'), carry);
  const door = (name, line, id) => btn([mk('div', { class: 'trial-door-pic', style: `height:${doorPx}px` }), mk('strong', {}, name), mk('span', { class: 'trial-door-line' }, line)], 'primary', id);
  const choices = mk('div', { class: 'sandbox-choices' },
    door('Build it', 'Start on an empty site · unlimited spending', 'sandbox-free'),
    door('Destroy it', 'Shake a bridge until it breaks.', 'sandbox-destroy'));
  const remix = btn('Remix a level', '', 'sandbox-remix'); remix.disabled = true;
  const lib = mk('div', { class: 'trial-lib' }, mk('h2', {}, 'Your bridges'), mk('p', {}, 'Most recently changed first'), remix);
  const reason = mk('p', { class: 'trial-reason', id: 'trial-reason' }, 'A level you’ve cleared. Your campaign stays unchanged. Earn a star first. Help counts too.');
  const list = mk('div', { class: 'remix-list trial-list', 'data-testid': 'sandbox-bridges' });
  const row = (title, actions) => mk('div', { role: 'group', class: 'trial-row' }, mk('canvas'), mk('strong', {}, title), ...actions);
  for (const t of [long + ' · Wider gap', 'Twin cables · Cable stays', 'Remix 1 · Soft ground'])
    list.append(row(t, [btn('Rename'), btn('Delete'), btn('Open', 'primary')]));
  list.append(row('Starter bridge · Ready-made example', [btn('Open a copy', 'primary', 'sandbox-starter')]));
  screen.replaceChildren(head, choices, lib, reason, list);
}

function measure() {
  const r = (e) => e.getBoundingClientRect();
  const screen = document.querySelector('.screen.sandbox');
  const list = document.querySelector('[data-testid=sandbox-bridges]');
  const rows = [...list.querySelectorAll('.trial-row')];
  const L = r(list);
  const rowsVisible = rows.filter((x) => r(x).bottom <= L.bottom + 0.5).length;
  const buttons = [...screen.querySelectorAll('button')];
  const small = buttons.filter((b) => { const q = r(b); return q.width < 44 || q.height < 44; }).map((b) => b.textContent);
  const carry = r(document.querySelector('[data-testid=sandbox-carry-on]'));
  const h1 = r(document.querySelector('#sandbox-heading'));
  const reason = r(document.querySelector('#trial-reason'));
  const door = r(document.querySelector('[data-testid=sandbox-free]'));
  const destroy = r(document.querySelector('[data-testid=sandbox-destroy]'));
  return {
    outerScroll: screen.scrollHeight - screen.clientHeight,
    sideScroll: document.documentElement.scrollWidth - innerWidth,
    rowsVisible, listHeight: Math.round(L.height), rowHeight: Math.round(r(rows[0]).height),
    doorHeight: Math.round(door.height), doorsSideBySide: Math.abs(door.top - destroy.top) < 1 && door.right <= destroy.left,
    carryOverlapsHeading: carry.left < h1.right - 0.5 && h1.width > 0 && carry.left < h1.left + h1.width,
    carryWidth: Math.round(carry.width), carryHeight: Math.round(carry.height),
    headingText: h1.width, reasonOnScreen: reason.top >= 0 && reason.bottom <= innerHeight && reason.height > 0,
    under44: small,
  };
}

const browser = await chromium.launch({ env: { ...process.env } });
for (const px of pictures.length ? pictures : [150, 120, 96]) {
  for (const s of sizes) {
    const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, deviceScaleFactor: s.dpr });
    const page = await ctx.newPage();
    await page.goto(URL);
    await page.getByTestId('menu-sandbox').click();
    await page.locator('.screen.sandbox').waitFor();
    await page.evaluate(build, { doorPx: px, long: LONG });
    const m = await page.evaluate(measure);
    // The font actually used to draw the heading's text (not just the CSS list).
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument');
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#sandbox-heading' });
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    const rowHeights = await page.evaluate(() => [...document.querySelectorAll('.trial-row')].map((x) => Math.round(x.getBoundingClientRect().height)));
    console.log(JSON.stringify({ doorPicture: px, size: s.name, renderedFont: fonts.map((f) => f.familyName).join(','), ...m, rowHeights }));
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/landing-${px}-${s.width}x${s.height}.png` });
    await ctx.close();
  }
}
await browser.close();
