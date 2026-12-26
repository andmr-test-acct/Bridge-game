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
  await p.clock.runFor(200);
  if (process.argv[5] === 'onetap') {
    // Mock-up only: the other way to choose, drawn over the real screen.
    await id('event-monster').click(); await p.clock.runFor(200);
    await p.evaluate(() => {
      const q = s => document.querySelector(`[data-testid=destroy-${s}]`);
      q('event-earthquake').parentElement.style.display = 'none'; document.querySelector('.destroy-aim').style.display = 'none';
      const shake = q('shake');
      for (const t of ['Shake it!', 'Send the monster!']) { const m = shake.cloneNode(true); m.removeAttribute('data-testid'); m.textContent = t; shake.before(m); }
      shake.style.display = 'none';
    });
    await p.screenshot({ path: `${out}/08-one-tap-mockup-${size}.jpg`, type: 'jpeg', quality: 72 });
  } else {
    await id('event-monster').click(); await id('extreme').click(); await p.clock.runFor(200); await id('shake').click();
    for (let i = 0; i < 80 && !(await p.locator('.destroy-card:visible').count()); i++) await p.clock.runFor(250);
    await p.clock.runFor(900); await shot('07-held-extreme');
    console.log('card', await p.locator('.destroy-card:visible').first().innerText());
    await id('watch').click(); await p.clock.runFor(1100); await shot('07b-closest-call');
  }
  await b.close();
})();
