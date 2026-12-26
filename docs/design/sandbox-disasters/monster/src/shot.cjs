const { chromium } = require('playwright');
const P = '/tmp/claude-0/s/429497973000/scratchpad';
const SIZES = { laptop: { viewport: { width: 1280, height: 800 } }, ipad: { viewport: { width: 1024, height: 768 }, hasTouch: true } };
(async () => {
  const size = process.argv[2], scale = +process.argv[3], out = process.argv[4];
  const b = await chromium.launch();
  const p = await b.newPage({ ...SIZES[size], deviceScaleFactor: scale });
  p.on('pageerror', e => { console.log('PAGEERR', e.message); });
  await p.clock.install();
  await p.goto('file://' + P + '/monster/dist-single/bridge-game.html');
  await p.clock.runFor(1000);
  await p.click('[data-testid=menu-sandbox]'); await p.click('[data-testid=sandbox-destroy]');
  // S4 has no Save a copy or Keep smashing: hide the prototype's.
  await p.addStyleTag({ content: '[data-testid=destroy-save],[data-testid=destroy-keep]{display:none!important}' });
  await p.clock.runFor(500);
  const id = t => p.locator(`[data-testid=destroy-${t}]`);
  const shot = async n => { await p.screenshot({ path: `${out}/${n}-${size}.jpg`, type: 'jpeg', quality: 72 }); console.log(n, (await p.locator('.destroy-status').innerText())); };
  await id('event-monster').click(); await p.clock.runFor(200);
  await shot('01-choose');
  // Aim: tap the bridge a little right of middle, then use the keyboard back.
  const box = await p.locator('.destroy-canvas').first().boundingBox();
  await p.mouse.click(box.width * 0.64, box.height * 0.5); await p.clock.runFor(200);
  await shot('02-aim');
  const slider = p.locator('.destroy-aim input');
  console.log('aim after tap', await slider.inputValue(), await slider.getAttribute('aria-valuetext'));
  await slider.focus(); for (let i = 0; i < 30; i++) { if (+(await slider.inputValue()) === 6) break; await p.keyboard.press(+(await slider.inputValue()) > 6 ? 'ArrowLeft' : 'ArrowRight'); }
  console.log('aim after keys', await slider.inputValue());
  await id('shake').click();
  await p.clock.runFor(1400); await shot('03a-rising');
  await p.clock.runFor(260); await shot('03-attack');
  await p.clock.runFor(2000);
  for (let i = 0; i < 80 && !(await id('skip').isVisible()); i++) await p.clock.runFor(100);
  await p.clock.runFor(500); await shot('04-replay');
  for (let i = 0; i < 40 && !(await p.locator('.destroy-card:visible').count()); i++) await p.clock.runFor(500);
  await p.clock.runFor(600); await shot('05-end-card');
  console.log('card', await p.locator('.destroy-card:visible').first().innerText());
  // Held ending: Strong.
  await id('restore-result').click(); await id('strong').click(); await p.clock.runFor(1200); await id('shake').click();
  for (let i = 0; i < 60 && !(await p.locator('.destroy-card:visible').count()); i++) await p.clock.runFor(500);
  await p.clock.runFor(600); await shot('06-held');
  console.log('card', await p.locator('.destroy-card:visible').first().innerText());
  console.log('targets', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.destroy-room button, .destroy-room input')].filter(e => e.offsetParent).map(e => [e.textContent || e.type, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]))));
  await b.close();
})();
