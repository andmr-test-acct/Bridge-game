// Round 2 screen mock-ups (docs/design/sandbox-disasters/round-2/screens.md). Design drawings only: not game code.
// The bridge scenes, result panel, remix editor and fonts are the real game (test build of origin/main);
// the Sandbox chrome is drawn on top. Words, names and numbers are placeholders.
// Usage: node screens.cjs <repo with dist-test> <out folder> [name filter]
const http = require('http'), fs = require('fs'), path = require('path');
const [REPO, OUT, ONLY] = process.argv.slice(2);
const { chromium } = require(require.resolve('playwright', { paths: [REPO, process.cwd()] }));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => {
  const p = q.url.split('?')[0];
  const f = path.join(REPO, 'dist-test', p === '/' ? 'index.html' : p);
  if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f));
});
const SIZES = { laptop: { viewport: { width: 1280, height: 800 } }, ipad: { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true } };
const INK = '#1e1b2e', GRAPE = '#5a2d82';
const raw = (n) => JSON.parse(fs.readFileSync(`${REPO}/src/levels/${n}.json`, 'utf8'));
let browser;

async function open(size, { store, scale = 2 } = {}) {
  const ctx = await browser.newContext({ ...SIZES[size], deviceScaleFactor: scale });
  const page = await ctx.newPage();
  await page.clock.install();
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  if (store) { await page.evaluate((s) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, store); await page.reload(); }
  await page.waitForFunction(() => window.__bridgeTest);
  await page.clock.runFor(600);
  page.size = size; page.touch = size === 'ipad';
  return page;
}
const press = (page, id) => (page.touch ? page.getByTestId(id).tap() : page.getByTestId(id).click());
async function shot(page, name) {
  const file = `${OUT}/screens-${name}-${page.size}.jpg`;
  for (let q = 76; q >= 40; q -= 9) { await page.screenshot({ path: file, type: 'jpeg', quality: q }); if (fs.statSync(file).size < 230000) break; }
  console.log(path.basename(file), Math.round(fs.statSync(file).size / 1024) + ' KB');
}
const progress = (ids, extra = {}) => ({ 'bridge-game.progress': JSON.stringify({ version: 1, levels: { ...Object.fromEntries(ids.map((i) => [i, { stars: 1, best: null, last: null }])), ...extra } }) });

// ---------- designs for the 12 m Sandbox site (placeholders) ----------
function design(kind) {
  if (kind === 'wider') return raw('wider-gap').reference; // the bridge that just crossed, for the copy screens
  const joints = [], members = [];
  const J = (id, x, y) => joints.push({ id, x, y });
  const M = (a, b, material) => members.push({ id: 'M' + (members.length + 1), a, b, material });
  const deck = ['A1', 'D1', 'D2', 'D3', 'D4', 'D5', 'A2'];
  for (let i = 1; i < 6; i++) J('D' + i, i * 2, 0);
  for (let i = 0; i < 6; i++) M(deck[i], deck[i + 1], 'road');
  if (kind === 'road') return { schemaVersion: 1, joints, members };
  if (kind === 'starter') { // an under-slung arch, not a campaign solution
    const low = [[2, -1.25], [4, -2], [6, -2.25], [8, -2], [10, -1.25]];
    low.forEach(([x, y], i) => J('L' + (i + 1), x, y));
    const chain = ['A3', 'L1', 'L2', 'L3', 'L4', 'L5', 'A4'];
    for (let i = 0; i < 6; i++) M(chain[i], chain[i + 1], 'steel');
    for (let i = 1; i < 6; i++) { M('L' + i, 'D' + i, 'wood'); M('L' + i, deck[i - 1], 'wood'); }
    M('L5', 'A2', 'wood');
    return { schemaVersion: 1, joints, members };
  }
  // 'towers': tall towers, cables and struts to the low supports
  J('T1', 0, 2.5); J('T2', 0, 4.75); J('U1', 12, 2.5); J('U2', 12, 4.75); J('S1', 2, -1); J('S2', 10, -1);
  M('A1', 'T1', 'steel'); M('T1', 'T2', 'steel'); M('A2', 'U1', 'steel'); M('U1', 'U2', 'steel');
  for (const d of ['D1', 'D2', 'D3']) M('T2', d, 'cable');
  for (const d of ['D3', 'D4', 'D5']) M('U2', d, 'cable');
  M('A3', 'S1', 'steel'); M('S1', 'D2', 'steel'); M('S1', 'D1', 'wood'); M('A4', 'S2', 'steel'); M('S2', 'D4', 'steel'); M('S2', 'D5', 'wood');
  return { schemaVersion: 1, joints, members };
}
// A free-build style level on the same site, with the build-area frame pushed off screen.
const site = {
  schemaVersion: 1, id: 'sandbox', name: 'Sandbox', gridSpacing: 1,
  terrain: { banks: null }, anchors: [{ id: 'A1', x: 0, y: 0, type: 'rock', support: 'pin' }, { id: 'A2', x: 12, y: 0, type: 'rock', support: 'roller' }, { id: 'A3', x: 0, y: -2, type: 'rock', support: 'pin' }, { id: 'A4', x: 12, y: -2, type: 'rock', support: 'pin' }],
  buildArea: { minX: -40, minY: -30, maxX: 52, maxY: 30 }, mirrorAxisX: 6, materials: ['road', 'wood', 'steel', 'cable'], budget: 10000, vehicleChoice: true,
};

// The real game in Test mode with its panels hidden, framed into the band between our bars.
async function scene(page, kind, { vehicle = 'car', run = 2600, top = 108, bottom = 96, box = [-1.6, -3.4, 13.6, 5.6], dim } = {}) {
  await page.evaluate(() => window.__bridgeTest.openSandboxSave && 0);
  await press(page, 'menu-sandbox'); await press(page, 'sandbox-free'); await page.clock.runFor(400);
  const banks = await page.evaluate(() => window.__bridgeTest.getScene().terrain.banks);
  await page.evaluate(([l, d]) => { window.__bridgeTest.loadLevel(l); window.__bridgeTest.loadDesign(d); }, [{ ...site, terrain: { banks } }, JSON.stringify(design(kind))]);
  await page.clock.runFor(300);
  if (await page.getByTestId('vehicle-picker').isVisible()) await page.getByTestId('vehicle-picker').selectOption(vehicle);
  await press(page, 'test-start');
  await page.clock.runFor(run);
  const { width: W, height: H } = page.viewportSize();
  const [x0, y0, x1, y1] = box;
  const zoom = Math.min(W / (x1 - x0), (H - top - bottom) / (y1 - y0));
  const cy = (y0 + y1) / 2 + (top + (H - top - bottom) / 2 - H / 2) / zoom;
  await page.evaluate((c) => window.__bridgeTest.setCamera(c), { center: { x: (x0 + x1) / 2, y: cy }, zoom });
  await page.clock.runFor(20);
  await chrome(page, '', { dim });
}

// ---------- the drawn-on chrome ----------
const CSS = `#mk{position:fixed;inset:0;z-index:40;font:500 15px/1.3 var(--mkf);color:${INK};pointer-events:none}
:where(#mk *){box-sizing:border-box;margin:0;padding:0}
.bar{position:absolute;left:0;right:0;display:flex;align-items:center;gap:8px;padding:7px 10px;background:#fff}
.top{top:0;height:62px;border-bottom:2px solid ${INK}}.bottom{bottom:0;height:96px;border-top:2px solid ${INK}}
.strip{top:62px;height:42px;background:#fff4e0;border-bottom:2px solid ${INK};padding:4px 12px;white-space:nowrap;font-size:14px}
.b{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:4px 12px;background:#fff;border:2px solid ${INK};border-radius:12px;box-shadow:0 3px 0 ${INK};font-weight:700;white-space:nowrap}
.b.p{background:${GRAPE};border-color:${GRAPE};color:#fff}.b.q{box-shadow:none;border-color:#b9b6c8}.b.off{opacity:.45;box-shadow:none}
.focus{outline:4px solid #ffb300;outline-offset:3px}
.sp{margin-left:auto}.muted{color:#5b5870;font-weight:500}
.seg{display:flex;border:2px solid ${INK};border-radius:12px;overflow:hidden;background:#fff}
.seg>span{min-width:86px;height:56px;display:flex;align-items:center;justify-content:center;font-weight:700;border-right:2px solid ${INK}}
.seg>span:last-child{border:0}.seg>span.on{background:${INK};color:#fff}
.tag{display:inline-flex;align-items:center;gap:6px;border:2px dashed ${INK};border-radius:8px;padding:2px 9px;font-weight:700;background:#fff}
.card{position:absolute;background:#fff;border:3px solid ${INK};border-radius:18px;box-shadow:0 6px 0 ${INK}}
.mid{left:50%;transform:translateX(-50%)}
.shade{position:absolute;inset:0;background:rgba(30,27,46,.45)}
.note{position:absolute;font:italic 600 13px/1.35 var(--mkf);background:#1e1b2eee;color:#fff;padding:6px 10px;border-radius:8px}
.key{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:700}
.row{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}
.field{display:block;width:100%;height:44px;border:2px solid ${INK};border-radius:10px;padding:9px 12px;font-size:17px;margin-top:4px}`;
async function chrome(page, html, { hide = true, dim = false, add = false } = {}) {
  await page.evaluate(([html, css, hide, dim, add]) => {
    if (!add) document.getElementById('mk')?.remove();
    if (hide) document.getElementById('ui').style.visibility = 'hidden';
    let m = document.getElementById('mk');
    if (!m) {
      m = document.createElement('div'); m.id = 'mk'; document.body.append(m);
      m.style.setProperty('--mkf', getComputedStyle(document.querySelector('#ui button') || document.body).fontFamily);
      const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    }
    m.insertAdjacentHTML('beforeend', (dim ? '<div class="shade"></div>' : '') + html);
  }, [html, CSS, hide, dim, add]);
}
const draw = (page, html, opts = {}) => chrome(page, html, { add: true, ...opts });
const keyChip = (kind) => {
  const bg = { ok: '#43a047', warn: '#fbc02d', danger: '#e53935' }[kind];
  const marks = { ok: '', warn: '<path d="M9 1L5 11M17 1L13 11" stroke="#1e1b2e" stroke-width="2"/>', danger: '<path d="M6 1L2 11M11 1L7 11M16 1L12 11M21 1L17 11M26 1L22 11" stroke="#1e1b2e" stroke-width="2.4"/>' }[kind];
  return `<svg width="28" height="12" viewBox="0 0 28 12"><rect x=".75" y=".75" width="26.5" height="10.5" rx="3" fill="${bg}" stroke="${INK}" stroke-width="1.5"/>${marks}</svg>`;
};
const loadKey = () => `<span class="sp key">${keyChip('ok')}Easy</span><span class="key">${keyChip('warn')}Working hard</span><span class="key">${keyChip('danger')}Near its limit</span>`;
const thumbs = {};
const th = (k, w = 64, h = 36) => `<img src="${thumbs[k]}" style="width:${w}px;height:${h}px;object-fit:cover;border-radius:6px;border:1.5px solid ${INK}">`;
const topBar = ({ back = '&#8249; Sandbox', name = 'Starter bridge', thumb = 'starter', copy = false, saved = false }) => `<div class="bar top"><span class="b">${back}</span>
  ${copy ? `<span style="display:flex;flex-direction:column;gap:1px"><b>${name}</b><span class="tag" style="font-size:12px">Temporary copy</span></span>` : `<span class="b q" style="padding-left:5px">${th(thumb)}<span>${name} <span class="muted">&#9662; Change</span></span></span>`}
  <span class="b q">Traffic: on</span><span class="sp"></span>${copy ? '<span class="b">Save a copy</span>' : ''}<span class="b">Edit</span><span class="b">&#8634; Put it back</span></div>`;
const strip = (text) => `<div class="bar strip">${text}${loadKey()}</div>`;
const strength = (on) => `<div class="seg">${['Strong', 'Severe', 'Extreme'].map((s, i) => `<span class="${i === on ? 'on' : ''}">${s}</span>`).join('')}</div>`;
const quake = `<svg width="30" height="22" viewBox="0 0 48 34"><path d="M2 18h11l4-11l6 17l6-21l5 15h12" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const dock = ({ on = 1, label = 'Shake it!', sub = '', off = false }) => `<div class="bar bottom" style="gap:14px"><span style="display:flex;flex-direction:column;align-items:center;font-weight:800">${quake}Earthquake</span><span class="muted">Strength</span>${strength(on)}
  <span class="b p sp ${off ? 'off' : ''}" style="min-height:72px;min-width:236px;font-size:21px;flex-direction:column;gap:0">${label}${sub ? `<small style="font-size:13px;font-weight:500">${sub}</small>` : ''}</span></div>`;

// ---------- 1. landing ----------
const art = {
  build: `<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" fill="none"><rect width="320" height="150" fill="#bfe6fa"/><path d="M0 118H320V150H0Z" fill="#36b3de"/><path d="M0 84H66L56 150H0ZM320 84H254L264 150H320Z" fill="#b96d4c" stroke="${INK}" stroke-width="3"/><path d="M0 80H70M250 80H320" stroke="#57c144" stroke-width="9"/>
    <g stroke="${INK}" stroke-width="13" stroke-linecap="round"><path d="M62 86H190M62 86L94 46L126 86L158 46L190 86M94 46H158"/></g><g stroke="#e39a4a" stroke-width="7" stroke-linecap="round"><path d="M62 86L94 46L126 86L158 46L190 86M94 46H158"/></g><path d="M62 86H190" stroke="#3a3d4a" stroke-width="8"/>
    <path d="M286 80V12M196 16H308" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M286 80V12M196 16H308" stroke="#f08a3c" stroke-width="7" stroke-linecap="round"/><path d="M214 18V54M214 54L194 70M214 54L234 70" stroke="${INK}" stroke-width="3"/><path d="M188 73H240" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M188 73H240" stroke="#e39a4a" stroke-width="7" stroke-linecap="round"/></svg>`,
  destroy: `<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><rect width="320" height="150" fill="#ffd9a8"/><path d="M0 120H320V150H0Z" fill="#36b3de"/><path d="M0 84H66L60 104L68 118L56 150H0ZM320 84H254L262 100L252 122L264 150H320Z" fill="#b96d4c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0 80H70M250 80H320" stroke="#57c144" stroke-width="9"/>
    <path d="M22 88l12 16l-9 12l11 20M296 88l-13 18l10 12l-12 22" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M64 82L130 90M256 82L206 98" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M64 82L130 90M256 82L206 98" stroke="#3a3d4a" stroke-width="9" stroke-linecap="round"/>
    <path d="M140 108L176 130M150 66L186 58M92 86L112 48L132 80M232 88L208 52" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M140 108L176 130" stroke="#3a3d4a" stroke-width="7" stroke-linecap="round"/><path d="M150 66L186 58M92 86L112 48L132 80M232 88L208 52" stroke="#e39a4a" stroke-width="6" stroke-linecap="round"/>
    <g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="M14 30q10 8 0 16t0 16M32 24q12 10 0 20t0 20M306 30q-10 8 0 16t0 16M288 24q-12 10 0 20t0 20"/></g><path d="M64 26h30l10-18l14 34l14-30l12 22h26l10-12l12 16h24" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
};
const door = (k, title, sub) => `<div class="card" style="position:relative;width:340px;overflow:hidden"><div style="height:150px;border-bottom:3px solid ${INK}">${art[k].replace('<svg', '<svg width="100%" height="150"')}</div>
  <div style="padding:8px 10px 10px;text-align:center"><div style="font-size:27px;font-weight:900">${title}</div><div class="muted">${sub}</div></div></div>`;
const shelfRow = (k, name, sub, extra = true, open = 'Open') => `<div style="display:flex;align-items:center;gap:12px;height:62px;border-bottom:1.5px solid #d5dbe5">${th(k, 86, 48)}<div style="min-width:0;flex:1"><b style="font-size:16px">${name}</b><div class="muted" style="font-size:13px">${sub}</div></div>
  ${extra ? '<span class="b q" style="font-weight:600">Rename</span><span class="b q" style="font-weight:600;margin-right:22px">Delete</span>' : ''}<span class="b p">${open}</span></div>`;
async function landing(page, state) {
  const { width: W } = page.viewportSize();
  const carry = state === 'saves' ? `<span class="b p" style="margin-left:auto;padding:3px 14px 3px 5px;min-height:56px">${th('towers', 82, 46)}<span style="text-align:left;line-height:1.2">Carry on destroying<br><small style="font-weight:500">Twin cables &middot; your remix</small></span></span>` : '';
  const rows = {
    empty: `<p class="muted" style="padding:16px 0">No saved bridges yet. Remixes and saved copies appear here.</p>`,
    example: shelfRow('starter', 'Starter bridge <span class="tag" style="font-size:12px">Ready-made example</span>', 'Opens a copy. Change anything you like.', false, 'Open a copy') + `<p class="muted" style="padding:14px 0">Your own saved bridges appear above this one.</p>`,
    saves: shelfRow('towers', 'Twin cables', 'Remix of Cable stays &middot; changed today') + shelfRow('starter', 'Wider gap copy 1', 'Remix of Wider gap &middot; changed yesterday') + shelfRow('road', 'My very first long-named testing bridge', 'Remix of First crossing &middot; changed Monday') + shelfRow('towers', 'Remix 1', 'Remix of Soft ground &middot; changed last week'),
  }[state];
  await chrome(page, `<div style="position:absolute;inset:0;background:#eaf6fd"></div>
  <div style="position:absolute;left:0;right:0;top:0;bottom:0;max-width:900px;margin:0 auto;padding:14px 18px 0;display:flex;flex-direction:column">
   <div style="display:flex;align-items:center;gap:16px;height:56px"><span class="b">&#8249; Back</span><h1 style="font-size:32px;font-weight:900">Sandbox</h1>${carry}</div>
   <div style="display:flex;gap:28px;justify-content:center;margin-top:14px">${door('build', 'Build it', state === 'saves' ? 'Your free build &middot; unlimited spending' : 'Start on an empty site &middot; unlimited spending')}${door('destroy', 'Destroy it', 'Shake a bridge until it gives way')}</div>
   <div style="display:flex;align-items:center;gap:14px;margin:22px 0 4px"><h2 style="font-size:19px">Your bridges</h2>${state === 'saves' ? '<span class="muted">Most recently changed first</span>' : ''}<span class="sp b ${state === 'empty' || state === 'example' ? 'off' : ''}">Remix a level</span></div>
   ${state === 'saves' ? '' : '<p class="muted" style="font-size:13px;text-align:right">Earn a star first. Help counts too.</p>'}
   <div style="flex:1;overflow:hidden;background:#fff;border:2px solid ${INK};border-bottom:0;border-radius:14px 14px 0 0;padding:0 14px">${rows}</div></div>`, { hide: true });
}

// ---------- results from the real game ----------
async function result(page, levelId, designObj, { done = [], last } = {}) {
  const list = await page.evaluate(() => window.__bridgeTest.getProgress());
  const at = list.findIndex((l) => l.id === levelId);
  await press(page, 'menu-play').catch(async () => { await press(page, 'menu-levels'); });
  await page.clock.runFor(600);
  const tile = page.getByTestId('level-tile').nth(at);
  if (page.touch) await tile.tap(); else await tile.click();
  await page.clock.runFor(1500);
  for (const id of ['demo-skip', 'intro-ok', 'bridge-card-close']) if (await page.getByTestId(id).isVisible()) await press(page, id);
  await page.evaluate((d) => window.__bridgeTest.loadDesign(d), JSON.stringify(designObj));
  await press(page, 'test-start');
  for (let i = 0; i < 120 && !(await page.getByTestId('result-panel').isVisible()); i++) await page.clock.runFor(1000);
  await page.clock.runFor(3500);
}
// The main team's panel (docs/design/clear-and-honest/02-victory.jpg, commit cd0405d): their short label, the same size
// and shape as Level select, last in the second row. At three stars their panel drops the star target line.
// `alt` draws the longer label on its own row, for comparison only.
async function addExperiment(page, { focus = false, alt = false } = {}) {
  const info = await page.evaluate(([focus, alt]) => {
    const panel = document.querySelector('.result-panel');
    const stars = panel.querySelector('[data-testid=result-stars]');
    if (stars.dataset.stars === '3') panel.querySelector('[data-testid=result-thresholds]').style.display = 'none';
    panel.querySelectorAll('.experiment').forEach((e) => e.remove());
    panel.style.maxHeight = 'none'; panel.style.height = 'auto';
    const place = () => { const h = panel.getBoundingClientRect().height; panel.style.top = (innerHeight - h - 6) + 'px'; return Math.round(h); };
    const before = place();
    const b = panel.querySelector('[data-testid=result-levels]').cloneNode();
    b.dataset.testid = 'result-experiment'; b.textContent = alt ? 'Experiment with this bridge' : 'Try it in the sandbox';
    b.className = 'experiment';
    if (focus) { b.style.outline = '4px solid #ffb300'; b.style.outlineOffset = '2px'; }
    const actions = panel.querySelector('.result-actions');
    if (alt) { const row = document.createElement('div'); row.className = 'result-actions experiment'; row.append(b); actions.after(row); } else actions.append(b);
    const after = place(), r = b.getBoundingClientRect(), box = panel.getBoundingClientRect();
    return { before, after, button: [Math.round(r.width), Math.round(r.height)], panelTop: Math.round(box.top), panelRight: Math.round(box.right) };
  }, [focus, alt]);
  const anchors = await page.evaluate(() => { const t = window.__bridgeTest; return t.getLevel().anchors.map((a) => ({ id: a.id, ...t.worldToScreen(a) })); });
  info.hidden = anchors.filter((a) => a.y > info.panelTop && a.x < info.panelRight).map((a) => a.id);
  console.log('panel', page.size, JSON.stringify(info));
}
// Proposed wording from the main team: "See what's new" when an unlock follows, "Got it" to dismiss.
const words = (page) => page.evaluate(() => { const b = document.querySelector('[data-testid=badge-ok]'); if (b) b.textContent = "See what’s new"; });
const clearCards = async (page) => {
  for (let i = 0; i < 4; i++) for (const id of ['badge-ok', 'intro-ok', 'bridge-card-close']) if (await page.getByTestId(id).isVisible()) { await press(page, id); await page.clock.runFor(1200); }
};
// $100 over the engineer: two short stubs under the road, as in the main team's tallest case.
const dearer = () => { const d = structuredClone(raw('wider-gap').reference); d.joints.push({ id: 'S1', x: 2, y: -1 }, { id: 'S2', x: 4, y: -1 }); d.members.push({ id: 'X1', a: 'J1', b: 'S1', material: 'wood' }, { id: 'X2', a: 'J2', b: 'S2', material: 'wood' }); return d; };

// ---------- key overlay on the real members ----------
async function cues(page, kind, loads, { first, broken = [] } = {}) {
  const d = design(kind);
  const pos = { A1: [0, 0], A2: [12, 0], A3: [0, -2], A4: [12, -2] };
  d.joints.forEach((j) => { pos[j.id] = [j.x, j.y]; });
  const pts = await page.evaluate((ps) => ps.map(([a, b]) => [window.__bridgeTest.worldToScreen({ x: a[0], y: a[1] }), window.__bridgeTest.worldToScreen({ x: b[0], y: b[1] })]), d.members.map((m) => [pos[m.a], pos[m.b]]));
  let svg = '';
  d.members.forEach((m, i) => {
    const band = loads[m.id]; if (!band && m.id !== first) return;
    const [a, b] = pts[i], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
    let g = '';
    if (band) {
      const colour = band === 'warn' ? '#fbc02d' : '#e53935', step = band === 'warn' ? 18 : 9;
      g += `<line x1="0" x2="${len}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><line x1="0" x2="${len}" stroke="${colour}" stroke-width="10" stroke-linecap="round"/>`;
      for (let x = 12; x < len - 10; x += step) g += `<path d="M${x + 3} -5L${x - 3} 5" stroke="${INK}" stroke-width="2.4"/>`;
    }
    if (m.id === first) g += `<rect x="-7" y="-14" width="${len + 14}" height="28" rx="14" fill="none" stroke="#fff" stroke-width="8"/><rect x="-7" y="-14" width="${len + 14}" height="28" rx="14" fill="none" stroke="#b45309" stroke-width="4"/>`;
    svg += `<g transform="translate(${a.x} ${a.y}) rotate(${ang})">${g}</g>`;
  });
  let label = '';
  if (first) { const i = d.members.findIndex((m) => m.id === first), [a, b] = pts[i]; label = `<span class="tag" style="position:absolute;left:${(a.x + b.x) / 2 - 40}px;top:${(a.y + b.y) / 2 + 20}px;border-style:solid;background:#ffd54f">First to give</span>`; }
  await draw(page, `<svg style="position:absolute;inset:0" width="100%" height="100%">${svg}</svg>${label}`);
}

// ---------- end cards ----------
const card = (title, body, buttons, extra = '', w = 660) => `<div class="card mid" style="top:74px;width:${w}px;padding:16px 22px;text-align:center"><div style="font-size:34px;font-weight:900">${title}</div><div style="font-size:17px;margin-top:4px">${body}</div><div class="row" style="margin-top:14px">${buttons}</div>${extra}</div>`;
const stamp = (text) => `<div style="position:absolute;right:36px;top:250px;transform:rotate(-9deg);border:5px solid ${GRAPE};color:${GRAPE};background:#fff4e0;border-radius:16px;padding:6px 20px;font-size:30px;font-weight:900;letter-spacing:2px">${text}</div>`;
const confetti = () => Array.from({ length: 36 }, (_, i) => `<i style="position:absolute;left:${(i * 83) % 100}%;top:${8 + (i * 47) % 34}%;width:${i % 2 ? 14 : 8}px;height:${i % 2 ? 6 : 12}px;background:${['#8b5cf6', '#ec4899', '#0e9f9a', '#f5a623'][i % 4]};transform:rotate(${(i * 37) % 180}deg)"></i>`).join('');

// ---------- jobs ----------
const jobs = {};
const BOTH = ['laptop', 'ipad'];
const job = (name, sizes, fn) => { jobs[name] = { sizes, fn }; };
for (const [n, s] of [['01-landing-empty', 'empty'], ['02-landing-example', 'example'], ['03-landing-saves', 'saves']]) job(n, BOTH, async (size) => {
  const p = await open(size); await landing(p, s); await shot(p, n); await p.context().close();
});
const fresh = async (size) => open(size, { store: progress(['first-crossing']) });
job('04-destroy-ready', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'starter', { vehicle: 'car', run: 900 });
  await draw(p, topBar({}) + strip('<b>Standing.</b><span>Traffic is crossing. Press <b>Shake it!</b></span>') + dock({})); await shot(p, '04-destroy-ready'); await p.context().close();
});
job('05-destroy-shaking-tall', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'towers', { vehicle: 'truck', run: 5600 });
  await draw(p, topBar({ name: 'Twin cables', thumb: 'towers' }) + strip(`<span class="b" style="min-height:32px;box-shadow:none;background:${INK};color:#fff">&#9679; Shaking</span><span><b>Now: Severe</b> &middot; Next: Extreme &middot; 3 s left</span>`) + dock({ on: 2, label: 'Shake again', sub: 'Keeps the damage &middot; 6 s from now' }));
  await shot(p, '05-destroy-shaking-tall'); await p.context().close();
});
job('06-events-active-selected', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'starter', { run: 3200, bottom: 112 });
  const ev = (t, kind, sub) => `<span style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:${size === 'ipad' ? 118 : 140}px;height:88px;border-radius:12px;font-weight:800;${kind === 'active' ? `background:${INK};color:#fff;border:2px solid ${INK}` : kind === 'chosen' ? `background:#f1e9f8;border:4px solid ${GRAPE}` : `background:#fff;border:2px solid ${INK}`}">${t}<small style="font-weight:600;font-size:12px">${sub}</small></span>`;
  await draw(p, topBar({}) + strip(`<span class="b" style="min-height:32px;box-shadow:none;background:${INK};color:#fff">&#9679; Ice building up</span><span>3 cm on the bridge</span>`) +
    `<div class="bar bottom" style="height:112px">${ev('Earthquake', 'idle', '&nbsp;')}${ev('&#9679; Ice storm', 'active', '&#9632; Tap to stop')}${ev('Monster', 'chosen', '&#10003; Chosen')}<span class="muted" style="max-width:190px;font-size:13px">Tap the bridge to move the monster&rsquo;s target.</span><span class="b p sp" style="min-height:76px;min-width:${size === 'ipad' ? 200 : 236}px;font-size:19px">Call the monster</span></div>`);
  await shot(p, '06-events-active-selected'); await p.context().close();
});
job('07-load-key', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'starter', { run: 2700, bottom: 112 });
  await cues(p, 'starter', { M8: 'warn', M9: 'warn', M14: 'warn', M15: 'danger', M10: 'danger' }, { first: 'M10' });
  const item = (k, t, s) => `<div style="display:flex;gap:8px;align-items:center">${keyChip(k).replace('width="28" height="12"', 'width="56" height="24"')}<span><b>${t}</b><br><small class="muted">${s}</small></span></div>`;
  await draw(p, topBar({}) + strip('<b>One key in every view</b><span>(provisional: to match the main team&rsquo;s)</span>') +
    `<div class="bar bottom" style="height:112px;justify-content:space-around">${item('ok', 'Easy', 'under 60%')}${item('warn', 'Working hard', '60 to 90%')}${item('danger', 'Near its limit', 'over 90%')}<div style="display:flex;gap:8px;align-items:center"><svg width="56" height="24"><path d="M3 12h50" stroke="#8d6e63" stroke-width="9" stroke-dasharray="12 7"/></svg><b>Broken</b></div><div style="display:flex;gap:8px;align-items:center"><svg width="56" height="28"><rect x="4" y="4" width="48" height="20" rx="10" fill="none" stroke="#b45309" stroke-width="4"/></svg><span><b>First to give</b><br><small class="muted">outlined and labelled</small></span></div></div>`);
  await shot(p, '07-load-key'); await p.context().close();
});
job('08-replay-guard', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'road', { run: 1500, top: 0, bottom: 0 });
  await draw(p, `<div style="position:absolute;inset:0;border:8px solid ${INK}"></div><span class="tag mid" style="position:absolute;top:24px;border-style:solid;background:${INK};color:#fff;font-size:18px;padding:8px 16px">Instant replay &middot; slow motion</span>
    <span class="b" style="position:absolute;right:26px;top:22px;min-height:56px;min-width:130px;font-size:19px">Skip &#187;</span>
    <div style="position:absolute;right:10px;bottom:12px;width:236px;height:72px;border:3px dashed #e53935;border-radius:12px;background:#ffffffaa;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:13px">Where &ldquo;Shake&rdquo; was.<br>A second tap here does nothing.</div>
    <div class="note mid" style="bottom:100px;width:470px">Skip sits away from the Shake button. Taps are ignored for the first 0.8 s. A tap on the scene no longer skips.</div>`);
  await shot(p, '08-replay-guard'); await p.context().close();
});
job('09-down-it-came', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'road', { vehicle: 'heavy-truck', run: 9000, top: 0, bottom: 0, box: [-1.6, -6, 13.6, 5] });
  await draw(p, card('Down it came!', 'One severe earthquake. The road is cut.', '<span class="b p">&#8634; Put it back</span><span class="b">&#9654; Watch again</span><span class="b">Edit</span>', `<div class="row" style="margin-top:10px"><span class="b q">Why did it break?</span></div>`) +
    `<div class="note mid" style="bottom:20px">No &ldquo;Keep smashing&rdquo; here: nothing is left that a quake could move.</div>`);
  await shot(p, '09-down-it-came'); await p.context().close();
});
job('10-held-severe', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'starter', { run: 2700, top: 0, bottom: 0, box: [-1.6, -4.5, 13.6, 7] });
  await cues(p, 'starter', { M15: 'danger' }, {});
  await draw(p, confetti() + card('Your bridge held!', 'It stood up to a <b>Severe</b> earthquake, and the traffic kept crossing.<br><span class="muted">Closest call: one wooden post reached 92% of what it can take.</span>', '<span class="b p">Try Extreme</span><span class="b">&#9654; Watch the closest call</span><span class="b">Edit</span>') + stamp('HELD'));
  await shot(p, '10-held-severe'); await p.context().close();
});
job('11-held-extreme', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'towers', { run: 2900, top: 0, bottom: 0, box: [-1.6, -2.8, 13.6, 10] });
  await draw(p, confetti() + card('It held at Extreme!', 'That is the strongest shake there is. Brilliant building.<br><span class="muted">Closest call: a tower leg reached 81% of what it can take.</span>', '<span class="b p">Now try to smash the starter bridge</span><span class="b">&#9654; Watch the closest call</span>', '<div class="row" style="margin-top:10px"><span class="b q">Edit</span><span class="b q">Change bridge</span></div>') + stamp('UNSHAKEN'));
  await shot(p, '11-held-extreme'); await p.context().close();
});
job('12-held-but-damaged', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'starter', { run: 2700, top: 0, bottom: 0, box: [-1.6, -4.5, 13.6, 7] });
  await cues(p, 'starter', {}, { first: 'M10' });
  await draw(p, card('Still standing, but damaged', 'The road stayed open. <b>One support came loose.</b><br><span class="muted">The orange outline shows what gave first.</span>', '<span class="b p">&#8634; Put it back</span><span class="b">Try Extreme</span><span class="b">&#9654; Watch again</span><span class="b">Why?</span>'));
  await shot(p, '12-held-but-damaged'); await p.context().close();
});

// Result panel cases, all on the real panel.
job('13-result-first-level2', BOTH, async (size) => {
  const p = await fresh(size); await result(p, 'wider-gap', raw('wider-gap').reference); await addExperiment(p); await words(p); await shot(p, '13-result-first-level2');
  await press(p, 'badge-ok'); await p.clock.runFor(1500); await addExperiment(p); await shot(p, '14-result-unlock');
  await p.context().close();
});
job('18-result-alternative-label', ['ipad'], async (size) => {
  const p = await fresh(size); await result(p, 'wider-gap', raw('wider-gap').reference); await words(p); await press(p, 'badge-ok'); await p.clock.runFor(1500); await addExperiment(p, { alt: true }); await shot(p, '18-result-alternative-label'); await p.context().close();
});
job('19-result-tallest', ['ipad'], async (size) => {
  const p = await open(size, { store: progress(['first-crossing'], { 'wider-gap': { stars: 0, best: null, last: null, hints: 4 } }) });
  await result(p, 'wider-gap', dearer()); await clearCards(p); await addExperiment(p); await shot(p, '19-result-tallest'); await p.context().close();
});
job('15-result-later-pass', BOTH, async (size) => {
  const p = await open(size, { store: progress(['first-crossing', 'wider-gap', 'stronger-stuff']) });
  await result(p, 'wider-gap', dearer()); await clearCards(p); await addExperiment(p); await shot(p, '15-result-later-pass'); await p.context().close();
});
const MAIN = ['first-crossing', 'wider-gap', 'stronger-stuff', 'soft-ground', 'river-crossing', 'cable-stays', 'marsh', 'heavy-river', 'the-canyon', 'last-crossing'];
for (const [n, id, file] of [['16-result-world-low', 'stone-arch', 'world/stone-arch'], ['17-result-tall', 'the-canyon', 'the-canyon']]) job(n, BOTH, async (size) => {
  const p = await open(size, { store: progress(MAIN.filter((m) => m !== id)) });
  await result(p, id, raw(file).reference); await clearCards(p); await addExperiment(p); await shot(p, n); await p.context().close();
});

// The copy round trip on the Level 2 site.
job('20-copy-destroy', BOTH, async (size) => {
  const p = await fresh(size); await scene(p, 'wider', { vehicle: 'truck', run: 900 });
  await draw(p, topBar({ back: '&#8249; Level 2 result', name: 'Wider gap', copy: true }) + strip('<b>A copy of the bridge that just crossed.</b><span>Your Level 2 bridge and stars are safe.</span>') + dock({ on: 1 }));
  await shot(p, '20-copy-destroy'); await p.context().close();
});
// Edit: today's remix editor, with the temporary-copy strip added.
async function editor(size) {
  const p = await open(size, { store: progress(['first-crossing', 'wider-gap'], { 'wider-gap': { stars: 3, best: null, last: raw('wider-gap').reference } }) });
  await press(p, 'menu-sandbox');
  if (p.touch) await p.getByText('Remix a level').first().tap(); else await p.getByText('Remix a level').first().click();
  await p.getByText('Wider gap').last().click();
  await p.locator('input[type=radio]').nth(1).check();
  await p.getByRole('button', { name: 'Create remix' }).click(); await p.clock.runFor(800);
  await p.evaluate((d) => window.__bridgeTest.loadDesign(d), JSON.stringify(raw('wider-gap').reference)); await p.clock.runFor(1200);
  await p.evaluate(() => { const b = document.querySelector('[data-testid=levels-button]'); if (b) b.textContent = '‹ Result'; const w = document.createTreeWalker(document.getElementById('ui'), NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.textContent === 'Remix 1') w.currentNode.textContent = 'Wider gap copy'; });
  await chrome(p, '', { hide: false });
  return p;
}
const editStrip = `<div class="card mid" style="bottom:8px;display:flex;gap:10px;align-items:center;padding:8px 10px;white-space:nowrap;background:#fff4e0"><span class="tag">Temporary copy</span><span><b>Not saved.</b> <span class="muted">Level 2 is unchanged.</span></span><span class="b">Save a copy</span><span class="b">&#8249; Level 2 result</span><span class="b p">Shake it!</span></div>`;
job('21-copy-edit', BOTH, async (size) => { const p = await editor(size); await draw(p, editStrip, { hide: false }); await shot(p, '21-copy-edit'); await p.context().close(); });
const dialog = (title, body, buttons) => `<div class="shade"></div><div class="card mid" style="top:150px;width:520px;padding:20px 24px"><div style="font-size:24px;font-weight:900">${title}</div><div style="margin-top:6px">${body}</div><div class="row" style="margin-top:18px;justify-content:flex-end">${buttons}</div></div>`;
const dialogs = [
  ['22-copy-save', dialog('Save a copy', 'It joins your bridges in Sandbox. Changes to it then save by themselves.<label style="display:block;margin-top:12px;font-weight:700">Name<span class="field">Wider gap copy 1</span></label>', '<span class="b">Cancel</span><span class="b p">Save</span>')],
  ['23-copy-save-refused', dialog('Save a copy', `<label style="display:block;margin-top:8px;font-weight:700">Name<span class="field">Wider gap copy 1</span></label><p style="margin-top:10px;background:#fdecea;color:#8a1c1c;font-weight:700;border-radius:8px;padding:8px 10px">Not saved: this device refused. Your copy is still here, and your other bridges are unchanged.</p>`, '<span class="b">Cancel</span><span class="b p">Try again</span>')],
  ['24-copy-library-full', dialog('Your shelf is full', 'You have 100 saved bridges, the most there can be. Delete one, then save this copy. Nothing is removed unless you choose it.', '<span class="b">Keep playing</span><span class="b p">Choose one to delete</span>')],
  ['25-copy-leave', dialog('Leave your changes?', 'You changed this copy and haven&rsquo;t saved it. Your Level 2 bridge is safe either way.', '<span class="b">Stay</span><span class="b">Leave</span><span class="b p">Save a copy</span>')],
];
for (const [n, html] of dialogs) job(n, n === '22-copy-save' || n === '23-copy-save-refused' ? BOTH : ['ipad'], async (size) => {
  const p = await editor(size); await draw(p, editStrip + html, { hide: false }); await shot(p, n); await p.context().close();
});
job('26-back-on-result', BOTH, async (size) => {
  const p = await fresh(size); await result(p, 'wider-gap', raw('wider-gap').reference); await clearCards(p); await p.clock.runFor(12000); await p.evaluate(() => document.querySelectorAll('[data-testid=unlock-card]').forEach((e) => { e.style.display = 'none'; })); await addExperiment(p, { focus: true }); await shot(p, '26-back-on-result'); await p.context().close();
});
job('30-copy-flow', ['laptop'], async (size) => {
  const p = await open(size);
  const box = (x, y, w, t, s, f = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="74" rx="14" fill="${f}" stroke="${INK}" stroke-width="3"/><text x="${x + w / 2}" y="${y + 31}" text-anchor="middle" font-weight="800" font-size="17">${t}</text><text x="${x + w / 2}" y="${y + 55}" text-anchor="middle" font-size="13" fill="#5b5870">${s}</text>`;
  const arr = (d, t, x, y, dash) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.5" marker-end="url(#m)"${dash ? ' stroke-dasharray="7 6"' : ''}/>${t ? `<text x="${x}" y="${y}" font-size="13.5" font-weight="700" text-anchor="middle" style="paint-order:stroke" stroke="#f7f6fb" stroke-width="5">${t}</text>` : ''}`;
  await chrome(p, `<div style="position:absolute;inset:0;background:#f7f6fb"></div><svg style="position:absolute;inset:0;font-family:var(--mkf)" width="1280" height="800" fill="${INK}"><defs><marker id="m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>
   <text x="40" y="48" font-size="26" font-weight="900">Try it in the sandbox: there and back</text>
   ${box(40, 100, 280, '1. Level 2 result: passed', 'held in memory, unchanged', '#fff4e0')}${box(500, 100, 280, '2. Destroy it', '"Temporary copy"')}${box(960, 100, 280, '3. Edit', 'same editor, same label')}
   ${arr('M320 137H496', 'Try it in the sandbox', 408, 127)}${arr('M780 122H956', 'Edit', 868, 112)}${arr('M960 156H784', 'Shake it!', 868, 178)}
   ${box(500, 300, 280, '4. Shaking, then an end card', 'held, damaged or down')}${arr('M610 174V296', 'Shake it!', 610, 240)}${arr('M700 300V178', 'Put it back', 700, 240)}
   ${box(960, 300, 280, '5. Save a copy (optional)', 'name it; one save only')}${arr('M780 160L956 320', 'Save a copy', 880, 240)}
   ${arr('M500 160C360 260 280 250 220 178', 'Back to Level 2 result', 340, 262)}${arr('M1100 174C1100 260 1100 250 1100 296')}
   ${box(40, 440, 280, '6. Same result, same focus', 'no new stars, badge or unlock', '#fff4e0')}${arr('M180 174V436', 'returns', 180, 310)}${box(500, 440, 280, '7. Next level', 'the campaign carries on')}${arr('M320 477H496', 'Next level', 408, 467)}
   ${box(500, 640, 280, 'Your shelf in Sandbox', 'the saved copy, if any')}${arr('M1100 374C1100 600 900 670 784 678', 'later', 990, 610, true)}
   <g font-size="15"><text x="40" y="580" font-weight="800">Never written</text><text x="40" y="606">campaign Last, Best, stars, badge, hints</text><text x="40" y="628">your free build</text><text x="40" y="650">any remix that already exists</text><text x="40" y="690" font-weight="800">Leave with unsaved edits</text><text x="40" y="716">you are asked: Save a copy, Leave, Stay</text><text x="40" y="738">close or reload: the copy is gone, nothing else</text></g></svg>`);
  await shot(p, '30-copy-flow'); await p.context().close();
});

(async () => {
  await new Promise((r) => srv.listen(0, r));
  browser = await chromium.launch();
  // Thumbnails of the placeholder designs, from the game's own drawing.
  for (const k of ['starter', 'towers', 'road']) {
    const p = await fresh('laptop'); await scene(p, k, { vehicle: 'car', run: 100, top: 0, bottom: 0, box: [-1, -3.2, 13, k === 'towers' ? 5.4 : 2] });
    thumbs[k] = 'data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 60, clip: { x: 40, y: 130, width: 1200, height: 660 } })).toString('base64');
    await p.context().close();
  }
  for (const [name, { sizes, fn }] of Object.entries(jobs)) {
    if (ONLY && !new RegExp(ONLY).test(name)) continue;
    for (const size of sizes) try { await fn(size); } catch (e) { console.log('FAILED', name, size, e.message.split('\n').slice(0, 4).join(' | ')); }
  }
  await browser.close(); srv.close();
})();
