// Mock-ups for docs/design/sandbox-disasters/options.md. Design drawings only: not game code.
// Usage: node mock.cjs <scenes-folder> <out-folder>. The scene pictures (the game's canvas with its panels hidden)
// were taken from this branch's test build and from the weather trial (trial-7.patch on 70a29df).
const { chromium } = require('playwright');
const fs = require('fs');
const [SC, OUT] = process.argv.slice(2);
const uri = (f) => `@@${f}@@`; // filled in after the screen size is known
const data = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(`${SC}/${f}`).toString('base64');
const INK = '#1e1b2e';

// ---------- pictures ----------
const svg = (body, sky = ['#4fb3f2', '#cdeefc'], id = 'g') => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
<rect width="320" height="220" fill="url(#${id})"/>${body}</svg>`;
const beam = (x1, y1, x2, y2, c = '#e39a4a', w = 9) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${INK}" stroke-width="${w + 5}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const dot = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
const poly = (p, f, w = 3) => `<path d="M${p}Z" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const banks = `<path d="M0 150H320V220H0Z" fill="#36b3de"/><path d="M20 176h40M150 196h60M240 172h30" stroke="#eafcff" stroke-width="4" stroke-linecap="round"/>` +
  poly('-5 120L62 120L52 225L-5 225', '#d98f68') + poly('325 120L258 120L268 225L325 225', '#b96d4c') +
  poly('-5 112L66 112L66 126L-5 126', '#57c144') + poly('325 112L254 112L254 126L325 126', '#57c144');
const road = (a, b, y = 116) => beam(a, y, b, y, '#3a3d4a', 11) + `<path d="M${a + 6} ${y}H${b - 6}" stroke="#fff" stroke-width="2" stroke-dasharray="8 8"/>`;
const truss = () => [58, 110, 160, 210].map((x, i) => beam(x, 116, x + 26, 72) + beam(x + 26, 72, x + 52, 116)).join('') + beam(84, 72, 236, 72, '#8fb0d8') + [84, 135, 186, 236].map((x) => dot(x, 72)).join('') + [58, 110, 160, 212, 262].map((x) => dot(x, 116)).join('');
const truck = (x, y, c = '#8b5cf6', r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${poly('-34 -30L8 -30L8 -4L-34 -4', c)}${poly('12 -22L26 -22L34 -12L34 -4L12 -4', '#fff4e0')}<circle cx="-22" cy="-2" r="8" fill="${INK}"/><circle cx="22" cy="-2" r="8" fill="${INK}"/><circle cx="-22" cy="-2" r="3" fill="#e8e6f0"/><circle cx="22" cy="-2" r="3" fill="#e8e6f0"/></g>`;
const ART = {
  build: svg(banks + road(58, 190) + beam(58, 116, 84, 72) + beam(84, 72, 110, 116) + beam(110, 116, 135, 72) + beam(135, 72, 160, 116) + beam(84, 72, 135, 72, '#8fb0d8') + [84, 135].map((x) => dot(x, 72)).join('') + [58, 110, 160].map((x) => dot(x, 116)).join('') +
    // crane lowering the next piece
    beam(286, 112, 286, 14, '#f08a3c', 10) + beam(196, 20, 306, 20, '#f08a3c', 8) + `<path d="M210 22V62M210 62L190 82M210 62L232 82" stroke="${INK}" stroke-width="3"/>` + beam(184, 86, 238, 86) + dot(184, 86) + dot(238, 86), undefined, 'a1'),
  destroy: svg(banks + road(58, 122) + beam(58, 116, 84, 72) + beam(84, 72, 110, 116) + beam(84, 72, 128, 80, '#8fb0d8') + beam(262, 116, 236, 72) + beam(236, 72, 212, 116) + beam(236, 72, 196, 92, '#8fb0d8') + road(212, 262) +
    beam(128, 128, 156, 160, '#3a3d4a', 11) + beam(170, 150, 204, 136) + beam(130, 176, 150, 200) + beam(196, 172, 222, 196, '#8fb0d8') + [58, 110, 212, 262].map((x) => dot(x, 116)).join('') + dot(84, 72) + dot(236, 72) +
    truck(166, 196, '#ec4899', 34) +
    // meteor and bang
    poly('214 -8L176 62L200 56L232 4', '#ffb36b') + `<circle cx="174" cy="70" r="24" fill="#6b4a42" stroke="${INK}" stroke-width="4"/><circle cx="167" cy="64" r="6" fill="#8d6e63"/>` + poly('158 98L170 108L180 96L186 112L204 106L194 122L208 132L186 130L178 144L170 128L152 134L160 118L144 108L162 110', '#ffe98a', 3), ['#8f6ad0', '#ffc093'], 'a2'),
  survive: svg(banks + road(58, 262) + truss() + truck(150, 112) +
    // storm and lightning, and a shield
    `<path d="M20 44c-6-22 20-32 34-20c6-22 46-22 52 0c22-8 40 18 16 30H36c-10 0-16-4-16-10z" fill="#5b5870" stroke="${INK}" stroke-width="4"/>` + poly('66 56L46 96L62 92L52 118L90 76L72 80L82 56', '#ffe98a') +
    poly('238 20L282 32C282 70 268 92 238 106C208 92 194 70 194 32', '#fff4e0', 5) + `<path d="M217 58l15 16l29-32" fill="none" stroke="#5a2d82" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, ['#6d7fb0', '#c6d0e6'], 'a3'),
};
const pics = {
  crane: ART.build, smash: ART.destroy, shield: ART.survive,
  quake: `<svg viewBox="0 0 48 40"><path d="M2 30h12l4-12l6 18l6-28l5 22h11" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
  monster: `<svg viewBox="0 0 48 40"><path d="M8 38V16L12 4l7 8h10l7-8l4 12v22z" fill="#7b5ea7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="18" cy="22" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="31" cy="22" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M15 31h19l-4 4l-3-3l-3 3l-3-3l-3 3z" fill="#fff" stroke="${INK}" stroke-width="1.5"/></svg>`,
  ice: `<svg viewBox="0 0 48 40"><path d="M24 3v34M9 12l30 17M39 12L9 29M19 6l5 5l5-5M19 34l5-5l5 5" fill="none" stroke="#3f7fc4" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  rock: `<svg viewBox="0 0 48 40"><path d="M8 30l4-15l13-7l14 8l2 14l-12 7H16z" fill="#9aa0aa" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M4 4l8 7M16 2l3 7" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`,
  tornado: `<svg viewBox="0 0 48 40"><path d="M5 6h38M10 13h30M15 20h21M19 27h13M22 34h6" stroke="#5b5870" stroke-width="4.5" stroke-linecap="round"/></svg>`,
  fire: `<svg viewBox="0 0 48 40"><path d="M24 2c2 10 14 12 13 24c-1 8-7 12-13 12s-13-4-13-12c0-6 3-9 7-13c0 5 2 7 4 8c-2-8 0-13 2-19z" fill="#f08a3c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`,
};

// ---------- shared look ----------
const CSS = `*{box-sizing:border-box;margin:0;padding:0}body{font:500 15px/1.3 system-ui,'DejaVu Sans',sans-serif;color:${INK};overflow:hidden;position:relative}
.full{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bar{position:absolute;left:0;right:0;display:flex;align-items:center;gap:10px;padding:8px 12px;background:rgba(255,255,255,.97)}
.top{top:0;border-bottom:2px solid ${INK}}.bottom{bottom:0;border-top:2px solid ${INK}}
.b{min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:6px 14px;background:#fff;border:2px solid ${INK};border-radius:12px;box-shadow:0 3px 0 ${INK};font-weight:700;white-space:nowrap}
.b.p{background:#5a2d82;border-color:#5a2d82;color:#fff}.b.on{background:#f1e9f8;border-color:#5a2d82;box-shadow:0 0 0 2px #5a2d82 inset,0 3px 0 ${INK}}
.b.q{box-shadow:none;border-color:#b9b6c8}.b.off{opacity:.45;box-shadow:none}
.sp{margin-left:auto}.muted{color:#5b5870;font-weight:500}
.seg{display:flex;border:2px solid ${INK};border-radius:12px;overflow:hidden;background:#fff}
.seg>span{min-width:92px;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;gap:4px;border-right:2px solid ${INK}}
.seg>span:last-child{border:0}.seg>span.on{background:${INK};color:#fff}
.pow{display:flex;gap:3px;align-items:flex-end;height:14px}.pow i{width:7px;background:currentColor;border-radius:1px}.pow i.e{opacity:.22}
.ev{width:96px;height:76px;flex-direction:column;gap:3px;font-size:13px;padding:4px}.ev svg{width:48px;height:40px}
.ev small{font-size:11px;font-weight:500;color:#5b5870}
.chip{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:12px;align-items:center;padding:9px 16px;background:#fff4e0;border:2px solid ${INK};border-radius:14px;box-shadow:0 3px 0 ${INK};font-weight:700;white-space:nowrap}
.meter{width:150px;height:10px;border:1.5px solid ${INK};border-radius:6px;overflow:hidden;background:#fff}.meter i{display:block;height:100%;width:60%;background:#5a2d82}
.card{position:absolute;background:#fff;border:3px solid ${INK};border-radius:18px;box-shadow:0 6px 0 ${INK}}
.pic{position:relative;overflow:hidden;border-bottom:3px solid ${INK}}.pic svg,.pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.note{position:absolute;font:italic 600 13px system-ui,sans-serif;background:#1e1b2ee0;color:#fff;padding:5px 9px;border-radius:8px;white-space:nowrap}`;
const note = (text, style) => `<div class="note" style="${style}">${text}</div>`;
const pow = (n) => `<span class="pow">${[1, 2, 3].map((i) => `<i class="${i > n ? 'e' : ''}" style="height:${4 + i * 3}px"></i>`).join('')}</span>`;

// ---------- 1. landing ----------
const doors = [
  ['build', 'Build it', 'Make a bridge'], ['destroy', 'Destroy it', 'See what happens'], ['survive', 'Survive it', 'Can yours hold?'],
];
const landingA = (w, h, first) => {
  const cw = Math.min(360, (w - 100) / 3), ph = h * 0.36;
  return `<img class="full" src="${uri('open-bg.jpg')}" style="filter:saturate(.75) brightness(1.02)"><div style="position:absolute;inset:0;background:rgba(255,255,255,.55)"></div>
  <span class="b" style="position:absolute;left:18px;top:16px">&#8249; Menu</span>
  <h1 style="position:absolute;top:22px;left:0;right:0;text-align:center;font-size:42px;font-weight:900">Sandbox</h1>
  <div style="position:absolute;left:0;right:0;top:${h * 0.14}px;display:flex;gap:24px;justify-content:center">${doors.map(([k, t, s]) => `<div class="card" style="position:static;width:${cw}px;overflow:hidden">
   <div class="pic" style="height:${ph}px">${ART[k]}</div><div style="padding:14px;text-align:center"><div style="font-size:30px;font-weight:900">${t}</div><div class="muted" style="font-size:17px">${s}</div></div></div>`).join('')}</div>
  <div style="position:absolute;left:0;right:0;bottom:${h * 0.07}px;display:flex;gap:14px;justify-content:center;align-items:center">
   ${first ? '' : `<span class="b p" style="min-height:68px;padding:6px 18px 6px 6px"><img src="${uri('cur-laptop-t6.jpg')}" style="width:100px;height:56px;object-fit:cover;border-radius:7px;border:2px solid #fff"><span style="text-align:left">Carry on: Twin cables<br><small style="font-weight:500">Your last bridge · remix</small></span></span>`}
   <span class="b" style="min-height:68px">My bridges and remixes${first ? '' : ' (3)'}</span></div>
  ${first ? note('First visit: no "Carry on". Three doors and one quiet choice.', 'right:14px;bottom:8px') : ''}`;
};
// signposts in the scenery
const landingB = (w, h) => `<img class="full" src="${uri('open-bg.jpg')}">
  <span class="b" style="position:absolute;left:18px;top:16px">&#8249; Menu</span>
  <div class="chip" style="top:18px;font-size:26px">Sandbox</div>
  ${[[0.04, 0.16, 'build', 'Build it'], [0.365, 0.36, 'destroy', 'Destroy it'], [0.69, 0.16, 'survive', 'Survive it']].map(([x, y, k, t]) => `<div style="position:absolute;left:${x * w}px;top:${y * h}px;width:${0.27 * w}px;text-align:center">
   <div class="card pic" style="position:relative;width:100%;height:${0.27 * w}px;border-radius:50%;border-width:5px">${ART[k]}</div>
   <div class="b" style="margin-top:-22px;position:relative;font-size:28px;font-weight:900;background:#fff4e0;min-height:62px;padding:6px 22px">${t}</div></div>`).join('')}
  <div class="bar bottom" style="justify-content:center"><span class="b p">Carry on: Twin cables</span><span class="b">My bridges and remixes (3)</span></div>`;
// bridge first
const landingC = (w, h) => `<img class="full" src="${uri('scene-ipad-build.jpg')}">
  <div class="bar top"><span class="b">&#8249; Menu</span><b style="font-size:22px">Sandbox</b><span class="sp b">My bridge &#9662;</span></div>
  <div style="position:absolute;left:0;right:0;bottom:22px;display:flex;gap:18px;justify-content:center">${doors.map(([k, t]) => `<div class="card" style="position:static;width:240px;overflow:hidden"><div class="pic" style="height:126px">${ART[k]}</div><div style="text-align:center;font-size:24px;font-weight:900;padding:9px">${t}</div></div>`).join('')}</div>
  <div class="chip" style="top:86px">What shall we do with this bridge?</div>`;

// ---------- 2. choosing a bridge ----------
const bcard = (img, name, sub, on, w, h) => `<div class="card" style="position:relative;width:${w}px;overflow:hidden;${on ? 'border-color:#5a2d82;box-shadow:0 0 0 4px #5a2d82,0 6px 0 ' + INK + ';' : ''}">
  <div class="pic" style="height:${h}px"><img src="${uri(img)}"></div><div style="padding:8px 12px"><b style="font-size:18px">${name}</b><div class="muted">${sub}</div></div></div>`;
const chooser = (w, h) => {
  const cw = Math.min(330, (w - 96) / 3), ph = cw * 0.52;
  return `<div style="position:absolute;inset:0;background:#eaf6fd"></div>
  <span class="b" style="position:absolute;left:18px;top:16px">&#8249; Sandbox</span><h1 style="position:absolute;top:22px;left:0;right:0;text-align:center;font-size:30px;font-weight:900">Which bridge shall we smash?</h1>
  <div style="position:absolute;top:96px;left:24px;right:24px">
   <h2 style="font-size:17px;margin:0 0 10px">Ready to smash</h2>
   <div style="display:flex;gap:24px;justify-content:center">${bcard('th-practice.jpg', 'Hammock', 'Ready-made · 12 m', true, cw, ph)}${bcard('th-rainbow.jpg', 'Rainbow', 'Ready-made · 12 m', false, cw, ph)}${bcard('th-swing.jpg', 'Big arch', 'Ready-made · 12 m', false, cw, ph)}</div>
   <h2 style="font-size:17px;margin:26px 0 10px">Yours <span class="muted">(we smash a copy; yours is safe)</span></h2>
   <div style="display:flex;gap:24px;justify-content:center">${bcard('cur-laptop-t1.jpg', 'My bridge', 'Free build · just now', false, cw, ph)}${bcard('cur-laptop-t6.jpg', 'Twin cables', 'Remix · yesterday', false, cw, ph)}
   <div class="card" style="position:static;width:${cw}px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;border-style:dashed;box-shadow:none"><b style="font-size:40px">+</b><b>Build your own</b></div></div></div>`;
};

// ---------- 3. destroy ----------
const topD = (extra = '') => `<div class="bar top"><span class="b">&#8249; Sandbox</span><span class="b q"><img src="${uri('th-practice.jpg')}" style="width:56px;height:34px;object-fit:cover;border-radius:5px">Hammock &#9662;</span><span class="b q">Traffic: on</span><span class="sp"></span>${extra}<span class="b">Edit bridge</span><span class="b">&#8634; Reset bridge</span></div>`;
const strength = (on) => `<div class="seg">${['Strong', 'Severe', 'Extreme'].map((s, i) => `<span class="${i === on ? 'on' : ''}">${pow(i + 1)}${s}</span>`).join('')}</div>`;
const ev = (k, t, cls = '', sub = '') => `<span class="b ev ${cls}">${pics[k]}<span>${t}</span>${sub}</span>`;
const dockIdle = () => `<div class="bar bottom" style="height:104px">${ev('quake', 'Earthquake', 'on')}<span class="muted" style="margin-left:6px">Strength</span>${strength(1)}<span class="sp"></span><span class="b p" style="min-height:72px;min-width:250px;font-size:21px">Shake it!</span></div>`;
const dockLive = () => `<div class="bar bottom" style="height:104px">${ev('quake', 'Earthquake', 'on')}<span class="muted" style="margin-left:6px">Strength</span>${strength(1)}<span class="sp"></span><span class="b p" style="min-height:72px;min-width:250px;font-size:19px">Shake again<br>(starts the 6 s over)</span></div>`;
const idle = () => `<img class="full" src="${uri('scene-SIZE-build.jpg')}">${topD()}${dockIdle()}<div class="chip" style="top:82px">Press <span class="b p" style="min-height:30px;box-shadow:none;padding:2px 10px">Shake it!</span> and see what happens</div>`;
const live = () => `<img class="full" src="${uri('scene-SIZE-quake.jpg')}">${topD()}${dockLive()}<div class="chip" style="top:82px">${pics.quake.replace('<svg', '<svg width="34" height="28"')}<span>Severe earthquake<br><small class="muted">Still standing</small></span><span class="meter"><i></i></span><small>3 s left</small></div>`;
// the dock as it grows (phase 2 onwards)
const full = (w) => {
  const list = [['quake', 'Earthquake', ''], ['monster', 'Monster', 'on'], ['ice', 'Ice storm', 'on'], ['rock', 'Rock', ''], ['tornado', 'Tornado', ''], ['fire', 'Fire', '']];
  return `<img class="full" src="${uri('scene-ipad-mark.jpg')}">${topD()}
  <div class="bar bottom" style="height:184px;flex-direction:column;justify-content:center;gap:10px">
   <div style="display:flex;gap:10px">${list.map(([k, t, c]) => ev(k, t, c, k === 'ice' ? '<small>running</small>' : '')).join('')}</div>
   <div style="display:flex;gap:16px;align-items:center;width:100%">${strength(1)}<span class="muted">Monster chosen. Tap the bridge to move its target.</span><span class="sp b p" style="min-height:60px;min-width:220px;font-size:19px">Call the monster</span></div></div>
  <div class="chip" style="top:82px">${pics.ice.replace('<svg', '<svg width="30" height="26"')}<span>Ice building up · 3 cm</span><span class="b" style="min-height:44px">Stop ice storm</span></div>`;
};
const rail = () => `<img class="full" src="${uri('scene-ipad-quake.jpg')}">
  <div class="bar top"><span class="b">&#8249; Sandbox</span><b>Hammock</b><span class="sp b">Edit bridge</span><span class="b">&#8634; Reset bridge</span></div>
  <div style="position:absolute;top:66px;right:0;bottom:0;width:190px;background:#fffffff5;border-left:2px solid ${INK};display:flex;flex-direction:column;align-items:center;gap:14px;padding:14px">
   ${ev('quake', 'Earthquake', 'on')}<div class="seg" style="flex-direction:column;width:100%">${['Strong', 'Severe', 'Extreme'].map((s, i) => `<span class="${i === 1 ? 'on' : ''}" style="border:0">${pow(i + 1)}${s}</span>`).join('')}</div><span class="b q">Traffic: on</span><span class="b p" style="margin-top:auto;min-height:100px;width:100%;font-size:19px">Shake again</span></div>`;

// ---------- 4. end ----------
const replay = () => `<img class="full" src="${uri('scene-SIZE-fall2.jpg')}">
  <div style="position:absolute;inset:0;border:8px solid ${INK}"></div>
  <div class="chip" style="top:24px;background:${INK};color:#fff">Instant replay<small>in slow motion</small></div>
  <span class="b" style="position:absolute;right:28px;bottom:28px;min-height:72px;min-width:170px;font-size:22px">Skip &#187;</span>
  ${note('Every disaster control is gone during the replay. A tap anywhere also skips.', 'left:24px;bottom:30px')}`;
const summary = (w, h) => `<img class="full" src="${uri('scene-SIZE-after.jpg')}">
  <div class="card" style="left:${w / 2 - 320}px;width:640px;top:18px;padding:18px 24px;text-align:center">
   <div style="font-size:38px;font-weight:900">Down it came!</div>
   <p style="font-size:18px;margin:6px 0 2px">One severe earthquake.</p><p class="muted">26 of 33 pieces broke.</p>
   <div style="display:flex;gap:12px;justify-content:center;margin-top:16px"><span class="b p" style="min-height:60px;font-size:19px">&#8634; Put it back</span><span class="b" style="min-height:60px">Keep smashing</span><span class="b" style="min-height:60px">&#9664; Watch again</span></div>
   <div style="margin-top:14px;display:flex;gap:12px;justify-content:center"><span class="b q">Edit bridge</span><span class="b q">Make it survive that</span></div></div>`;
const stills = () => `<img class="full" src="${uri('scene-ipad-after.jpg')}" style="filter:brightness(.6)">
  <div class="card" style="left:40px;right:40px;top:90px;padding:18px"><div style="font-size:28px;font-weight:900;text-align:center">What happened</div>
   <div style="display:flex;gap:16px;margin-top:14px">${[['mark', '1. The quake starts'], ['fall2', '2. The road breaks'], ['after', '3. Down it came']].map(([s, t]) => `<div style="flex:1;border:2px solid ${INK};border-radius:10px;overflow:hidden"><img src="${uri(`scene-ipad-${s}.jpg`)}" style="display:block;width:100%;height:230px;object-fit:cover;object-position:50% 55%"><div style="padding:8px;font-weight:700;text-align:center">${t}</div></div>`).join('')}</div>
   <div style="text-align:center;margin-top:16px"><span class="b p">Back to the summary</span></div></div>
  ${note('Reduce Motion: "Watch again" shows these three stills. Nothing moves.', 'left:50%;transform:translateX(-50%);bottom:30px')}`;

// ---------- 5. survive ----------
const tool = (t, c = '') => `<span class="b ${c}" style="padding:4px 10px;font-size:13px">${t}</span>`;
const swatch = (c) => `<i style="width:14px;height:14px;border-radius:3px;border:1.5px solid ${INK};background:${c}"></i>`;
const cond = `<div style="display:flex;gap:10px;align-items:center;width:100%;background:#fff4e0;border:2px solid ${INK};border-radius:12px;padding:6px 10px">${pics.quake.replace('<svg', '<svg width="38" height="32"')}<span><b style="font-size:17px">Severe earthquake, truck crossing</b><br><span class="muted">Goal: the truck gets across and every part holds. Same shake every time.</span></span><span class="sp b" style="min-height:44px">What happens?</span></div>`;
const surviveTop = () => `<div class="bar top" style="flex-direction:column;gap:8px"><div style="display:flex;width:100%;gap:8px;align-items:center">${tool('&#8249; Challenges')}<b style="font-size:18px">Survive it · Canyon practice</b><span class="sp muted">$4,505 spent</span><span class="b p" style="min-width:210px;font-size:18px">&#9654; Face the quake</span></div>
  ${cond}<div style="display:flex;width:100%;gap:6px">${tool('Build', 'on')}${tool('Select')}${tool('Erase')}<span style="width:6px"></span>${tool(swatch('#3a3d4a') + 'Road')}${tool(swatch('#e39a4a') + 'Wood', 'on')}${tool(swatch('#8fb0d8') + 'Steel')}${tool(swatch('#d0d6de') + 'Cable')}<span class="sp"></span>${tool('Undo')}${tool('Redo')}${tool('Mirror')}${tool('Force Analysis')}</div></div>`;
const surviveEdit = () => `<img class="full" src="${uri('scene-SIZE-build.jpg')}" style="top:70px">${surviveTop()}
  <div class="chip" style="bottom:20px"><span>Last try: <b>2 supports pulled loose</b><br><small class="muted">$4,505 · Best survivor: none yet</small></span><span class="b" style="min-height:44px">Show me where</span></div>
  ${note('Early idea: Survive it is not designed yet. Figures and result are made up.', 'right:14px;top:190px')}`;
const surviveResult = () => `<img class="full" src="${uri('scene-ipad-quake.jpg')}">
  <div class="card" style="left:240px;right:240px;top:30px;padding:18px 24px;text-align:center"><div style="font-size:26px;font-weight:900">Everyone got across, but it needs repairs</div>
   <p style="margin:8px 0;font-size:17px">Two supports pulled loose. The pieces held.</p>
   <table style="margin:8px auto;border-collapse:collapse;text-align:left">${[['', 'Cost', 'What happened'], ['This try', '$4,985', '2 supports loose'], ['Try before', '$4,505', 'Truck fell']].map((r, i) => `<tr style="${i ? '' : 'color:#5b5870;font-size:13px'}">${r.map((c) => `<td style="padding:5px 16px;border-bottom:1px solid #d5dbe5">${c}</td>`).join('')}</tr>`).join('')}</table>
   <div style="display:flex;gap:12px;justify-content:center;margin-top:12px"><span class="b p">Improve it</span><span class="b">Watch again</span><span class="b">Show me where</span></div></div>
  ${note('Early idea only. Figures are made up. No survival star for a damaged crossing.', 'left:50%;transform:translateX(-50%);bottom:24px')}`;

// ---------- 7. flow ----------
const flow = () => {
  const box = (x, y, w, t, s = '', f = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="66" rx="14" fill="${f}" stroke="${INK}" stroke-width="3"/><text x="${x + w / 2}" y="${y + (s ? 29 : 39)}" text-anchor="middle" font-weight="800" font-size="17">${t}</text><text x="${x + w / 2}" y="${y + 50}" text-anchor="middle" font-size="12.5" fill="#5b5870">${s}</text>`;
  const arr = (d, t = '', x = 0, y = 0, dash) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.5" marker-end="url(#m)"${dash ? ' stroke-dasharray="7 6"' : ''}/>${t ? `<text x="${x}" y="${y}" font-size="13" text-anchor="middle" style="paint-order:stroke" stroke="#f7f6fb" stroke-width="5">${t}</text>` : ''}`;
  return `<style>body{background:#f7f6fb}</style><svg width="1280" height="760" font-family="system-ui,DejaVu Sans,sans-serif" fill="${INK}"><defs><marker id="m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>
  ${box(40, 40, 190, 'Opening', 'Play · Sandbox')}${box(330, 40, 230, 'Sandbox landing', 'the three choices', '#fff4e0')}${box(980, 40, 260, 'Campaign result', 'Experiment with this bridge')}
  ${arr('M230 73H326')}
  ${box(40, 250, 230, 'Build it', 'today\'s builder', '#f1e9f8')}${box(490, 250, 250, 'Destroy it: ready', 'bridge stands, traffic runs', '#f1e9f8')}${box(980, 250, 260, 'Survive it: build', 'conditions on show', '#f1e9f8')}
  ${arr('M380 106L160 246', 'Build it', 250, 170)}${arr('M470 106L600 246', 'Destroy it', 548, 170)}${arr('M540 106L1080 246', 'Survive it', 820, 162)}
  ${arr('M270 272H486', 'Destroy it (a copy)', 378, 262)}${arr('M490 300H274', 'Edit bridge', 378, 320)}
  ${arr('M1110 106C1110 150 800 180 700 246', 'safe copy', 900, 205)}
  ${box(490, 420, 250, 'Disaster running', 'Shake again · Reset bridge')}${arr('M590 316V416', 'press the event', 590, 372)}${arr('M660 420V320', 'ends, still standing; or Reset', 700, 350)}
  ${box(490, 560, 250, 'Instant replay', 'Skip, or tap')}${arr('M615 486V556', 'road is cut', 615, 528)}
  ${box(490, 680, 250, 'Down it came!', 'summary card', '#fff4e0')}${arr('M615 626V676')}
  ${arr('M490 715C330 715 330 290 486 290', 'Put it back', 362, 570)}
  ${arr('M740 700C850 660 850 480 744 462', 'Keep smashing', 850, 578)}
  ${arr('M740 715C800 715 800 590 744 590', 'Watch again', 796, 668)}
  ${arr('M490 735C200 735 150 560 150 320', 'Edit bridge', 195, 600)}
  ${arr('M744 690C900 640 1060 520 1100 320', 'Make it survive that (a copy)', 1000, 520, true)}
  ${box(980, 420, 260, 'Test against event', 'fixed and repeatable')}${box(980, 560, 260, 'Result', 'held · damaged · fell')}
  ${arr('M1080 316V416', 'Face the quake', 1080, 372)}${arr('M1110 486V556')}${arr('M1240 593C1275 560 1275 300 1244 290', 'Improve it', 1228, 520)}
  <text x="40" y="730" font-size="13" fill="#5b5870">Back always goes one step: any activity to the Sandbox landing.</text></svg>`;
};

const SIZES = { laptop: { width: 1280, height: 800 }, ipad: { width: 1180, height: 820 } };
const SCREENS = [
  ['01a-landing-three-doors', landingA, ['laptop', 'ipad']], ['01b-landing-first-visit', (w, h) => landingA(w, h, true), ['ipad']],
  ['01c-landing-signposts', landingB, ['ipad']], ['01d-landing-bridge-first', landingC, ['ipad']],
  ['02-choose-a-bridge', chooser, ['laptop', 'ipad']],
  ['03a-destroy-ready', idle, ['laptop', 'ipad']], ['03b-destroy-shaking', live, ['laptop', 'ipad']], ['03c-destroy-side-rail', rail, ['ipad']], ['03d-destroy-later-events', full, ['ipad']],
  ['04a-replay', replay, ['ipad']], ['04b-down-it-came', summary, ['laptop', 'ipad']], ['04c-reduce-motion-stills', stills, ['ipad']],
  ['05a-survive-editing', surviveEdit, ['laptop', 'ipad']], ['05b-survive-result', surviveResult, ['ipad']],
  ['07-flow', flow, ['laptop']],
];
(async () => {
  const b = await chromium.launch();
  for (const [name, make, sizes] of SCREENS) for (const s of sizes) {
    const { width: w, height: h } = SIZES[s];
    const p = await b.newPage({ viewport: { width: w, height: name === '07-flow' ? 760 : h }, deviceScaleFactor: 2 });
    await p.setContent(`<style>${CSS}</style><body style="width:${w}px;height:${h}px">${make(w, h).replaceAll('SIZE', s).replace(/@@(.+?)@@/g, (_, f) => data(f))}</body>`);
    await p.waitForTimeout(100);
    const file = `${OUT}/${name}-${s}.jpg`;
    for (let q = 78; q >= 45; q -= 11) { await p.screenshot({ path: file, type: 'jpeg', quality: q }); if (fs.statSync(file).size < 300000) break; }
    await p.close();
  }
  await b.close();
})();
