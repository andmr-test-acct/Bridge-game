const { chromium } = require('playwright');
const P = '/tmp/claude-0/s/429497973000/scratchpad';
const SIZES = { laptop: { viewport: { width: 1280, height: 800 } }, ipad: { viewport: { width: 1024, height: 768 }, hasTouch: true } };
(async () => {
  const b = await chromium.launch(), out = P + '/shots2';
  for (const size of ['laptop', 'ipad']) {
    const p = await b.newPage({ ...SIZES[size], deviceScaleFactor: 2 });
    p.on('pageerror', e => console.log('PAGEERR', e.message));
    await p.clock.install();
    await p.goto('file://' + P + '/m2/dist-single/bridge-game.html');
    await p.clock.runFor(1000);
    await p.click('[data-testid=menu-sandbox]'); await p.click('[data-testid=sandbox-destroy]');
    await p.addStyleTag({ content: '[data-testid=destroy-save],[data-testid=destroy-keep]{display:none!important}' });
    await p.clock.runFor(500);
    const id = t => p.locator(`[data-testid=destroy-${t}]`);
    const shot = async n => { await p.clock.runFor(100); await p.screenshot({ path: `${out}/${n}-${size}.jpg`, type: 'jpeg', quality: 72 }); };
    const focus = () => p.evaluate(() => document.activeElement.dataset.testid);
    await id('disaster').focus(); await p.keyboard.press('Enter'); console.log('focus in chooser', await focus());
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); console.log('after pick', await focus(), await id('disaster').innerText(), await id('shake').innerText());
    await shot('r2-01-dock');
    await id('disaster').click(); await shot('r2-02-chooser');
    await p.keyboard.press('Escape'); console.log('after Escape', await focus(), await p.locator('.destroy-room').count());
    await id('disaster').click();
    await p.evaluate(() => {
      const grid = document.querySelector('.destroy-disasters'), base = grid.firstElementChild;
      for (const [name, art] of [['Rock fall', 'M13 3l8 6-3 9H8L5 9z'], ['Tornado', 'M3 5h20M6 10h14M9 15h9M12 20h4'], ['Ice storm', 'M13 2v22M3 8l20 10M23 8L3 18'], ['Meteor', 'M4 4l9 9M8 3l7 7M3 9l7 6M17 13a5 5 0 1 0 .1 0']]) {
        const c = base.cloneNode(true); c.removeAttribute('data-testid'); c.setAttribute('aria-pressed', 'false');
        c.innerHTML = `<svg viewBox="0 0 26 26"><path d="${art}"/></svg>${name}`; grid.append(c);
      }
    });
    await shot('r2-03-chooser-six');
    await p.keyboard.press('Escape');
    await id('shake').click(); await p.clock.runFor(1750); await shot('r2-04-surprise-hit');
    for (let i = 0; i < 60 && !(await id('restore-result').isVisible()); i++) await p.clock.runFor(250);
    await p.clock.runFor(700); await id('restore-result').click(); await p.clock.runFor(300); await shot('r2-05-put-back-same-spot');
    await id('aim').click(); await shot('r2-06-aim-on');
    console.log('slider', await p.locator('.destroy-aim input').inputValue());
    await id('aim').click(); await shot('r2-07-new-surprise');
    console.log('dock height', await p.locator('.destroy-dock').evaluate(e => e.offsetHeight), 'targets', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.destroy-dock button')].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().height)))));
    await p.close();
  }
  await b.close();
})();
