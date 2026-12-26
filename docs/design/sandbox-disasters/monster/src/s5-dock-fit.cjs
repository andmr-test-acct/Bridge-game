const { chromium } = require('/home/user/Bridge-game/node_modules/playwright');
const HTML = 'file:///tmp/claude-0/s/429497973000/scratchpad/m3fit/dist-single/bridge-game.html';
(async () => {
  const b = await chromium.launch({ env: { ...process.env, FONTCONFIG_FILE: '/home/user/Bridge-game/tests/support/fonts.conf' } });
  for (const [w, h, touch] of [[1024, 768, true], [1180, 820, true], [1280, 720, false], [1366, 768, false]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: touch, deviceScaleFactor: 1 });
    await p.clock.install(); await p.goto(HTML); await p.clock.runFor(1000);
    await p.click('[data-testid=menu-sandbox]'); await p.click('[data-testid=sandbox-destroy]'); await p.clock.runFor(500);
    const id = t => p.locator(`[data-testid=destroy-${t}]`);
    await id('disaster').click(); await id('event-monster').click(); await p.clock.runFor(100);
    const font = await p.evaluate(() => getComputedStyle(document.querySelector('[data-testid=destroy-shake]')).fontFamily);
    const measure = async (label) => p.evaluate((label) => {
      const dock = document.querySelector('.destroy-dock');
      const kids = [...dock.querySelectorAll('button, input, label, strong')].filter(e => e.offsetParent && !e.closest('button')?.isSameNode?.(null));
      const items = [...dock.querySelectorAll('button, input[type=range]')].filter(e => e.offsetParent);
      const r = items.map(e => { const b = e.getBoundingClientRect(); return { t: (e.dataset.testid || e.type).replace('destroy-', ''), x: Math.round(b.left), w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top), text: e.innerText?.trim() }; });
      const rows = new Set(r.map(i => i.top)).size;
      const d = dock.getBoundingClientRect();
      return `${label}: rows ${rows}, dock ${Math.round(d.width)}x${Math.round(d.height)} scrollW ${dock.scrollWidth} clientW ${dock.clientWidth}, right edge ${Math.max(...r.map(i => i.x + i.w))}, min h ${Math.min(...r.map(i => i.h))}, min w ${Math.min(...r.map(i => i.w))}\n   ` + r.map(i => `${i.t}${i.text ? '"' + i.text + '"' : ''} ${i.w}x${i.h}@${i.top}`).join(' | ');
    }, label);
    console.log(`== ${w}x${h} font ${font}`);
    console.log(await measure('aim off, ready'));
    await id('aim').click(); await p.clock.runFor(100);
    console.log(await measure('aim on, ready'));
    // a call, so the button reads Call it again
    await id('shake').click(); await p.clock.runFor(300);
    console.log(await measure('aim on, called'));
    await p.close();
  }
  await b.close();
})();
