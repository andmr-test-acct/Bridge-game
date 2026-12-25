// Pictures for destroy-evidence.md. Design evidence only: not game code.
// The scene and physics are the throwaway earthquake trial (trial-7.patch on 70a29df, built with `vite build --mode single`,
// with one extra line in src/app.ts: `window.__game = game; window.__cam = camera;`). The bars and cards are drawn on top.
// Usage: node destroy.cjs <trial>/dist-single/bridge-game.html <out folder>
const path = require('path'), fs = require('fs');
const [HTML, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const { chromium } = require('playwright');
const starter = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'starter-bridge.json'))).design;
const INK = '#1e1b2e', GRAPE = '#5a2d82';
const SIZES = { laptop: { viewport: { width: 1280, height: 800 } }, ipad: { viewport: { width: 1024, height: 768 }, hasTouch: true } };
const CSS = `:root{--trial:0px!important}#trial,#trial-warn,#trial-again,#wreck-card{display:none!important}
#mk{position:fixed;inset:0;z-index:40;color:${INK};pointer-events:none;font:500 15px/1.3 system-ui,sans-serif}
#mk *{box-sizing:border-box;margin:0;padding:0}
.bar{position:absolute;left:0;right:0;display:flex;align-items:center;gap:8px;padding:7px 12px;background:#fff}
.top{top:0;height:62px;border-bottom:2px solid ${INK}}.strip{top:62px;height:42px;background:#fff4e0;border-bottom:2px solid ${INK}}
.bottom{bottom:0;height:96px;border-top:2px solid ${INK};gap:14px}
.b{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding:4px 14px;background:#fff;border:2px solid ${INK};border-radius:12px;font-weight:700;white-space:nowrap}
.p{background:${GRAPE};border-color:${GRAPE};color:#fff}.sp{margin-left:auto}
.seg{display:flex;border:2px solid ${INK};border-radius:12px;overflow:hidden}.seg span{min-width:92px;height:56px;display:flex;align-items:center;justify-content:center;font-weight:700}
.seg .on{background:${INK};color:#fff}
.key{display:inline-flex;gap:5px;align-items:center;font-weight:700;font-size:13px;margin-left:10px}.key i{width:22px;height:9px;border-radius:5px;border:1.5px solid ${INK}}
.card{position:absolute;left:50%;transform:translateX(-50%);top:118px;background:#fff;border:3px solid ${INK};border-radius:18px;padding:16px 24px 22px;text-align:center;width:680px}
.card h1{font-size:32px}.card p{font-size:17px;margin-top:6px}.card .row{display:flex;gap:10px;justify-content:center;margin-top:14px}
.tag{position:absolute;background:#ffd54f;border:2px solid ${INK};border-radius:8px;padding:3px 10px;font-weight:800;white-space:nowrap;transform:translateX(-50%)}`;

async function open(size) {
  const b = await chromium.launch();
  const p = await b.newPage({ ...SIZES[size], deviceScaleFactor: 2, reducedMotion: 'reduce' });
  p.on('pageerror', (e) => { throw e; });
  await p.goto('file://' + HTML);
  await p.waitForFunction(() => window.__game);
  await p.addStyleTag({ content: CSS });
  p.size = size; p.b = b;
  return p;
}
// Opens a bridge and starts its traffic. Time only moves when __step is called, so every picture is repeatable.
const start = (p, level, design) => p.evaluate(([level, design]) => {
  const g = window.__game;
  if (g.test) g.resetTest();
  if (level) g.openLevel(['first-crossing', 'wider-gap', 'stronger-stuff', 'soft-ground', 'river-crossing', 'cable-stays', 'marsh'].indexOf(level));
  else g.openSandbox();
  g.editor.restore(structuredClone(design ?? g.level.reference));
  g.level.buildArea = { minX: -40, minY: -30, maxX: 60, maxY: 30 }; // hide the building frame
  document.querySelector('[data-t="rebuild"]').onclick();
  const t = g.test, orig = t.advance.bind(t);
  t.advance = () => 0; t.replayed = true;
  window.__peak = 0;
  window.__step = (n) => { for (let i = 0; i < n; i++) { orig(1 / 60); window.__peak = Math.max(window.__peak, t.wreck.busiest); } };
  return g.level.id;
}, [level, design]);
const step = (p, n) => p.evaluate((n) => window.__step(n), n);
const quake = (p, power) => p.evaluate((power) => window.__game.test.wreck.use('quake', power), power);
const state = (p) => p.evaluate(() => {
  const t = window.__game.test, w = t.wreck;
  return { time: t.sim.time, cut: w.downAt, broken: w.broken, loose: w.loose, total: t.sim.members.length, peak: window.__peak, breaks: t.sim.breaks.map((b) => ({ id: b.member ?? b.anchor, anchor: !!b.anchor, mode: b.mode, time: b.time })) };
});
const frame = (p, box = [-1.6, -4.2, 13.6, 5.4], top = 104, bottom = 96) => p.evaluate(([box, top, bottom]) => {
  const c = window.__cam, W = innerWidth, H = innerHeight, [x0, y0, x1, y1] = box;
  const zoom = Math.min(W / (x1 - x0), (H - top - bottom) / (y1 - y0));
  c.zoom = zoom;
  c.center = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + (top + (H - top - bottom) / 2 - H / 2) / zoom };
}, [box, top, bottom]);
async function chrome(p, html) {
  await p.evaluate((html) => {
    document.getElementById('ui').style.visibility = 'hidden';
    let m = document.getElementById('mk');
    if (!m) { m = document.createElement('div'); m.id = 'mk'; document.body.append(m); }
    m.innerHTML = html;
  }, html);
  await p.waitForTimeout(500);
}
// Screen box of a member, from where its ends are on the current frame.
const span = (p, id, level, design) => p.evaluate(([id]) => {
  const t = window.__game.test, d = t.design, m = d.members.find((m) => m.id === id), box = document.querySelector('canvas').getBoundingClientRect();
  return [m.a, m.b].map((n) => { const s = window.__cam.worldToScreen(t.sim.position(n)); return { x: s.x + box.left, y: s.y + box.top }; });
}, [id]);
function outline([a, b], text, up = 62) {
  const len = Math.hypot(b.x - a.x, b.y - a.y), ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const rect = (c, w) => `<rect x="-9" y="-16" width="${len + 18}" height="32" rx="16" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
  return `<svg style="position:absolute;inset:0" width="100%" height="100%"><g transform="translate(${a.x} ${a.y}) rotate(${ang})">${rect(INK, 9)}${rect('#fff', 6)}${rect('#ffb300', 3)}</g><line x1="${x}" y1="${y + 18}" x2="${x}" y2="${y + up}" stroke="${INK}" stroke-width="3"/></svg><span class="tag" style="left:${x}px;top:${y + up}px">${text}</span>`;
}
const top = (name) => `<div class="bar top"><span class="b">&#8249; Sandbox</span><span class="b">${name} &#9662;</span><span class="b">Traffic: on</span><span class="sp"></span><span class="b">Edit</span><span class="b">&#8634; Put it back</span></div>`;
const chip = (c, t) => `<span class="key"><i style="background:${c}"></i>${t}</span>`;
const strip = (text) => `<div class="bar strip">${text}<span class="sp"></span>${chip('#43a047', 'under 60%')}${chip('#fbc02d', '60 to 90%')}${chip('#e53935', 'over 90%')}</div>`;
const dock = (label = 'Shake it!') => `<div class="bar bottom"><b>Earthquake</b><span>Strength</span><div class="seg"><span>Strong</span><span class="on">Severe</span><span>Extreme</span></div><span class="b p sp" style="min-height:72px;min-width:220px;font-size:21px">${label}</span></div>`;
const card = (title, body, buttons) => `<div class="card"><h1>${title}</h1><p>${body}</p><div class="row">${buttons}</div></div>`;
async function shot(p, name) {
  const file = `${OUT}/destroy-${name}-${p.size}.jpg`;
  for (let q = 78; q >= 42; q -= 9) { await p.screenshot({ path: file, type: 'jpeg', quality: q }); if (fs.statSync(file).size < 290000) break; }
  console.log(path.basename(file), Math.round(fs.statSync(file).size / 1024), 'KB');
}
const PRESS = 15; // frames of traffic before the press: the car is just arriving at the bridge

async function starterSet(size) {
  const p = await open(size);
  await start(p, null, starter); await frame(p); await step(p, PRESS);
  await chrome(p, top('Starter bridge') + strip('<b>Standing.</b><span>Traffic is crossing.</span>') + dock());
  await shot(p, '01-ready');
  await quake(p, 1);
  let s = await state(p);
  while (!s.breaks.length) { await step(p, 1); s = await state(p); }
  const first = s.breaks[0], press = PRESS / 60, at = (first.time - press).toFixed(1);
  const firstSpan = await span(p, first.id);
  console.log('first', JSON.stringify(first), 'after press', (first.time - press).toFixed(2), 'cut', s.cut && (s.cut - press).toFixed(2), 'broken now', s.broken);
  await step(p, 3); await frame(p);
  const label = `First break: road ${first.mode === 'tension' ? 'snapped' : 'broke'}`;
  await chrome(p, top('Starter bridge') + strip(`<b>Shaking: Severe.</b><span>First break at ${at} s.</span>`) + outline(firstSpan, label) + dock('Shake again'));
  await shot(p, '02-first-break');
  const stills = [];
  const still = async () => { await chrome(p, outline(firstSpan, 'First break', 54)); stills.push((await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64')); };
  await still();
  await step(p, 33); s = await state(p);
  await chrome(p, top('Starter bridge') + strip(`<b>The road is cut.</b><span>${(s.cut - press).toFixed(1)} s after you pressed.</span>`) + dock('Shake again'));
  await shot(p, '03-road-cut'); await still();
  await step(p, 840); s = await state(p);
  const n = s.broken;
  console.log('settled broken', n, 'loose', s.loose, 'of', s.total, 'cut', (s.cut - press).toFixed(2));
  await chrome(p, ''); stills.push((await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64'));
  // The trial's own instant replay, held just after the first break.
  await p.evaluate((f) => {
    const g = window.__game;
    g.test.replayed = false;
    return new Promise((done) => {
      // Reduce Motion skips the replay, so start it by hand for this one picture.
      const t = g.test;
      t.replayed = true;
      const P = window.__Replay; void P; void f; done();
    });
  }, 0);
  const counts = { n, loose: s.loose, total: s.total, cut: (s.cut - press).toFixed(1) };
  await chrome(p, top('Starter bridge') + strip('<b>The road is cut.</b>') + card('Down it came!', `One severe earthquake, with traffic on. The road was cut after ${counts.cut} seconds.<br><b>${counts.n} of ${counts.total} pieces broke. ${counts.loose || 'No'} supports came loose.</b>`, '<span class="b p">&#8634; Put it back</span><span class="b">&#9654; Watch again</span><span class="b">Edit</span><span class="b">Why did it break?</span>'));
  await shot(p, '05-summary');
  // The three Reduce Motion stills, from the same run.
  const caps = [`1. ${at} s: the road snaps first.`, '2. Half a second later: the road is cut and falling.', `3. The end: ${n} of ${counts.total} pieces broke. No support came loose.`];
  await chrome(p, `<div style="position:absolute;inset:0;background:#fff4e0"></div><div style="position:absolute;inset:14px;display:grid;grid-template-columns:1fr 1fr;gap:14px">${stills.map((d, i) => `<figure style="border:2px solid ${INK};border-radius:12px;background:#fff;overflow:hidden;display:flex;flex-direction:column"><img src="data:image/jpeg;base64,${d}" style="width:100%;height:0;flex:1;object-fit:cover;object-position:50% 50%"><figcaption style="padding:8px 10px;font-weight:700;border-top:2px solid ${INK}">${caps[i]}</figcaption></figure>`).join('')}<div style="display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px"><b style="font-size:26px">What happened</b><span class="b p">&#8634; Put it back</span><span class="b">Edit</span></div></div>`);
  await shot(p, '06-reduce-motion-stills');
  await p.b.close();
}
// The replay needs motion allowed, so it gets its own page.
async function replay(size) {
  const b = await chromium.launch();
  const p = await b.newPage({ ...SIZES[size], deviceScaleFactor: 2 });
  p.on('pageerror', (e) => { throw e; });
  await p.goto('file://' + HTML); await p.waitForFunction(() => window.__game); await p.addStyleTag({ content: CSS });
  p.size = size; p.b = b;
  await start(p, null, starter); await frame(p); await step(p, PRESS); await quake(p, 1);
  let s = await state(p);
  while (s.cut === null) { await step(p, 1); s = await state(p); }
  await step(p, 100);
  await frame(p);
  await p.evaluate(() => { window.__game.test.replayed = false; });
  await p.waitForFunction(() => window.__game.instant);
  const first = s.breaks[0];
  await p.evaluate((f) => { const i = window.__game.instant; i.player.playing = false; i.player.seek(f); i.until = 1e9; }, Math.round(first.time * 60) + 14);
  await chrome(p, `<div style="position:absolute;inset:0;border:8px solid ${INK}"></div><span class="tag" style="left:50%;top:22px;background:${INK};color:#fff;font-size:18px;padding:8px 16px">Instant replay &middot; slow motion</span><span class="b" style="position:absolute;right:26px;top:22px;min-height:56px;min-width:130px;font-size:19px">Skip &#187;</span>`);
  await shot(p, '04-replay');
  await b.close();
}
async function survivor(size, name, level, power, wait, title, body, buttons, bridge) {
  const p = await open(size);
  await start(p, level); await frame(p, level === 'marsh' ? [-2.5, -5, 18.5, 7] : [-1.6, -4.2, level === 'marsh' ? 18 : 9.6, 5.4].map((v, i) => (level === 'wider-gap' && i === 2 ? 13.6 : v)), 104, 0);
  await step(p, wait); await quake(p, power); await step(p, 1200);
  const s = await state(p);
  console.log(name, level, 'press frame', wait, 'cut', s.cut, 'broken', s.broken, 'loose', s.loose, 'of', s.total, 'busiest', Math.round(100 * s.peak), JSON.stringify(s.breaks));
  if (s.cut !== null) throw new Error(name + ': the road was cut');
  await chrome(p, top(bridge) + strip('<b>Still standing.</b>') + card(title, body(s), buttons));
  await shot(p, name); await p.b.close();
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const B = (main) => `<span class="b p">${main}</span><span class="b">&#8634; Put it back</span><span class="b">Edit</span>`;
  for (const size of ['laptop', 'ipad']) {
    await starterSet(size);
    await replay(size);
    await survivor(size, '07-held-severe', 'first-crossing', 1, PRESS, 'Your bridge held! Try Extreme?', (s) => `One severe earthquake. <b>Nothing broke.</b> All ${s.total} pieces are in place.`, B('Try Extreme'), 'First crossing (a copy)');
    await survivor(size, '08-held-extreme', 'first-crossing', 2, PRESS, 'It held at Extreme!<br>Try the starter bridge.', (s) => `One extreme earthquake. <b>Nothing broke.</b> All ${s.total} pieces are in place.`, B('Try the starter bridge'), 'First crossing (a copy)');
    await survivor(size, '09-damaged-standing', 'marsh', 2, 452, 'A support came loose,<br>but the road stayed open', (s) => `One extreme earthquake. <b>${s.loose} support loose. ${s.broken} of ${s.total} pieces broke.</b>`, B('Put it back and try again').replace('<span class="b">&#8634; Put it back</span>', '<span class="b">Why did it break?</span>'), 'Marsh (a copy)');
  }
})();
