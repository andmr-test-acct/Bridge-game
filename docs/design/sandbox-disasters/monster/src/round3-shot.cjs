const { chromium } = require('playwright');
const P = '/tmp/claude-0/s/429497973000/scratchpad', out = P + '/shots3';
const SIZES = { laptop: { viewport: { width: 1280, height: 800 } }, ipad: { viewport: { width: 1024, height: 768 }, hasTouch: true } };
(async () => {
  const b = await chromium.launch();
  const sizes = process.argv[2] ? [process.argv[2]] : ['laptop', 'ipad'];
  for (const size of sizes) {
    async function open(hash, motion = 'no-preference') {
      const p = await b.newPage({ ...SIZES[size], deviceScaleFactor: 2, reducedMotion: motion });
      p.on('pageerror', e => console.log('PAGEERR', e.message));
      await p.clock.install();
      await p.goto('file://' + P + '/m3/dist-single/bridge-game.html' + hash);
      await p.clock.runFor(1000);
      await p.click('[data-testid=menu-sandbox]'); await p.click('[data-testid=sandbox-destroy]');
      await p.addStyleTag({ content: '[data-testid=destroy-save],[data-testid=destroy-keep]{display:none!important}' });
      await p.clock.runFor(500);
      p.id = t => p.locator(`[data-testid=destroy-${t}]`);
      p.shot = async n => { await p.screenshot({ path: `${out}/${n}-${size}.jpg`, type: 'jpeg', quality: 68 }); console.log(n, size, await p.locator('.destroy-status').innerText()); };
      await p.id('disaster').click(); await p.id('event-monster').click(); await p.clock.runFor(100);
      return p;
    }
    async function aim(p, x) {
      await p.id('aim').click();
      await p.locator('.destroy-aim input').evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input')); }, x);
      await p.clock.runFor(100);
    }
    const call = async (p, strength, ms) => { await p.id(strength).click(); await p.id('shake').click(); await p.clock.runFor(ms); };
    const card = async p => { for (let i = 0; i < 100 && !(await p.locator('.destroy-card:visible').count()); i++) await p.clock.runFor(250); await p.clock.runFor(900); };

    let p = await open('');
    await p.id('disaster').click(); await p.clock.runFor(100); await p.shot('r3-01-chooser');
    if (size === 'laptop') await p.id('event-monster').screenshot({ path: `${out}/r3-01b-icon-40px.jpg`, type: 'jpeg', quality: 90 });
    await p.keyboard.press('Escape');
    await call(p, 'severe', 650); await p.shot('r3-02-rumble-rising');
    await p.clock.runFor(1050); await p.shot('r3-03-rumble-strike'); await p.close();

    p = await open(''); await call(p, 'extreme', 1500); await p.shot('r3-04-rift-raised');
    await p.clock.runFor(200); await p.shot('r3-05-rift-strike'); await card(p); await p.shot('r3-06-rift-end-card'); await p.close();

    // Both ends: the aim at each bank.
    p = await open(''); await aim(p, 0.5); await p.shot('r3-07-ring-left-end'); await call(p, 'severe', 1700); await p.shot('r3-08-rumble-left-end'); await p.close();
    p = await open(''); await aim(p, 11.5); await call(p, 'extreme', 1700); await p.shot('r3-09-rift-right-end'); await p.close();

    p = await open('#heavy-river'); await call(p, 'severe', 1700); await p.shot('r3-10-dusk-rumble'); await p.close();
    p = await open('#heavy-river'); await call(p, 'extreme', 1700); await p.shot('r3-11-dusk-rift'); await card(p); await p.shot('r3-12-held-extreme-rift'); await p.close();
    p = await open('#the-canyon'); await call(p, 'extreme', 1700); await p.shot('r3-13-canyon-rift'); await p.close();
    p = await open('#last-crossing'); await call(p, 'severe', 1700); await p.shot('r3-14-sunset-rumble'); await p.close();

    p = await open('', 'reduce'); await call(p, 'severe', 250); await p.shot('r3-15-reduce-motion-rumble');
    await p.clock.runFor(1450); await p.shot('r3-16-reduce-motion-strike'); await p.close();
  }
  await b.close();
})();
