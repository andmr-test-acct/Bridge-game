// Pictures for the rock-fall round. node rock-shot.cjs [laptop|ipad] [dpr]
const { chromium } = require('playwright');
const P = '/tmp/claude-0/s/429497973000/scratchpad', out = P + '/shots';
const SIZES = { laptop: { viewport: { width: 1280, height: 800 } }, ipad: { viewport: { width: 1024, height: 768 }, hasTouch: true } };
(async () => {
  const b = await chromium.launch();
  const sizes = process.argv[2] ? [process.argv[2]] : ['laptop', 'ipad'];
  const dpr = Number(process.argv[3] ?? 2);
  for (const size of sizes) {
    async function open(hash = '', motion = 'no-preference') {
      const p = await b.newPage({ ...SIZES[size], deviceScaleFactor: dpr, reducedMotion: motion });
      p.on('pageerror', e => console.log('PAGEERR', e.message));
      await p.clock.install();
      await p.goto('file://' + P + '/rockfall/ui/dist-single/bridge-game.html' + hash);
      await p.clock.runFor(1000);
      await p.click('[data-testid=menu-sandbox]'); await p.click('[data-testid=sandbox-destroy]');
      await p.addStyleTag({ content: '[data-testid=destroy-save],[data-testid=destroy-keep]{display:none!important}' });
      await p.clock.runFor(500);
      p.id = t => p.locator(`[data-testid=destroy-${t}]`);
      p.shot = async n => { await p.screenshot({ path: `${out}/${n}-${size}.jpg`, type: 'jpeg', quality: 68 }); console.log(n, size, await p.locator('.destroy-status').innerText()); };
      await p.id('disaster').click(); await p.id('event-rock').click(); await p.clock.runFor(100);
      return p;
    }
    const call = async (p, strength, ms) => { await p.id(strength).click(); await p.id('shake').click(); await p.clock.runFor(ms); };
    const card = async p => { for (let i = 0; i < 100 && !(await p.locator('.destroy-card:visible').count()); i++) await p.clock.runFor(250); await p.clock.runFor(900); };

    let p = await open();
    await p.id('disaster').click(); await p.clock.runFor(100); await p.shot('01-chooser');
    await p.keyboard.press('Escape'); await p.clock.runFor(100); await p.shot('02-ready');
    await call(p, 'severe', 700); await p.shot('03-rock-coming');
    await p.clock.runFor(560); await p.shot('04-rock-landing');
    await p.clock.runFor(1400); await p.shot('05-third-rock');
    await card(p); await p.shot('06-severe-card'); await p.close();

    p = await open(); await call(p, 'strong', 1250); await p.shot('07-strong-rock'); await card(p); await p.shot('08-strong-held'); await p.close();

    p = await open(); await call(p, 'extreme', 1350); await p.shot('09-meteor-coming');
    await p.clock.runFor(330); await p.shot('10-meteor-strike'); await card(p); await p.shot('11-meteor-card'); await p.close();

    p = await open('#heavy-river'); await call(p, 'extreme', 1580); await p.shot('12-meteor-heavy-river'); await card(p); await p.shot('13-meteor-heavy-river-card'); await p.close();
    p = await open('', 'reduce'); await call(p, 'severe', 1200); await p.shot('14-reduce-motion'); await p.close();
  }
  await b.close();
})();
